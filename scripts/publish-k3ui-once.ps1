$host.UI.RawUI.WindowTitle = 'npm publish'
Set-Location D:\K3ui
Write-Host '=== @kam3leon/k3ui@2.1.0 ===' -ForegroundColor Cyan
Write-Host '1) Si besoin, npm login (choisis la cle npm_WindowsHello / Windows Hello).' -ForegroundColor Yellow
Write-Host '2) Puis publish.' -ForegroundColor Yellow
Write-Host ''

$who = npm whoami 2>$null
if ($LASTEXITCODE -ne 0 -or -not $who) {
  Write-Host 'Session npm absente/expiree — login...' -ForegroundColor Yellow
  npm login --auth-type=web
  if ($LASTEXITCODE -ne 0) {
    Write-Host 'Login echoue.' -ForegroundColor Red
    exit $LASTEXITCODE
  }
  $who = npm whoami 2>$null
}
Write-Host ("Connecte: {0}" -f $who) -ForegroundColor Green

Write-Host 'Publishing @kam3leon/k3ui@2.1.0 — valide npm_WindowsHello si Chrome s ouvre.' -ForegroundColor Cyan
npm publish -w @kam3leon/k3ui --access public --ignore-scripts
$code = $LASTEXITCODE
Write-Host ("Exit: {0}" -f $code)
if ($code -eq 0) {
  npm view @kam3leon/k3ui version
  Write-Host 'OK — tu peux fermer cette fenetre.' -ForegroundColor Green
} else {
  Write-Host 'Echec — valide Windows Hello puis reessaie si besoin.' -ForegroundColor Red
}
exit $code

