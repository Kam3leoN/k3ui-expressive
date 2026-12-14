# Publish monorepo packages with Windows Hello — ONE OTP per package, verified.
$host.UI.RawUI.WindowTitle = 'npm publish — Windows Hello'
Set-Location D:\K3ui

Write-Host ''
Write-Host '=== npm publish (propre) ===' -ForegroundColor Cyan
Write-Host '1 package = 1 OTP max. Ne relance PAS tant que le challenge est ouvert.' -ForegroundColor Yellow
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
node .\scripts\npm-publish.mjs @targets
$code = $LASTEXITCODE

Write-Host ''
if ($code -eq 0) {
  Write-Host '--- registry ---' -ForegroundColor Green
  npm view @kam3leon/k3ui version
  npm view @kam3leon/k3ux version
} else {
  Write-Host 'Echec — ne renvoie pas un vieil OTP; ouvre le NOUVEAU lien Chrome.' -ForegroundColor Red
}
exit $code
