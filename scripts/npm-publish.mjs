#!/usr/bin/env node
/**
 * Canonical npm publish for this monorepo — automation token first (0 OTP).
 *
 * Perennial setup (once):
 *   npm run release:setup
 *   → create a Granular Access Token on npmjs.com with:
 *       • Bypass two-factor authentication = ON
 *       • Packages: Read and write (publish and stage) — NOT "stage only"
 *       • Scope: @kam3leon/k3ui + @kam3leon/k3ux (or All packages)
 *   → paste the token when prompted (stored outside the repo)
 *
 * Publish (no Windows Hello, no OTP spam):
 *   npm run release          # both packages
 *   npm run release:k3ui     # one package via workspace scripts still use npm publish;
 *   node scripts/npm-publish.mjs --all
 *   node scripts/npm-publish.mjs @kam3leon/k3ui
 *
 * Token resolution order:
 *   1. NPM_PUBLISH_TOKEN env
 *   2. %USERPROFILE%\.config\k3ui\npm-publish-token
 *   3. ~/.npmrc //registry.npmjs.org/:_authToken  (session — may require OTP; discouraged)
 *
 * Rules:
 * 1. Prefer the bypass token. Session + WebAuthn OTP is fallback only (--otp-ok).
 * 2. VERIFY with `npm view` before claiming success (HTTP 202 can lag ~2 min).
 * 3. On E409 staged/previously published: bump patch once, rebuild, one retry.
 * 4. Never reuse an OTP across challenges; never start two publishes at once.
 */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import readline from 'node:readline'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const require = createRequire(import.meta.url)

const npmMods = path.join(process.env.APPDATA, 'npm/node_modules/npm/node_modules')
const libpub = require(path.join(npmMods, 'libnpmpublish'))
const open = require(path.join(ROOT, 'node_modules/open'))

const WORKSPACES = {
  '@kam3leon/k3ui': { dir: 'packages/k3ui', packName: 'kam3leon-k3ui' },
  '@kam3leon/k3ux': { dir: 'packages/k3ux', packName: 'kam3leon-k3ux' },
}

const TOKEN_FILE = path.join(os.homedir(), '.config', 'k3ui', 'npm-publish-token')
const OTP_FILE = path.join(os.tmpdir(), 'k3-npm-otp.txt')
const URL_FILE = path.join(os.tmpdir(), 'k3-npm-auth-url.txt')
const LOCK_FILE = path.join(os.tmpdir(), 'k3-npm-publish.lock')
const SETUP_URL = 'https://www.npmjs.com/settings/~/tokens'

function headerVal(headers, name) {
  const v = headers?.[name] ?? headers?.[name.toLowerCase()]
  return Array.isArray(v) ? v[0] : v
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

function sh(cmd, opts = {}) {
  const res = spawnSync(cmd, {
    shell: true,
    encoding: 'utf8',
    cwd: ROOT,
    ...opts,
  })
  if (res.status !== 0 && opts.throw !== false) {
    throw new Error((res.stderr || res.stdout || cmd).trim())
  }
  return (res.stdout || '').trim()
}

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close()
      resolve(String(answer || '').trim())
    })
  })
}

function resolveAuth() {
  const fromEnv = (process.env.NPM_PUBLISH_TOKEN || '').trim()
  if (fromEnv) {
    return { token: fromEnv, source: 'NPM_PUBLISH_TOKEN', bypassLikely: true }
  }
  if (fs.existsSync(TOKEN_FILE)) {
    const token = fs.readFileSync(TOKEN_FILE, 'utf8').trim()
    if (token) {
      return { token, source: TOKEN_FILE, bypassLikely: true }
    }
  }
  const npmrcPath = path.join(os.homedir(), '.npmrc')
  if (fs.existsSync(npmrcPath)) {
    const npmrc = fs.readFileSync(npmrcPath, 'utf8')
    const m = npmrc.match(/\/\/registry\.npmjs\.org\/:_authToken=(.+)/)
    if (m) {
      return {
        token: m[1].trim(),
        source: '~/.npmrc (session)',
        bypassLikely: false,
      }
    }
  }
  return null
}

