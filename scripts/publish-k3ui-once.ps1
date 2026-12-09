$host.UI.RawUI.WindowTitle = 'npm publish'
Set-Location D:\K3ui
Write-Host 'Publishing @kam3leon/k3ui@2.0.0' -ForegroundColor Cyan
Write-Host 'Quand Chrome s ouvre: choisis la cle de securite npm_WindowsHello (Windows Hello).' -ForegroundColor Yellow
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
