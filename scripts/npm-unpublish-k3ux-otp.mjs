#!/usr/bin/env node
/**
 * Unpublish @kam3leon/k3ux via registry DELETE + WebAuthn OTP
 * (bypass granular tokens cannot DELETE).
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const npmRoot = path.join(process.env.APPDATA, 'npm/node_modules/npm');
const npmFetch = require(path.join(npmRoot, 'node_modules/npm-registry-fetch'));
const open = require(path.join(ROOT, 'node_modules/open'));

const OTP_FILE = path.join(os.tmpdir(), 'k3-npm-otp.txt');
const URL_FILE = path.join(os.tmpdir(), 'k3-npm-auth-url.txt');
const NAME = '@kam3leon/k3ux';

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function ask(q) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(q, (a) => {
      rl.close();
      resolve(String(a || '').trim());
    });
  });
}

async function waitForOtp(timeoutMs = 300_000) {
  if (fs.existsSync(OTP_FILE)) fs.unlinkSync(OTP_FILE);
  console.log(`\nComplète Windows Hello dans le navigateur.`);
  console.log(`Puis colle l'OTP ici, ou écris-le dans:\n  ${OTP_FILE}\n`);
  const poll = (async () => {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (fs.existsSync(OTP_FILE)) {
        const otp = fs.readFileSync(OTP_FILE, 'utf8').trim();
        if (/^\d{6,}$/.test(otp)) return otp;
      }
      await sleep(400);
    }
    throw new Error('OTP timeout');
  })();
  const typed = ask('OTP npm > ').then((otp) => {
    if (!/^\d{6,}$/.test(otp)) throw new Error('OTP invalide');
    return otp;
  });
  return Promise.race([typed, poll]);
}

function sessionToken() {
  const npmrc = fs.readFileSync(path.join(os.homedir(), '.npmrc'), 'utf8');
  const m = npmrc.match(/\/\/registry\.npmjs\.org\/:_authToken=(.+)/);
  if (!m) throw new Error('Pas de token session dans ~/.npmrc — npm login');
  return m[1].trim();
}

function headerVal(headers, name) {
  if (!headers) return '';
  const v = headers[name] ?? headers[name.toLowerCase()];
  return Array.isArray(v) ? v[0] : v || '';
}

async function deletePackage(token, otp) {
  const enc = NAME.replace('/', '%2f');
  const packument = await npmFetch.json(`/${enc}?write=true`, {
    registry: 'https://registry.npmjs.org/',
    token,
    forceAuth: { token },
    ...(otp ? { otp } : {}),
  });
  const rev = packument._rev;
  console.log('rev', rev);
  return npmFetch(`/${enc}/-rev/${rev}`, {
    method: 'DELETE',
    registry: 'https://registry.npmjs.org/',
    token,
    forceAuth: { token },
    ...(otp ? { otp } : {}),
  });
}

const token = sessionToken();

try {
  await deletePackage(token);
  console.log('DELETED without OTP');
} catch (err) {
  if (err.code !== 'EOTP') {
    console.error(err);
    process.exit(1);
  }
  const notice =
    headerVal(err.headers, 'npm-notice') ||
    headerVal(err.headers, 'www-authenticate') ||
    String(err.body || err.message || '');
  console.log('EOTP — notice:', notice);
  const login =
    String(notice).match(/https:\/\/www\.npmjs\.com\/(?:auth\/cli|login)\/[^\s"']+/)?.[0] ||
    String(err.message || '').match(/https:\/\/www\.npmjs\.com\/(?:auth\/cli|login)\/[^\s"']+/)?.[0];
  if (login) {
    fs.writeFileSync(URL_FILE, `${login}\n`);
    console.log('Ouvre:', login);
    await open(login);
  } else {
    console.log('URL absente des headers — lance manuellement le challenge npm si besoin.');
    console.log('headers keys:', Object.keys(err.headers || {}));
  }
  const otp = await waitForOtp();
  console.log('OTP reçu — DELETE…');
  await deletePackage(token, otp);
}

const check = spawnSync('npm', ['view', NAME, 'version'], { encoding: 'utf8', shell: true });
if (check.status === 0) {
  console.error('Encore visible:', check.stdout.trim());
  process.exit(1);
}
console.log('OK — @kam3leon/k3ux retiré de npm');
