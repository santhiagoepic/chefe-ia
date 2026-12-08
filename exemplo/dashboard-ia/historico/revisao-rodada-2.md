# Revisão — rodada 2

> Arquivo do arquiteto (Claude). **O programador não deve alterar este arquivo.**

Veredito: **REPROVADO** — falta 1 bug funcional (causa encontrada) e 1 ajuste de regra.

Conferido no navegador:
- R1 ✔ gráfico de linha renderiza (grade, 7 rótulos no eixo X, área + linha, `aria-label` com mínimo/máximo/total, tooltip por mouse e teclado, dentro do cartão).
- R2 ✔ Visão geral → Pedidos → Visão geral restaura tudo.
- R4 ✔ · R5 ✔ (`nowrap`) · R6 ✔ (280px) · R7 ✔ ("Mostrando 0 de 0") · R8 ✔ (layout.css 961 → 422 linhas) · R9 ✔.
- R3 ✘ — ver R10.

## Correções obrigatórias

- **R10** [js/tabela.js:267-271, js/menu.js:~240, js/tema.js:~70, js/app.js] **Módulos inicializados duas vezes.**
  Sintoma: a ordenação da tabela sempre fica decrescente (clicar em "Valor" ou "Cliente" 1× ou 2× → `descending`).
  Causa: `tabela.js` se inicializa sozinho no `DOMContentLoaded` **e** `app.js` chama `Painel.tabela.iniciar()` de novo → cada botão recebe 2 listeners; o 1º põe `asc`, o 2º inverte para `desc`. `menu.js` e `tema.js` têm o mesmo padrão de auto-inicialização.
  Esperado:
  1. Remover o bloco `if (document.readyState === 'loading') … inicializar()` do **final de tabela.js, menu.js e tema.js**. Esses arquivos só **registram** o módulo em `Painel.*`.
  2. `app.js` é o **único** ponto de inicialização (já chama tema, menu, indicadores, gráficos, tabela).
  3. Em cada `inicializar`/`iniciar` desses 3 módulos, adicionar proteção: `if (iniciado) return; iniciado = true;`.
  Teste esperado: clicar "Valor" → `ascending` (menor primeiro); de novo → `descending`; clicar "Cliente" → `ascending` (A→Z) e "Valor" volta para `none`.
  Critério: A12.

- **R11** [js/menu.js:136 e :146, js/tema.js:37-38, js/graficos.js:176] **Estilo via `element.style` (seção 4 do PLANO).**
  Esperado:
  - Seletor de período: `periodoSeletor.hidden = !isVisaoGeral` (no lugar de `style.display`).
  - Ícones do tema: `iconeLua.hidden = tema === 'escuro'; iconeSol.hidden = tema !== 'escuro';`.
  - `circulo.style.pointerEvents = 'none'` → mover para o CSS em `.ponto-destaque { pointer-events: none; }`.
  - Os `style.left/top` do tooltip e `style.width`/`animationDelay` das barras **podem ficar** (valores dinâmicos).
  Critério: A3.

## Ao terminar
Atualize RELATORIO.md com o que foi feito em R10 e R11 e como verificou (ex.: busca por `DOMContentLoaded` → deve sobrar só em app.js; busca por `.style.display`).
