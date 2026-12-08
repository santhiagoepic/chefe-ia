# Instala a skill /chefe no Claude Code do usuario atual.
# Uso: powershell -NoProfile -ExecutionPolicy Bypass -File .\instalar.ps1
$origem = Join-Path $PSScriptRoot 'skill\chefe'
$destino = Join-Path $env:USERPROFILE '.claude\skills\chefe'

if (Test-Path $destino) {
  Write-Output "Ja existe uma skill em $destino. Nada foi alterado."
  Write-Output 'Para atualizar, renomeie ou remova essa pasta e rode de novo.'
  exit 1
}
New-Item -ItemType Directory -Force -Path (Split-Path $destino) | Out-Null
Copy-Item -Recurse -Path $origem -Destination $destino
Write-Output "Skill instalada em $destino"
Write-Output 'Abra uma sessao nova do Claude Code e digite: /chefe <o que construir>'
