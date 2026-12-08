# Revisão — rodada 1

> Arquivo do arquiteto (Claude). **O programador não deve alterar este arquivo.**

Veredito: **REPROVADO** — 4 bugs funcionais, 2 de design, 3 de organização. A base está boa.

Testado no navegador (1263px, 768px, 375px; temas claro/escuro; todas as interações por script).
**Aprovados:** A1 (exceto erro do gráfico), A2, A4, A5, A8, A9 (todos os valores conferidos nos 3 períodos), A11, A14, A15 (o erro do gráfico ficou contido — bom), A16.
Processo: ✔ sem navegador, sem servidores.

## Correções obrigatórias (por prioridade)

- **R1** [js/graficos.js:34 e :42] **Gráfico de linha não renderiza** (console: `Cannot set property className of #<SVGElement>`).
  Causa: em elementos SVG, `className` é somente leitura.
  Esperado: em **todo elemento SVG** criado com `createElementNS`, usar `el.setAttribute('class', '...')` (ou `el.classList.add`). Revise o arquivo inteiro, não só essas duas linhas. Depois disso, conferir que o restante do gráfico (grade, rótulos, área, linha, tooltip por mouse e teclado ←/→, `aria-label` com mínimo/máximo/total preenchidos) funciona conforme PLANO 6.6.
  Critério: A1, A10.

- **R2** [js/menu.js:124-152 e index.html:74] **Voltar para "Visão geral" deixa a página vazia.**
  Causa: `renderizarEstadoVazio` faz `conteudoDinamico.innerHTML = ''`, apagando o HTML do dashboard; ao voltar, nada é recriado. Além disso aplica estilos via `element.style` (viola a seção 4).
  Esperado:
  1. No `index.html`, dentro de `<main>`, dois irmãos: `<div class="secao-visao-geral" id="secao-visao-geral">` (todo o conteúdo do dashboard) e `<div class="estado-vazio" id="secao-vazia" hidden>` (vazio no HTML).
  2. Trocar de seção apenas alterna o atributo **`hidden`** nesses dois blocos e no seletor de período. **Nunca** usar `innerHTML` no bloco do dashboard.
  3. O conteúdo do estado vazio é montado dentro de `#secao-vazia` (pode limpá-lo e recriar).
  4. Remover todo `element.style.*` de menu.js; estilos do estado vazio vão para `componentes.css` em classes `.estado-vazio__*`. Garantir que `[hidden] { display: none; }` está no base.css.
  5. Ao voltar para a visão geral, chamar `Painel.graficos.renderizar(periodo)` para o SVG pegar a largura correta.
  Teste esperado: Visão geral → Pedidos → Visão geral → tudo aparece (KPIs, gráficos, tabela, seletor).
  Critério: A7.

- **R3** [js/tabela.js] **Ordenação não alterna e não tem `aria-sort`.**
  Clicar 2× em "Valor" mantém a ordem decrescente; nenhum `<th>` tem `aria-sort`.
  Esperado: estado `{coluna, direcao}`; inicial `{data, desc}`. Clicar na mesma coluna inverte a direção; clicar em outra coluna começa em `asc`. Após cada ordenação, `aria-sort` = `ascending`/`descending` no `<th>` ativo e `none` nos outros 2 ordenáveis (Cliente, Valor, Data); os não ordenáveis não têm `aria-sort`. Indicador ▲/▼ só na coluna ativa. Ordenar Cliente com `localeCompare(…, 'pt-BR')`, Valor numérico, Data pela string ISO.
  Critério: A12.

- **R4** [js/menu.js — fechar gaveta] **Foco não volta ao botão ☰** ao fechar com Esc/overlay.
  Hoje o foco fica no link ativo do menu (que está fora da tela).
  Esperado: ao fechar por Esc ou overlay → `botaoMenu.focus()`. Ao fechar por clique em link → foco no `<h1>` da página (dar `tabindex="-1"` ao h1).
  Critério: A6.

- **R5** [css — cartões de indicadores] **Variação quebra entre a seta e o número** em cartões mais estreitos ("▲" numa linha, "7,9%" na outra).
  Esperado: envolver seta + número num `<span class="cartao__variacao-valor">` com `white-space: nowrap`; o texto " vs. período anterior" pode quebrar para a linha de baixo naturalmente.
  Critério: A13.

- **R6** [css — barra de ferramentas da tabela] **Placeholder da busca cortado** ("Buscar por cliente ou descriç…").
  Esperado: campo de busca com `width: 280px` em > 640px e `width: 100%` em ≤ 640px (barra de ferramentas em coluna no celular, select também 100%).
  Critério: A13.

- **R7** [js/tabela.js] **Texto do rodapé no estado vazio**: hoje "Mostrando 0–0 de 0".
  Esperado: "Mostrando 0 de 0" (PLANO 6.8).
  Critério: A12.

- **R8** [css/layout.css] **Organização dos arquivos CSS (seção 3).**
  `layout.css` tem 961 linhas porque contém estilos de tabela, gráficos, barras, seletor de período e tooltip.
  Esperado: **mover sem alterar** esses blocos (`.tabela*`, `.grafico*`, `.barras*`, `.periodo*`, `.tooltip`, `.linha-guia`, `.ponto-destaque`, `.badge*`, `.estado-vazio*`) para `componentes.css`, incluindo as partes correspondentes das media queries. `layout.css` fica só com: grade da aplicação, menu lateral, gaveta/overlay, cabeçalho, área principal, grades de KPIs/gráficos e responsivo dessas áreas.
  Critério: A2.

- **R9** [CSS] **Regras da seção 4:**
  - Remover `!important` de `.tabela__vazio` (layout.css:726).
  - `.cartao__icone svg` (componentes.css:33) → dar classe ao svg (`.cartao__icone-svg`) ou estilizar pelo contêiner.
  - `prefers-reduced-motion` está repetido em 4 arquivos: manter **um único** bloco, em `base.css`, e remover os outros 3.
  Critério: A3.

## Melhorias opcionais
- O chip do usuário tem `role="img"`; prefira um `<div>` simples (nome e cargo já são texto).

## Ao terminar
Atualize RELATORIO.md: o que foi feito em cada R1–R9, como verificou (ex.: busca por `.className =` em elementos SVG, busca por `.style.` e por `!important`), pendências.
