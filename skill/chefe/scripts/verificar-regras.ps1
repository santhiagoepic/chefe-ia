# Verificador de regras do metodo /chefe (CSS/JS/HTML puros, convencoes do kit).
# Uso: powershell -NoProfile -ExecutionPolicy Bypass -File verificar-regras.ps1 -Projeto <pasta>
# Saida: linhas OK / FALHA / AVISO e um total. Codigo de saida = numero de falhas.
param([string]$Projeto = '.')

$ErrorActionPreference = 'Continue'
$Projeto = (Resolve-Path $Projeto).Path
$script:falhas = 0

function Rel($m) {
  $p = $m.Path.Replace($Projeto + '\', '')
  $linha = $m.Line.Trim()
  if ($linha.Length -gt 90) { $linha = $linha.Substring(0, 90) + '...' }
  "{0}:{1}  {2}" -f $p, $m.LineNumber, $linha
}
function Ok($t) { Write-Output "OK    $t" }
function Falha($t, $itens) {
  $script:falhas++
  Write-Output "FALHA $t"
  @($itens) | Select-Object -First 8 | ForEach-Object { Write-Output "        $_" }
}
function Aviso($t, $itens) {
  Write-Output "AVISO $t"
  @($itens) | Select-Object -First 8 | ForEach-Object { Write-Output "        $_" }
}
function Arquivos($ext) {
  @(Get-ChildItem -Path $Projeto -Recurse -File -Filter $ext -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -notmatch '\\(\.git|node_modules|testes)\\' })
}

$css = Arquivos '*.css'
$js = Arquivos '*.js'
$html = Arquivos '*.html'

# ---------- CSS ----------
if ($css.Count -gt 0) {
  $base = $css | Where-Object { $_.Name -eq 'base.css' }
  $semBase = @($css | Where-Object { $_.Name -ne 'base.css' })
  $semTokens = @($css | Where-Object { $_.Name -ne 'tokens.css' })

  $m = @($semBase | Select-String -Pattern '!important')
  if ($m.Count) { Falha '!important fora de base.css' ($m | ForEach-Object { Rel $_ }) } else { Ok 'sem !important fora de base.css' }

  $m = @($css | Select-String -Pattern 'prefers-reduced-motion')
  if ($m.Count -gt 1) { Falha "prefers-reduced-motion repetido ($($m.Count)x): deve haver 1 bloco, em base.css" ($m | ForEach-Object { Rel $_ }) }
  elseif ($m.Count -eq 1) { Ok 'um unico bloco prefers-reduced-motion' }
  else { Aviso 'nenhum bloco prefers-reduced-motion' @() }

  $m = @($semTokens | Select-String -Pattern '#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(')
  if ($m.Count) { Falha 'cor fixa fora de tokens.css' ($m | ForEach-Object { Rel $_ }) } else { Ok 'cores so em tokens.css' }

  $m = @($css | Select-String -Pattern '^\s*#[A-Za-z_-]')
  if ($m.Count) { Falha 'seletor por ID no CSS' ($m | ForEach-Object { Rel $_ }) } else { Ok 'sem seletor por ID' }

  $m = @($semBase | Select-String -Pattern '^[^{}/@]*\.[\w-]+\s+(a|p|li|ul|ol|td|th|tr|span|svg|div|button|input|h[1-6]|table|select|path|img)\b[^{]*\{')
  if ($m.Count) { Falha 'seletor descendente de elemento fora de base.css (use classe)' ($m | ForEach-Object { Rel $_ }) } else { Ok 'sem seletor descendente de elemento' }

  if ($base) {
    if (Select-String -Path $base.FullName -Pattern 'font:\s*inherit' -Quiet) { Ok 'font: inherit em controles (base.css)' }
    else { Falha 'base.css sem "button, input, select, textarea { font: inherit; }"' @() }
  }
}

# ---------- HTML ----------
if ($html.Count -gt 0) {
  $m = @($html | Select-String -Pattern 'type\s*=\s*.module')
  if ($m.Count) { Falha 'type="module" (nao funciona em file://)' ($m | ForEach-Object { Rel $_ }) } else { Ok 'sem ES modules' }
  $m = @($html | Select-String -Pattern 'src\s*=\s*"https?://|href\s*=\s*"https?://[^"]*\.(css|js)')
  if ($m.Count) { Falha 'recurso externo (CDN) no HTML' ($m | ForEach-Object { Rel $_ }) } else { Ok 'sem recursos externos' }
}

# ---------- JS ----------
if ($js.Count -gt 0) {
  if (Get-Command node -ErrorAction SilentlyContinue) {
    $erros = @()
    foreach ($f in $js) {
      $saida = & node --check $f.FullName 2>&1
      if ($LASTEXITCODE -ne 0) { $erros += ($f.Name + ': ' + (($saida | Select-Object -First 3) -join ' ')) }
    }
    if ($erros.Count) { Falha 'erro de sintaxe (node --check)' $erros } else { Ok "sintaxe JS valida ($($js.Count) arquivos)" }
  } else { Aviso 'node nao encontrado: sintaxe JS nao verificada' @() }

  $m = @($js | Select-String -Pattern 'DOMContentLoaded')
  $arqs = @($m | Select-Object -ExpandProperty Filename -Unique)
  if ($arqs.Count -gt 1) { Falha "inicializacao em varios arquivos ($($arqs -join ', ')): so app.js deve inicializar" ($m | ForEach-Object { Rel $_ }) }
  else { Ok 'inicializacao em um unico ponto' }

  $svgErros = @()
  foreach ($f in $js) {
    $linhas = Get-Content -LiteralPath $f.FullName -Encoding UTF8
    $vars = @()
    foreach ($l in $linhas) {
      $mm = [regex]::Match($l, '([A-Za-z_$][\w$]*)\s*=\s*[^;=]*createElementNS')
      if ($mm.Success) { $vars += $mm.Groups[1].Value }
    }
    foreach ($v in ($vars | Select-Object -Unique)) {
      $hit = $f | Select-String -Pattern ('\b' + [regex]::Escape($v) + '\.className\s*=')
      foreach ($h in $hit) { $svgErros += (Rel $h) }
    }
  }
  if ($svgErros.Count) { Falha 'className em elemento SVG (use setAttribute("class", ...))' $svgErros } else { Ok 'sem className em SVG' }

  $m = @($js | Select-String -Pattern '\.style\.(?!left\b|top\b|width\b|height\b|transform\b|animationDelay\b|setProperty\b)\w+')
  if ($m.Count) { Aviso 'estilo aplicado via JS (prefira classe ou hidden)' ($m | ForEach-Object { Rel $_ }) } else { Ok 'sem estilo indevido via JS' }

  $m = @($js | Select-String -Pattern "innerHTML\s*=\s*(''|`"`")")
  if ($m.Count) { Aviso 'innerHTML esvaziado: confirme que nao apaga conteudo fixo do HTML' ($m | ForEach-Object { Rel $_ }) }
}

if (-not (Test-Path (Join-Path $Projeto 'RELATORIO.md'))) { Aviso 'RELATORIO.md ausente' @() }

Write-Output ("RESULTADO: {0} falha(s)" -f $script:falhas)
exit $script:falhas
