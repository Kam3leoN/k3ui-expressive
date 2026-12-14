#!/usr/bin/env node
/**
 * Canonical npm publish for this monorepo (Windows Hello / security-key OTP).
 *
 * Rules (do not break — OTP spam comes from violating these):
 * 1. ONE challenge at a time. Never start a second publish while waiting for OTP.
 * 2. The OTP is tied to THAT challenge URL. Never reuse an old code / NPM_OTP env.
 * 3. After publish, VERIFY with `npm view <name> version` before the next package.
 * 4. On E409 "staged" / "previously published": bump patch once, then one new attempt.
 * 5. Prefer: npm login --auth-type=web once, then this script (1 OTP per package max).
 *
 * Usage:
 *   node scripts/npm-publish.mjs @kam3leon/k3ui
 *   node scripts/npm-publish.mjs @kam3leon/k3ux
 *   node scripts/npm-publish.mjs --all
 *
 * OTP: paste into the terminal prompt, OR write digits-only to %TEMP%\k3-npm-otp.txt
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

const OTP_FILE = path.join(os.tmpdir(), 'k3-npm-otp.txt')
const URL_FILE = path.join(os.tmpdir(), 'k3-npm-auth-url.txt')
const LOCK_FILE = path.join(os.tmpdir(), 'k3-npm-publish.lock')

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

async function waitForOtp(timeoutMs = 300_000) {
  // Never reuse a previous OTP file / env from another challenge.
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

function authToken() {
  const npmrc = fs.readFileSync(path.join(os.homedir(), '.npmrc'), 'utf8')
  const m = npmrc.match(/\/\/registry\.npmjs\.org\/:_authToken=(.+)/)
  if (!m) throw new Error('Pas de token dans ~/.npmrc — lance: npm login --auth-type=web')
  return m[1].trim()
}

function acquireLock() {
  if (fs.existsSync(LOCK_FILE)) {
    const age = Date.now() - fs.statSync(LOCK_FILE).mtimeMs
    if (age < 10 * 60 * 1000) {
      throw new Error(
        `Publish déjà en cours (lock ${LOCK_FILE}). Un seul challenge OTP à la fois.`,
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

async function publishOne(key) {
  const ws = WORKSPACES[key]
  if (!ws) throw new Error(`Workspace inconnu: ${key}`)

  const token = authToken()
  const manifestPath = path.join(ROOT, ws.dir, 'package.json')
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  const name = manifest.name
  const version = manifest.version

  console.log(`\n═══ ${name}@${version} ═══`)

  // Already published?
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
    token,
    forceAuth: { token },
    '//registry.npmjs.org/:_authToken': token,
    npmVersion: '11.11.1',
    provenance: false,
  }

  const publishOnce = (extra = {}) => libpub.publish(manifest, tarball, { ...opts, ...extra })

  try {
    await publishOnce()
    console.log('Publié sans OTP')
  } catch (err) {
    if (err.code === 'E409') {
      throw new Error(
        `Version ${version} déjà staged/publiée. Bumpe le patch (ex. x.y.z+1) UNE fois, rebuild, puis relance.`,
      )
    }
    if (err.code !== 'EOTP') throw err

    const notice = headerVal(err.headers, 'npm-notice') || ''
    const match = notice.match(/https:\/\/www\.npmjs\.com\/login\/[^\s"']+/)
    if (!match) {
      throw new Error(`Pas d'URL security-key dans npm-notice:\n${notice}`)
    }
    const loginUrl = match[0]
    fs.writeFileSync(URL_FILE, `${loginUrl}\n`)
    console.log('\n1) Chrome → Use security key / npm_WindowsHello')
    console.log('2) Copie le code affiché (ce challenge uniquement)')
    console.log(loginUrl)
    await open(loginUrl)

    const otp = await waitForOtp()
    console.log('OTP reçu — un seul retry…')
    try {
      await publishOnce({ otp })
    } catch (err2) {
      if (err2.code === 'E409') {
        throw new Error(
          `OTP OK mais version ${version} staged. Bumpe le patch UNE fois puis relance (1 OTP).`,
        )
      }
      throw err2
    }
  }

  // VERIFY before claiming success
  let latest = ''
  for (let i = 0; i < 8; i++) {
    await sleep(800)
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
  }
  throw new Error(
    `Publish a répondu OK mais ${name}@${version} introuvable au registry — ne relance PAS un 2e challenge tout de suite; attends / vérifie npmjs.com`,
  )
}

async function main() {
  const args = process.argv.slice(2)
  let targets =
    args.includes('--all') || args.length === 0
      ? ['@kam3leon/k3ui', '@kam3leon/k3ux']
      : args.filter((a) => !a.startsWith('-'))

  acquireLock()
  try {
    for (const t of targets) {
      await publishOne(t)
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
