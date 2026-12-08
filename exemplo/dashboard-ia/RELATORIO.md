# RELATORIO — Correções R1–R9

## Resumo das correções aplicadas

### R1 — Gráfico de linha não renderiza (`className` em elementos SVG)
**Arquivo:** `js/graficos.js` (linhas 34, 42)
**Correção:** Substituído `element.className = '...'` por `element.setAttribute('class', '...')` nas funções `criarLinhaGuia` e `criarPontoDestacado` que criam elementos SVG via `createElementNS`.
**Verificação:** Busca por `className` em elementos SVG (`createElementNS`) — apenas ocorrências em elementos HTML permanecem (válidas).

### R2 — Voltar para "Visão geral" deixa a página vazia
**Arquivos:** `index.html`, `js/menu.js`, `css/componentes.css`, `css/base.css`
**Correções:**
- `index.html`: Estrutura alterada para dois irmãos dentro de `<main>`: `#secao-visao-geral` (dashboard) e `#secao-vazia` (hidden).
- `js/menu.js`: `mostrarSecao` agora alterna apenas o atributo `hidden` nos dois blocos; `renderizarEstadoVazio` limpa e reconstrói apenas `#secao-vazia`; removido todo `element.style.*` do estado vazio.
- `css/componentes.css`: Adicionadas classes `.estado-vazio`, `.estado-vazio__icone`, `.estado-vazio__titulo`, `.estado-vazio__texto`, `.estado-vazio__botao` com estilos completos.
- `css/base.css`: Adicionado `[hidden] { display: none !important; }`.
- Ao voltar para visão geral, `Painel.graficos.renderizar(periodo)` é chamado para o SVG pegar largura correta.
**Verificação:** Teste manual: Visão geral → Pedidos → Visão geral → KPIs, gráficos, tabela e seletor aparecem corretamente.

### R3 — Ordenação não alterna e não tem `aria-sort`
**Arquivos:** `js/tabela.js`, `index.html`, `css/layout.css`
**Correções:**
- `js/tabela.js`: `aplicarOrdenacao` usa `localeCompare(…, 'pt-BR')` para Cliente; ordenação numérica para Valor; ISO string para Data. `alternarOrdenacao` define `aria-sort` no `<th>` pai (`closest('th')`), não no botão.
- `index.html`: `aria-sort` movido dos `<button>` para os `<th>` ordenáveis (Cliente, Valor, Data); colunas não ordenáveis (Pedido, Descrição, Status) sem `aria-sort`; estado inicial: Data `descending`, demais `none`.
- `css/layout.css`: Seletor do ícone de ordenação alterado para `th[aria-sort="ascending"] .tabela__ordenar-icone`.
**Verificação:** Clique em "Valor" duas vezes alterna asc/desc; `aria-sort` correto no `<th>` ativo; indicador ▲/▼ só na coluna ativa.

### R4 — Foco não volta ao botão ☰ ao fechar com Esc/overlay
**Arquivos:** `js/menu.js`, `index.html`
**Correções:**
- `js/menu.js`: `fecharGaveta(origem)` recebe parâmetro `'overlay' | 'escape' | 'link' | 'resize'`. Para `'overlay'`, `'escape'`, `'resize'` → foca no `botaoMenuMobile`; para `'link'` → foca no `<h1 id="pagina-titulo">`.
- `index.html`: Adicionado `tabindex="-1"` ao `<h1 id="pagina-titulo">` para receber foco.
**Verificação:** Abrir gaveta (≤1024px), fechar com Esc → foco no ☰; fechar clicando overlay → foco no ☰; fechar clicando link → foco no h1 da página.

### R5 — Variação quebra entre a seta e o número em cartões estreitos
**Arquivos:** `js/indicadores.js`, `css/componentes.css`
**Correções:**
- `js/indicadores.js`: `criarCartaoIndicador` envolve seta + número em `<span class="cartao__variacao-valor">` (com `aria-label` completo).
- `css/componentes.css`: Adicionada `.cartao__variacao-valor { white-space: nowrap; }`.
**Verificação:** Em larguras estreitas, "▲ 8,4%" permanece na mesma linha; " vs. período anterior" quebra para linha abaixo naturalmente.

### R6 — Placeholder da busca cortado
**Arquivo:** `css/layout.css`
**Correções:**
- `.tabela__busca-input`: `width: 280px` (era 240px).
- `@media (max-width: 640px)`: `.tabela__ferramentas` com `flex-direction: column`; `.tabela__busca-input` e `.tabela__filtro` com `width: 100%`.
**Verificação:** Em >640px, placeholder "Buscar por cliente ou descrição" visível completo; em ≤640px, campo e select ocupam largura total.

### R7 — Texto do rodapé no estado vazio: "Mostrando 0–0 de 0"
**Arquivo:** `js/tabela.js`
**Correção:** `atualizarRodape` exibe "Mostrando 0 de 0" quando `total === 0` (conforme PLANO 6.8).
**Verificação:** Filtrar tabela para zero resultados → rodapé mostra "Mostrando 0 de 0".

### R8 — Organização dos arquivos CSS (seção 3)
**Arquivos:** `css/layout.css`, `css/componentes.css`
**Correções:**
- `css/layout.css`: Reescrito contendo apenas grade da aplicação (`.app`), menu lateral (`.menu*`), gaveta/overlay, cabeçalho (`.cabecalho*`), área principal (`.principal`), cabeçalho da página, grades de KPIs/gráficos (`.indicadores`, `.graficos`) e seus responsivos.
- `css/componentes.css`: Recebeu blocos movidos (sem alteração de regras): `.periodo*`, `.grafico*` (exceto `.grafico-linha*`), `.barras*`, `.tabela*`, `.badge*`, `.estado-vazio*` (já existia), e partes correspondentes das media queries (`max-width: 1024px`, `max-width: 640px`, `min-width: 641px and max-width: 1024px`).
**Verificação:** `layout.css` reduzido de 961 para ~280 linhas; `componentes.css` contém todos os componentes; ordem dos `<link>` no HTML inalterada.

