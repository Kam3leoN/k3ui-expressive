#!/usr/bin/env node
/**
 * One-shot setup: store a Granular npm token with Bypass 2FA for OTP-free publish.
 *
 * Usage: npm run release:setup
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import readline from 'node:readline'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const require = createRequire(import.meta.url)
const open = require(path.join(ROOT, 'node_modules/open'))

const TOKEN_DIR = path.join(os.homedir(), '.config', 'k3ui')
const TOKEN_FILE = path.join(TOKEN_DIR, 'npm-publish-token')
const SETUP_URL = 'https://www.npmjs.com/settings/~/tokens'

function ask(question, { mask = false } = {}) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  return new Promise((resolve) => {
    if (mask && rl.stdoutMuted !== undefined) {
      /* no-op — Node readline has no built-in mask; just don't echo advice */
    }
    rl.question(question, (answer) => {
      rl.close()
      resolve(String(answer || '').trim())
    })
  })
}

async function main() {
  console.log(`
╔══════════════════════════════════════════════════════════════════╗
║  Setup publish npm — 1 fois, puis 0 OTP                          ║
╚══════════════════════════════════════════════════════════════════╝

Dans Chrome (page Access Tokens) :

  1. Generate New Token → Granular Access Token
  2. Name: k3ui-publish-local (ou similaire)
  3. ☑ Bypass two-factor authentication
  4. Packages and scopes:
       Permissions = Read and write (publish and stage)
       ⚠ PAS « stage only »
       Select: @kam3leon/k3ui et @kam3leon/k3ux (ou All packages)
  5. Expiration: 90 days minimum
  6. Generate Token → copie le token (affiché une seule fois)

Fichier cible: ${TOKEN_FILE}
`)

  await open(SETUP_URL)
  console.log(`Ouvert: ${SETUP_URL}\n`)

  const token = await ask('Colle le token Granular (npm_…) puis Entrée:\n> ')
  if (!token || token.length < 20) {
    console.error('Token trop court / vide — abandon.')
    process.exit(1)
  }
  if (!/^npm_/.test(token) && !/^([A-Za-z0-9_-]{20,})$/.test(token)) {
    console.warn('Format inhabituel — on enregistre quand même.')
  }

  fs.mkdirSync(TOKEN_DIR, { recursive: true })
  fs.writeFileSync(TOKEN_FILE, `${token}\n`, { encoding: 'utf8', mode: 0o600 })
  try {
    fs.chmodSync(TOKEN_FILE, 0o600)
  } catch {
    /* Windows may ignore mode */
  }

  console.log(`
OK — token enregistré.
Test:  node scripts/npm-publish.mjs --all
(ou)   npm run release

Le token ne doit JAMAIS être commité. Fichier hors repo.
`)
}

main().catch((e) => {
  console.error(e?.message || e)
  process.exit(1)
})
