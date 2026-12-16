#!/usr/bin/env node
/** Smoke: republish current k3ui version → expect E409 (not EOTP) with bypass token. */
import { createRequire } from 'node:module'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const require = createRequire(import.meta.url)
const npmMods = path.join(process.env.APPDATA, 'npm/node_modules/npm/node_modules')
const libpub = require(path.join(npmMods, 'libnpmpublish'))

const token = fs
  .readFileSync(path.join(os.homedir(), '.config', 'k3ui', 'npm-publish-token'), 'utf8')
  .trim()
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages/k3ui/package.json'), 'utf8'))
const tgz = path.join(os.tmpdir(), `kam3leon-k3ui-${manifest.version}.tgz`)
if (fs.existsSync(tgz)) fs.unlinkSync(tgz)
const pack = spawnSync(
  `npm pack -w @kam3leon/k3ui --pack-destination "${os.tmpdir()}"`,
  { shell: true, cwd: ROOT, encoding: 'utf8' },
)
if (pack.status !== 0) {
  console.error(pack.stderr || pack.stdout)
  process.exit(1)
}
const tarball = fs.readFileSync(tgz)
try {
  await libpub.publish(manifest, tarball, {
    registry: 'https://registry.npmjs.org/',
    access: 'public',
    token,
    forceAuth: { token },
    provenance: false,
  })
  console.log('UNEXPECTED_SUCCESS')
  process.exit(2)
} catch (e) {
  console.log(`code=${e.code || '?'} status=${e.statusCode || e.status || '?'}`)
  if (e.code === 'EOTP') {
    console.log('FAIL_STILL_NEEDS_OTP')
    process.exit(1)
  }
  // Republish of an existing version: E409 or E403 — both prove auth worked without OTP
  const msg = String(e.message || e)
  if (
    e.code === 'E409' ||
    e.code === 'E403' ||
    /previously published|cannot publish over/i.test(msg)
  ) {
    console.log('PASS_BYPASS_2FA_NO_OTP')
    process.exit(0)
  }
  console.log(msg.slice(0, 300))
  process.exit(1)
}