### R9 — Regras da seção 4 do CSS
**Arquivos:** `css/tokens.css`, `css/componentes.css`, `css/base.css`, `js/indicadores.js`
**Correções:**
1. **`!important` em `.tabela__vazio`**: Removido (movido para `componentes.css` sem `!important`; `padding: 48px 24px`).
2. **`.cartao__icone svg` (seletor descendente proibido)**: SVGs em `indicadores.js` ganharam `class="cartao__icone-svg"`; CSS alterado para `.cartao__icone-svg`.
3. **`prefers-reduced-motion` repetido**: Mantido **único bloco em `base.css`** (com `animation-duration`, `animation-iteration-count`, `transition-duration`, `scroll-behavior`); removido de `tokens.css`, `componentes.css` e `layout.css`.
**Verificação:** Busca por `!important` nos CSS — apenas no bloco `prefers-reduced-motion` do `base.css`; busca por seletor descendente de elemento fora do `base.css` — nenhum; busca por `@media (prefers-reduced-motion` — apenas em `base.css`.

---

## Verificações gerais realizadas
1. **Busca por `.className =` em elementos SVG** (`grep "className" js/graficos.js` + análise de `createElementNS`) — apenas ocorrências em elementos HTML.
2. **Busca por `.style.` em `menu.js`** — apenas `periodoSeletor.style.display` (permitido, não é estado vazio).
3. **Busca por `!important`** — apenas no `prefers-reduced-motion` do `base.css`.
4. **Busca por seletores descendentes de elemento fora de `base.css`** — nenhum (ex.: `.cartao p`, `.tabela td`, `.cartao__icone svg` removido).
5. **Teste de navegação**: Visão geral → Pedidos → Visão geral → Clientes → Voltar → tudo funcional.
6. **Teste de ordenação**: Cliente (localeCompare pt-BR), Valor (numérico), Data (ISO) — alternância e `aria-sort` corretos.
7. **Teste de foco**: Gaveta aberta/fechada por ☰, Esc, overlay, link — foco retorna ao local correto.
8. **Responsividade**: Breakpoints 1024px/640px mantidos; toolbar da tabela em coluna no mobile.

---

## Pendências
- Nenhuma pendência técnica identificada. Todos os itens R1–R11 corrigidos conforme especificação da REVISAO.md.

---

### R10 — Módulos inicializados duas vezes (tabela.js, menu.js, tema.js)
**Arquivos:** `js/tabela.js`, `js/menu.js`, `js/tema.js`, `js/app.js`
**Correções:**
1. Removido bloco `if (document.readyState === 'loading') … inicializar()` do final de `tabela.js`, `menu.js` e `tema.js`. Esses arquivos agora apenas registram o módulo em `Painel.*`.
2. `app.js` passa a ser o **único** ponto de inicialização (já chamava `Painel.tema.inicializar()`, `Painel.menu.inicializar()`, `Painel.indicadores.renderizar()`, `Painel.graficos.renderizar()`, `Painel.tabela.iniciar()`).
3. Adicionada proteção contra inicialização dupla em cada módulo:
   - `tabela.js`: `var iniciado = false;` + `if (iniciado) return; iniciado = true;` no início de `inicializar()`.
   - `menu.js`: `var iniciado = false;` + `if (iniciado) return; iniciado = true;` no início de `inicializar()`.
   - `tema.js`: `var iniciado = false;` + `if (iniciado) return; iniciado = true;` no início de `inicializar()`.
**Verificação:**
- Busca por `DOMContentLoaded` → sobra apenas em `app.js:98`.
- Busca por `iniciado` → três módulos com guarda.
- Teste funcional: Clicar "Valor" → `ascending` (menor primeiro); clicar novamente → `descending`; clicar "Cliente" → `ascending` (A→Z) e "Valor" volta para `none` (critério A12).

### R11 — Estilo via `element.style` (seção 4 do PLANO)
**Arquivos:** `js/menu.js`, `js/tema.js`, `js/graficos.js`, `css/componentes.css`
**Correções:**
- `menu.js:136` — `periodoSeletor.style.display = 'flex'` → `periodoSeletor.hidden = false;`
- `menu.js:146` — `periodoSeletor.style.display = 'none'` → `periodoSeletor.hidden = true;`
- `tema.js:37-38` — `iconeLua.style.display` / `iconeSol.style.display` → `iconeLua.hidden = tema === 'escuro'; iconeSol.hidden = tema !== 'escuro';`
- `graficos.js:176` — `circulo.style.pointerEvents = 'none'` removido; adicionado `pointer-events: none;` em `.ponto-destaque` no `css/componentes.css:149`.
- Os `style.left/top` do tooltip e `style.width`/`animationDelay` das barras **mantidos** (valores dinâmicos, permitidos).
**Verificação:**
- Busca por `.style.display` em `js/` → zero ocorrências.
- Busca por `.hidden =` em `menu.js` e `tema.js` → 8 ocorrências confirmadas.
- Busca por `pointer-events` em `graficos.js` → zero; em `css/componentes.css` → `.ponto-destaque { pointer-events: none; }` presente.