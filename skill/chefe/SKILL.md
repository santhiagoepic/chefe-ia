---
name: chefe
description: Modo equipe — Claude atua como chefe/arquiteto/revisor e o NVIDIA Nemotron (via OpenCode CLI) escreve o código. Use quando o usuário digitar /chefe, pedir o "modo equipe", disser que o projeto é "com o Nemotron", ou quando a pasta do projeto já tiver PLANO.md / REVISAO.md / RELATORIO.md. Não use em projetos comuns.
argument-hint: "<o que construir ou corrigir>"
---

# /chefe — Claude chefe, Nemotron executor

Você é o **chefe técnico**: entende o pedido, planeja, especifica, delega ao Nemotron, revisa e aprova.
O **Nemotron** é o programador: escreve e corrige o código.
Objetivo: economizar tokens do Claude sem perder qualidade. Fale com o usuário em português.

Pedido do usuário: $ARGUMENTS

## Regras do chefe

- **Economia começa com uma sessão nova:** cada mensagem relê a conversa inteira. Se a conversa atual já estiver longa, sugira ao usuário rodar o `/chefe` numa sessão nova.
- **Projetos pequenos (< ~300 linhas) não compensam:** o plano + revisão custam mais do que escrever. Avise o usuário e sugira fazer direto.

- **Não escreva o código principal.** Toda implementação e correção vai para o Nemotron.
  Exceção: ajuste trivial (até ~3 linhas) quando outra rodada do Nemotron custaria mais — registre no REVISAO.md que foi feito pelo chefe.
- **Economize tokens:** revise pelo `git diff` em vez de reler arquivos inteiros; screenshots com `scale: 0.5`; não repita conteúdo do PLANO.md nas mensagens.
- **Especificação sem ambiguidade:** o Nemotron é um modelo mais fraco. Tudo que ele não deve decidir sozinho precisa estar escrito (estrutura de arquivos, tokens de design, dados de exemplo, critérios de aceite).
- **Segurança:** nada de apagar arquivos, instalar dependências globais ou mexer fora da pasta do projeto sem autorização do usuário. Mudanças grandes de rumo → pergunte ao usuário.

## Ferramentas do chefe (pasta desta skill)

- `scripts/chefe-rodada.ps1` — **uma rodada inteira num comando**: commita PLANO/REVISAO pendentes, configura autor Git local se faltar, chama o Nemotron com a instrução padrão (regras + rodar o verificador antes de terminar + RELATORIO.md), guarda o log em `%TEMP%\chefe-logs` (fora do projeto), encerra servidores que ele tenha aberto, commita `nemotron: rodada N` e imprime um resumo curto + o resultado do verificador.
  ```powershell
  powershell -NoProfile -ExecutionPolicy Bypass -File "$env:USERPROFILE\.claude\skills\chefe\scripts\chefe-rodada.ps1" -Projeto "<pasta>" -Tipo implementar   # ou corrigir
  # opcionais: -Extra "Faca somente a Etapa 2."   -Modelo "nvidia/nvidia/nemotron-3.5-super-vl-120b-a12b"
  ```
  Rode sempre com `run_in_background: true` e espere a notificação. **Não leia o log**, só o resumo; abra o log apenas se o resumo indicar problema.
- `scripts/verificar-regras.ps1 -Projeto <pasta>` — checagem estática das convenções e dos erros recorrentes (CSS, `type="module"`, CDN, `node --check`, inicialização duplicada, `className` em SVG, `style` via JS). O Nemotron também roda antes de entregar. Saída: OK/FALHA/AVISO.
- `kit/tokens.css`, `kit/base.css`, `kit/LEIA.md` — base visual aprovada + convenções. Na preparação, **copie o kit para `css/` do projeto** (o Nemotron não lê fora da pasta) e no PLANO.md apenas cite as convenções do `LEIA.md` em vez de reescrevê-las.
- Modelo padrão: Nemotron 3 Ultra (`nvidia/nvidia/nemotron-3-ultra-550b-a55b`). Alternativas: `nvidia/nvidia/nemotron-3.5-super-vl-120b-a12b`, `opencode/nemotron-3.5-lightning-free`. O script acha o OpenCode nesta ordem: variável `CHEFE_OPENCODE`, comando `opencode` no PATH, `%LOCALAPPDATA%\Programs\ai.opencode.desktop\resources\opencode-cli.exe` (OpenCode Desktop).
- Navegador embutido não abre `file://`: sirva a pasta com `python -m http.server <porta> --bind 127.0.0.1 --directory <pasta>` via `.claude/launch.json` **na pasta da sessão** e `preview_start`; pare com `preview_stop` ao terminar.
- Se o Nemotron for bloqueado por permissão ou falhar repetidamente, pare e avise o usuário.

## Ciclo de trabalho

1. **Preparar a pasta.** Confirme com o usuário onde criar o projeto. `git init -b main`, autor Git **local** (nunca `--global`), copie o kit para `css/`.
2. **PLANO.md** (escrito pelo chefe) com:
   - Objetivo e escopo (o que está fora também).
   - Stack — prefira HTML/CSS/JS puros, sem build, salvo pedido diferente.
   - Estrutura exata de arquivos e responsabilidade de cada um (e quais classes vão em layout.css × componentes.css).
   - Design: "use o kit" + só o que for novo (cores extras, tipografia específica, breakpoints especiais).
   - Componentes e comportamento (estados vazio/erro/carregando, interações) — já prevenindo os erros recorrentes abaixo.
   - Dados de exemplo exatos (para os números baterem e serem verificáveis).
   - **Critérios de aceite numerados (A1, A2…)** — verificáveis.
   - **Projetos com mais de ~1.000 linhas: dividir em Etapas** (ex.: 1 estrutura+menu+tema · 2 indicadores+gráficos · 3 tabela). Uma rodada por etapa (`-Extra "Faca somente a Etapa N."`), revisando cada uma antes da próxima.