function printSetupHelp() {
  console.error(`
╔══════════════════════════════════════════════════════════════════╗
║  Publish sans OTP — setup one-shot (token Bypass 2FA)            ║
╚══════════════════════════════════════════════════════════════════╝

  1) Ouvre: ${SETUP_URL}
  2) Generate New Token → Granular Access Token
  3) Coche « Bypass two-factor authentication »
  4) Packages: « Read and write (publish and stage) »
     (PAS « stage only ») — scope @kam3leon/k3ui + @kam3leon/k3ux
  5) Expiration: 90 days (ou Custom)
  6) Generate → copie le token
  7) Lance:  npm run release:setup

Le token est stocké hors repo: ${TOKEN_FILE}
(ou exporte NPM_PUBLISH_TOKEN pour CI)
`)
}

async function waitForOtp(timeoutMs = 300_000) {
  if (fs.existsSync(OTP_FILE)) fs.unlinkSync(OTP_FILE)
  console.log(`\nColle l'OTP de CE challenge (ou fichier ${OTP_FILE})`)
  const filePoll = (async () => {
    const start = Date.now()
    while (Date.now() - start < timeoutMs) {
      if (fs.existsSync(OTP_FILE)) {
        const otp = fs.readFileSync(OTP_FILE, 'utf8').trim()
        if (/^\d{6,}$/.test(otp)) return otp
      }
      await sleep(400)
    }
    throw new Error('OTP timeout (fichier)')
  })()
  const stdinAsk = ask('OTP npm_WindowsHello > ').then((otp) => {
    if (!/^\d{6,}$/.test(otp)) throw new Error('OTP invalide (chiffres uniquement)')
    return otp
  })
  return Promise.race([stdinAsk, filePoll])
}

function acquireLock() {
  if (fs.existsSync(LOCK_FILE)) {
    const age = Date.now() - fs.statSync(LOCK_FILE).mtimeMs
    if (age < 10 * 60 * 1000) {
      throw new Error(
        `Publish déjà en cours (lock ${LOCK_FILE}). Un seul challenge à la fois.`,
      )
    }
  }
  fs.writeFileSync(LOCK_FILE, String(process.pid))
}

function releaseLock() {
  try {
    if (fs.existsSync(LOCK_FILE)) fs.unlinkSync(LOCK_FILE)
  } catch {
    /* ignore */
  }
}

