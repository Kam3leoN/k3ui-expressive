# Legacy fallback — prefer: npm run release:setup  then  npm run release
$host.UI.RawUI.WindowTitle = 'npm publish — fallback OTP'
Set-Location D:\K3ui

Write-Host ''
Write-Host '=== Prefer OTP-free publish ===' -ForegroundColor Cyan
Write-Host '  npm run release:setup   # once — Granular token Bypass 2FA'
Write-Host '  npm run release         # publish without Windows Hello'
Write-Host ''
Write-Host 'Fallback OTP (this script) — 1 Hello challenge per package.' -ForegroundColor Yellow
Write-Host ''

$who = npm whoami 2>$null
if ($LASTEXITCODE -ne 0 -or -not $who) {
  Write-Host 'Session absente — npm login (npm_WindowsHello)…' -ForegroundColor Yellow
  npm login --auth-type=web
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  $who = npm whoami 2>$null
}
Write-Host ("Connecte: {0}" -f $who) -ForegroundColor Green
Write-Host ''

$targets = if ($args.Count -gt 0) { $args } else { @('--all') }
node .\scripts\npm-publish.mjs @targets --otp-ok
$code = $LASTEXITCODE

Write-Host ''
if ($code -eq 0) {
  Write-Host '--- registry ---' -ForegroundColor Green
  npm view @kam3leon/k3ui version
  npm view @kam3leon/k3ux version
} else {
  Write-Host 'Echec — utilise npm run release:setup pour publier sans OTP.' -ForegroundColor Red
}
exit $code