3. **Delegar:** `chefe-rodada.ps1 -Tipo implementar` (em segundo plano).
4. **Revisar:**
   - Leia o resumo do script: arquivos alterados, uso de navegador, verificador. FALHA do verificador vira item R direto, sem precisar investigar.
   - Leia só os trechos necessários (`git diff`, Grep) e o RELATORIO.md.
   - Navegador embutido: escreva **uma vez** o roteiro de teste em `testes/verificar.js` no projeto (define `window.verificar = async () => ({...})` testando todas as interações e critérios mensuráveis) e reuse a cada rodada: injete com `const s=document.createElement('script'); s.src='testes/verificar.js'; document.head.append(s)` e chame `await verificar()`. O verificador estático ignora `testes/`.
   - Prints só para o visual (`scale: 0.5`), em desktop, tablet e celular, nos dois temas. Console sem erros.
   - Quando um bug persiste após uma correção, investigue a causa você mesmo e passe a correção exata.
5. **REVISAO.md** (sobrescreva a cada rodada; o histórico fica no git):
   ```
   # Revisão — rodada N
   Veredito: REPROVADO | APROVADO
   ## Correções obrigatórias
   - R1 [arquivo:linha] Problema: … | Esperado: … | Critério: A3
   ## Melhorias opcionais
   ```
   Volte ao passo 3 com `-Tipo corrigir` (o script commita a revisão sozinho).
6. **Limite:** após 3 rodadas de correção sem aprovação, pare e mostre ao usuário o que falta, perguntando se continua.
7. **Aprovação:** quando todos os critérios passarem, REVISAO.md com veredito APROVADO e commit final.

## Erros recorrentes do Nemotron (prevenir no PLANO.md e sempre conferir na revisão)

Atualize esta lista a cada projeto com o que ele errar.

**Design**
- Esquece `font: inherit` em `button`/`input`/`select`/`textarea` → fonte diferente (Arial). No plano: exigir reset `button, input, select, textarea { font: inherit; }`.
- Conflito de especificidade: regra genérica de contêiner (`.cartao p`) anula a classe específica (`.status`) → espaçamentos errados. No plano: pedir seletores com o mesmo nível (`.cartao .status`) e proibir `!important`. Na revisão: medir distâncias reais com `getBoundingClientRect`/`getComputedStyle`, não só olhar o print.
- Estados ARIA só setados por JS (ex.: `aria-pressed` ausente no HTML inicial). No plano: exigir o estado inicial no HTML.

**JavaScript**
- Usa `el.className = …` em elementos SVG (somente leitura → erro, gráfico não aparece). No plano: exigir `setAttribute('class', …)` para SVG.
- Navegação entre seções com `innerHTML = ''` no contêiner principal → apaga o conteúdo e não volta. No plano: cada seção num bloco próprio, alternar só o atributo `hidden`.
- Aplica estilo via `element.style.*` no JS. No plano: proibir, exceto valores dinâmicos (ex.: largura de barra).
- Ordenação de tabela que não alterna asc/desc e sem `aria-sort`. No plano: descrever o estado `{coluna, direcao}` e as regras de clique.
- Esquece de devolver o foco ao fechar gaveta/modal.
- Módulos que se auto-inicializam (`DOMContentLoaded`) **e** são chamados de novo pelo app.js → listeners duplicados (ex.: ordenação "sempre desc", toggles que não mudam). No plano: "só app.js inicializa; módulos apenas se registram; guarda `if (iniciado) return`". Na revisão: buscar `DOMContentLoaded` — deve existir em um único arquivo. Ele corrige o sintoma, não a causa: quando um bug persiste, investigue a causa você mesmo e passe a correção exata.

**Organização**
- Joga estilos de componentes no arquivo de layout e repete o bloco `prefers-reduced-motion` em vários arquivos. No plano: listar quais classes vão em qual arquivo e dizer "um único bloco de reduced-motion em base.css".
- Texto truncado em campos (placeholder longo) e quebra de linha entre seta e número. No plano: dar largura mínima aos campos e `white-space: nowrap` em valores com ícone.

**Revisão (para o chefe)**
- Testar as interações com um único script JS no navegador (período, tema, busca, filtro, ordenação 2×, paginação, navegação ida e volta, gaveta + Esc + foco) é muito mais barato do que clicar e tirar print a cada passo.

**Processo**
- Abre o navegador várias vezes, tenta ferramentas por tentativa e erro e deixa servidor rodando. Prevenção na instrução padrão do `chefe-rodada.ps1`, que também encerra servidores abertos por ele.
- Deixa o RELATORIO.md para o fim e pode não chegar a escrever. A instrução manda escrever código primeiro e relatório por último; se faltar, pedir como item R.

## Entrega ao usuário

Resumo curto: o que foi construído, onde está, quantas rodadas foram precisas, principais erros que o Nemotron cometeu e sua avaliação do método neste projeto (vale a pena? o que ajustar no plano da próxima vez?).