async function publishOne(key, { allowOtp }) {
  const ws = WORKSPACES[key]
  if (!ws) throw new Error(`Workspace inconnu: ${key}`)

  const auth = resolveAuth()
  if (!auth) {
    printSetupHelp()
    throw new Error('Aucun token publish — lance: npm run release:setup')
  }

  const manifestPath = path.join(ROOT, ws.dir, 'package.json')
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  const name = manifest.name
  const version = manifest.version

  console.log(`\n═══ ${name}@${version} ═══`)
  console.log(`Auth: ${auth.source}${auth.bypassLikely ? ' (bypass 2FA attendu)' : ' (session — OTP possible)'}`)

  const published = spawnSync(`npm view ${name}@${version} version`, {
    shell: true,
    encoding: 'utf8',
  })
  if (published.status === 0 && published.stdout.trim() === version) {
    console.log(`Déjà sur npm — skip`)
    return { name, version, skipped: true }
  }

  const tgz = path.join(os.tmpdir(), `${ws.packName}-${version}.tgz`)
  if (fs.existsSync(tgz)) fs.unlinkSync(tgz)
  sh(`npm pack -w ${name} --pack-destination "${os.tmpdir()}"`)
  const tarball = fs.readFileSync(tgz)

  const opts = {
    registry: 'https://registry.npmjs.org/',
    access: 'public',
    token: auth.token,
    forceAuth: { token: auth.token },
    '//registry.npmjs.org/:_authToken': auth.token,
    npmVersion: '11.11.1',
    provenance: false,
  }

  const publishOnce = async (extra = {}) => {
    const res = await libpub.publish(manifest, tarball, { ...opts, ...extra })
    const status = res?.statusCode ?? res?.status ?? '?'
    console.log(`Réponse registry: HTTP ${status}`)
    if (status === 202) {
      console.log('HTTP 202 — indexation async…')
    }
    return res
  }

  try {
    await publishOnce()
    console.log('Publié (pas d’OTP)')
  } catch (err) {
    if (err.code === 'E409') {
      throw new Error(
        `Version ${version} déjà staged/publiée. Bumpe le patch UNE fois, rebuild, puis relance.`,
      )
    }
    if (err.code !== 'EOTP') throw err

    if (!allowOtp || auth.bypassLikely) {
      printSetupHelp()
      throw new Error(
        `EOTP: le token n’a pas « Bypass two-factor authentication » (ou mauvais droits). ` +
          `Recrée-le via npm run release:setup — ne pas enchaîner des OTP Hello.`,
      )
    }

    const notice = headerVal(err.headers, 'npm-notice') || ''
    const match = notice.match(/https:\/\/www\.npmjs\.com\/login\/[^\s"']+/)
    if (!match) {
      throw new Error(`Pas d'URL security-key dans npm-notice:\n${notice}`)
    }
    const loginUrl = match[0]
    fs.writeFileSync(URL_FILE, `${loginUrl}\n`)
    console.log('\nFallback OTP (session) — préfère release:setup pour 0 OTP')
    console.log(loginUrl)
    await open(loginUrl)

    const otp = await waitForOtp()
    console.log('OTP reçu — un seul retry…')
    try {
      await publishOnce({ otp })
    } catch (err2) {
      if (err2.code === 'E409') {
        throw new Error(
          `OTP OK mais version ${version} staged. Bumpe le patch UNE fois puis relance.`,
        )
      }
      throw err2
    }
  }

  // VERIFY — HTTP 202 can take ~2 min to index
  let latest = ''
  const maxAttempts = 60
  const stepMs = 3000
  for (let i = 0; i < maxAttempts; i++) {
    await sleep(stepMs)
    const view = spawnSync(`npm view ${name}@${version} version`, {
      shell: true,
      encoding: 'utf8',
    })
    if (view.status === 0 && view.stdout.trim() === version) {
      latest = spawnSync(`npm view ${name} version`, { shell: true, encoding: 'utf8' })
        .stdout.trim()
      console.log(`OK vérifié: ${name}@${version} (latest=${latest || '?'})`)
      return { name, version, skipped: false }
    }
    const elapsedSec = (i + 1) * (stepMs / 1000)
    if (i === 0 || (i + 1) % 5 === 0) {
      console.log(`… attente registry (${elapsedSec}s)`)
    }
  }
  throw new Error(
    `Publish OK côté API mais ${name}@${version} introuvable après ${
      (maxAttempts * stepMs) / 1000
    }s — attends / vérifie npmjs.com, ne relance PAS un 2e challenge.`,
  )
}

async function main() {
  const args = process.argv.slice(2)
  const allowOtp = args.includes('--otp-ok')
  const targets =
    args.includes('--all') || args.filter((a) => !a.startsWith('-')).length === 0
      ? ['@kam3leon/k3ui', '@kam3leon/k3ux']
      : args.filter((a) => !a.startsWith('-'))

  if (!resolveAuth()?.bypassLikely && !allowOtp) {
    const auth = resolveAuth()
    if (!auth) {
      printSetupHelp()
      process.exit(1)
    }
    console.log(
      `Token session détecté (${auth.source}). Pour 0 OTP: npm run release:setup`,
    )
    console.log(`Continuer avec OTP Hello: ajoute --otp-ok\n`)
    if (!args.includes('--otp-ok')) {
      printSetupHelp()
      throw new Error(
        'Refuse le mode OTP par défaut. Lance npm run release:setup, ou passe --otp-ok.',
      )
    }
  }

  acquireLock()
  try {
    for (const t of targets) {
      await publishOne(t, { allowOtp })
    }
  } finally {
    releaseLock()
  }
}

main().catch((e) => {
  releaseLock()
  console.error('\n' + (e?.message || e))
  process.exit(1)
})
