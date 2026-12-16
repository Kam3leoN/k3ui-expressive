#!/usr/bin/env node
/**
 * Unpublish @kam3leon/k3ux (session + WebAuthn OTP — bypass tokens cannot DELETE).
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const open = require(path.join(ROOT, 'node_modules/open'));
const OTP_FILE = path.join(os.tmpdir(), 'k3-npm-otp.txt');
const URL_FILE = path.join(os.tmpdir(), 'k3-npm-auth-url.txt');

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(String(answer || '').trim());
    });
  });
}

async function waitForOtp(timeoutMs = 300_000) {
  if (fs.existsSync(OTP_FILE)) fs.unlinkSync(OTP_FILE);
  console.log(`\nValide Windows Hello / 2FA dans le navigateur, puis colle l'OTP ici`);
  console.log(`(ou écris-le dans ${OTP_FILE})\n`);
  const filePoll = (async () => {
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
  const stdinAsk = ask('OTP npm > ').then((otp) => {
    if (!/^\d{6,}$/.test(otp)) throw new Error('OTP invalide');
    return otp;
  });
  return Promise.race([stdinAsk, filePoll]);
}

function runUnpublish(otp) {
  const args = ['unpublish', '@kam3leon/k3ux', '--force'];
  if (otp) args.push(`--otp=${otp}`);
  const res = spawnSync('npm', args, {
    encoding: 'utf8',
    shell: true,
    env: { ...process.env },
  });
  return res;
}

const first = runUnpublish();
const out = `${first.stdout || ''}\n${first.stderr || ''}`;
console.log(out);

if (first.status === 0) {
  console.log('OK — @kam3leon/k3ux unpublished');
  process.exit(0);
}

if (!/EOTP|one-time password/i.test(out)) {
  console.error('Échec (pas EOTP) — voir ci-dessus');
  process.exit(1);
}

const urlMatch = out.match(/https:\/\/www\.npmjs\.com\/(?:auth\/cli|login)\/[^\s]+/);
if (urlMatch) {
  const loginUrl = urlMatch[0];
  fs.writeFileSync(URL_FILE, `${loginUrl}\n`);
  console.log('Ouvre:', loginUrl);
  await open(loginUrl);
} else {
  console.log('Pas d’URL dans la sortie — ouvre le challenge npm manuellement si une fenêtre Hello apparaît.');
  console.log(out);
}

const otp = await waitForOtp();
console.log('OTP reçu — unpublish…');
const second = runUnpublish(otp);
console.log(`${second.stdout || ''}\n${second.stderr || ''}`);
if (second.status !== 0) process.exit(second.status || 1);

const check = spawnSync('npm', ['view', '@kam3leon/k3ux', 'version'], {
  encoding: 'utf8',
  shell: true,
});
if (check.status === 0) {
  console.error('Package encore visible:', check.stdout.trim());
  process.exit(1);
}
console.log('OK — @kam3leon/k3ux retiré de npm');
