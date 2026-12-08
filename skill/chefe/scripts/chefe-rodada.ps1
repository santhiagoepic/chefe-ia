# Executa uma rodada do Nemotron (via OpenCode) num projeto do metodo /chefe e devolve um resumo curto.
# Uso:
#   powershell -NoProfile -ExecutionPolicy Bypass -File chefe-rodada.ps1 -Projeto <pasta> -Tipo implementar|corrigir [-Extra "texto"] [-Modelo id]
# O que faz: commita o que o chefe deixou pendente (PLANO/REVISAO), chama o Nemotron com as regras padrao,
# guarda o log fora do projeto, encerra servidores que ele tenha aberto, commita a rodada e roda o verificador.
param(
  [Parameter(Mandatory = $true)][string]$Projeto,
  [ValidateSet('implementar', 'corrigir')][string]$Tipo = 'corrigir',
  [string]$Extra = '',
  [string]$Modelo = 'nvidia/nvidia/nemotron-3-ultra-550b-a55b'
)

$ErrorActionPreference = 'Continue'
# OpenCode: variavel CHEFE_OPENCODE > comando 'opencode' no PATH > instalacao do OpenCode Desktop no Windows
$oc = $env:CHEFE_OPENCODE
if (-not $oc) { $oc = (Get-Command opencode, opencode-v2 -ErrorAction SilentlyContinue | Select-Object -First 1).Source }
if (-not $oc) { $oc = Join-Path $env:LOCALAPPDATA 'Programs\ai.opencode.desktop\resources\opencode-cli.exe' }
if (-not (Test-Path $oc)) { Write-Output "ERRO: OpenCode nao encontrado. Instale o OpenCode ou defina CHEFE_OPENCODE com o caminho do executavel."; exit 1 }
$Projeto = (Resolve-Path $Projeto).Path
$verificador = Join-Path $PSScriptRoot 'verificar-regras.ps1'
$logDir = Join-Path $env:TEMP 'chefe-logs'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$log = Join-Path $logDir ('{0}-{1:yyyyMMdd-HHmmss}.log' -f (Split-Path $Projeto -Leaf), (Get-Date))

# --- Git: repositorio, autor local e commit do que o chefe deixou ---
if (-not (Test-Path (Join-Path $Projeto '.git'))) { git -C $Projeto init -q -b main }
if (-not (git -C $Projeto config --local core.autocrlf)) { git -C $Projeto config --local core.autocrlf false }
if (-not (git -C $Projeto config user.name)) {
  git -C $Projeto config user.name 'Equipe IA (chefe + executor)'
  git -C $Projeto config user.email 'equipe-ia@local'
}
if (git -C $Projeto status --porcelain) {
  git -C $Projeto add -A
  git -C $Projeto commit -q -m 'chefe: plano/revisao'
}
$rodada = @(git -C $Projeto log --oneline --grep 'nemotron: rodada').Count + 1

# --- Instrucao padrao ---
if ($Tipo -eq 'implementar') {
  $tarefa = 'Leia PLANO.md inteiro com atencao e implemente exatamente o que esta especificado. Se o plano tiver etapas, faca somente a etapa indicada nesta mensagem.'
} else {
  $tarefa = 'Leia REVISAO.md e corrija exatamente os itens R listados, consultando PLANO.md quando citado. Altere somente o necessario.'
}
$regras = 'Trabalhe apenas dentro desta pasta. Nao altere PLANO.md nem REVISAO.md. Nao apague arquivos que voce nao criou. Nao instale nada. NAO abra navegador, NAO use ferramentas de navegador e NAO inicie servidores: o teste visual e feito pelo arquiteto. Se uma ferramenta falhar 2 vezes, pare e registre no relatorio.'
$auto = "Antes de terminar, rode este verificador e corrija toda linha FALHA que aparecer: powershell -NoProfile -ExecutionPolicy Bypass -File `"$verificador`" -Projeto ."
$relatorio = 'Por ultimo, crie ou atualize RELATORIO.md com: arquivos alterados, o que foi feito em cada item (A... ou R...), verificacoes executadas (inclua o RESULTADO do verificador) e pendencias.'
$mensagem = "Voce e o programador desta equipe. $tarefa $Extra $regras $auto $relatorio"

# --- Execucao ---
function Get-PidsEscutando { @(Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique) }
$antes = Get-PidsEscutando
$inicio = Get-Date
Push-Location $Projeto
& $oc run --model $Modelo $mensagem 2>&1 | Out-File -FilePath $log -Encoding utf8
$codigo = $LASTEXITCODE
Pop-Location
$duracao = (Get-Date) - $inicio

# --- Limpeza de servidores abertos durante a rodada ---
$limpeza = @()
foreach ($procId in (Get-PidsEscutando | Where-Object { $antes -notcontains $_ })) {
  $p = Get-CimInstance Win32_Process -Filter "ProcessId=$procId" -ErrorAction SilentlyContinue
  if ($p -and $p.CreationDate -ge $inicio -and $p.Name -match '^(python|node|php|ruby|deno|bun)') {
    Stop-Process -Id $procId -Force -Confirm:$false -ErrorAction SilentlyContinue
    $limpeza += "encerrado: $($p.Name) pid $procId"
  } elseif ($p -and $p.CreationDate -ge $inicio) {
    $limpeza += "aviso: processo novo $($p.Name) pid $procId abriu porta (nao encerrado)"
  }
}

# --- Commit da rodada ---
$mudou = git -C $Projeto status --porcelain
if ($mudou) {
  git -C $Projeto add -A
  git -C $Projeto commit -q -m "nemotron: rodada $rodada ($Tipo)"
}

# --- Resumo ---
Write-Output ('=== Rodada {0} ({1}) | {2} | {3:mm\:ss} min | saida {4}' -f $rodada, $Tipo, $Modelo, $duracao, $codigo)
if ($mudou) { Write-Output 'Arquivos:'; git -C $Projeto show --stat --format='' HEAD } else { Write-Output 'ATENCAO: nenhum arquivo foi alterado nesta rodada.' }
$nav = @(Select-String -Path $log -Pattern 'browse\.|http\.server|playwright|puppeteer|start chrome|start msedge').Count
$limiteApi = @(Select-String -Path $log -Pattern 'HTTP 429|Too Many Requests').Count
$err = @(Select-String -Path $log -Pattern 'Error:|\bfailed\b' | Where-Object { $_.Line -notmatch 'HTTP 429|Too Many Requests' }).Count
Write-Output "Uso de navegador/servidor no log: $nav | Erros de ferramenta: $err | Limite da API NVIDIA (429, novas tentativas): $limiteApi"
if ($limpeza.Count) { $limpeza | ForEach-Object { Write-Output $_ } }
if (-not (Test-Path (Join-Path $Projeto 'RELATORIO.md'))) { Write-Output 'ATENCAO: RELATORIO.md nao foi criado.' }
Write-Output "Log completo: $log"
Write-Output '--- Verificador de regras ---'
& $verificador -Projeto $Projeto
