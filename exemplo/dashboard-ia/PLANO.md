# PLANO — Dashboard administrativo "Painel IA"

> Arquivo do arquiteto (Claude). **O programador não deve alterar este arquivo.**

## 1. Objetivo e escopo
Dashboard administrativo profissional, totalmente funcional com dados locais de exemplo:
menu lateral, cabeçalho, cartões de indicadores, 2 gráficos, tabela de atividades recentes, responsivo, modo claro/escuro.

**Fora do escopo:** backend, login, bibliotecas/frameworks, CDN, fontes da web, imagens externas, build, qualquer requisição de rede.

## 2. Stack e regras técnicas
- HTML5 + CSS + JavaScript puro. Deve funcionar abrindo `index.html` por `file://` **e** por servidor.
- **Não usar ES modules** (`type="module"`/`import`) — não funcionam em `file://`. Usar scripts clássicos com `defer`, na ordem da seção 3, compartilhando um único objeto global `window.Painel`.
- Cada arquivo JS começa com `window.Painel = window.Painel || {};` e registra seu módulo (ex.: `Painel.tabela = { iniciar, ... }`).
- `'use strict'` dentro de IIFE em cada arquivo.
- Ícones: SVG inline no HTML, 20×20, `fill="none" stroke="currentColor" stroke-width="2"`, `aria-hidden="true"`.

## 3. Estrutura de arquivos (exata — não criar outros, exceto RELATORIO.md)
```
index.html             estrutura + script anti-flash inline no <head>
css/tokens.css         variáveis de cor/tamanho, tema claro e escuro
css/base.css           reset, tipografia, foco, utilitários (.visualmente-oculto)
css/layout.css         grade da aplicação, menu lateral, cabeçalho, área principal, responsivo
css/componentes.css    cartões, botões, seletor de período, gráficos, tabela, badges, estados vazios
js/dados.js            Painel.dados (todos os dados de exemplo da seção 7)
js/formatos.js         Painel.formatos (moeda, moedaCompacta, numero, percentual, dataHora)
js/tema.js             Painel.tema (botão de tema)
js/menu.js             Painel.menu (recolher, gaveta móvel, navegação por hash)
js/indicadores.js      Painel.indicadores.renderizar(periodo)
js/graficos.js         Painel.graficos.renderizar(periodo) — linha + barras
js/tabela.js           Painel.tabela.iniciar()
js/app.js              inicialização, estado do período, tratamento de erros
RELATORIO.md           relatório do programador
```
Ordem dos `<script defer>` no fim do `<body>`: dados, formatos, tema, menu, indicadores, graficos, tabela, app.

## 4. Regras de CSS (obrigatórias)
- Estilizar **somente por classe** (nomenclatura BEM: `.bloco`, `.bloco__elemento`, `.bloco--modificador`). Sem seletores por ID no CSS.
- **Proibido** seletor descendente de elemento (ex.: `.cartao p`, `.tabela td`) fora do `base.css`. Cada elemento estilizado recebe sua própria classe.
- **Proibido** `!important` (exceto dentro de `prefers-reduced-motion`).
- Em `base.css`: `*, *::before, *::after { box-sizing: border-box; }` e `button, input, select, textarea { font: inherit; color: inherit; }`.
- Nenhuma cor fixa fora de `tokens.css`; usar só `var(--…)`.
- Foco: todo elemento interativo com `:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }`.
- `font-variant-numeric: tabular-nums` em valores numéricos (KPIs, tabela, eixos).
- Transições de cor 150ms; desligadas com `prefers-reduced-motion: reduce`.

## 5. Design

### 5.1 Cores (`tokens.css`: `:root` = claro, `[data-theme="escuro"]` = escuro, no `<html>`)
| Variável | Claro | Escuro |
|---|---|---|
| `--bg` | `#f5f7fb` | `#0f1420` |
| `--surface` | `#ffffff` | `#1a2131` |
| `--surface-2` | `#eef2f8` | `#222a3d` |
| `--text` | `#1a2233` | `#e8ecf4` |
| `--text-muted` | `#5b6578` | `#a3adc2` |
| `--border` | `#dde3ee` | `#2c3548` |
| `--primary` | `#2f5bea` | `#7c9cff` |
| `--primary-text` | `#ffffff` | `#0f1420` |
| `--primary-soft` | `#e8eefd` | `#26325a` |
| `--success` | `#1a7f4b` | `#4ade80` |
| `--success-bg` | `#e6f4ec` | `#173326` |
| `--warning` | `#a15c00` | `#fbbf24` |
| `--warning-bg` | `#fdf3e1` | `#3a2e12` |
| `--danger` | `#c62828` | `#f87171` |
| `--danger-bg` | `#fdecec` | `#3d1d22` |
| `--chart-area` | `rgba(47,91,234,.12)` | `rgba(124,156,255,.18)` |
| `--overlay` | `rgba(15,20,32,.5)` | `rgba(0,0,0,.6)` |
| `--shadow` | `0 1px 3px rgba(26,34,51,.06), 0 4px 12px rgba(26,34,51,.06)` | `0 1px 3px rgba(0,0,0,.4)` |

`color-scheme: light` / `dark` em cada bloco.

### 5.2 Tipografia
Fonte `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`; base 16px; `line-height: 1.5`.
| Uso | Tamanho | Peso | Cor |
|---|---|---|---|
| Título da página (h1) | 1.5rem | 700 | `--text` |
| Título de cartão/seção (h2) | 1rem | 600 | `--text` |
| Rótulo do KPI | 0.875rem | 500 | `--text-muted` |
| Valor do KPI | 1.75rem | 700 | `--text` |
| Texto de tabela, menu, botões | 0.875rem | 400 (menu ativo 600) | — |
| Textos auxiliares/eixos | 0.75rem | 400 | `--text-muted` |

### 5.3 Espaços, raios, sombras
- Escala: 4, 8, 12, 16, 24, 32px.
- Cartões: fundo `--surface`, borda 1px `--border`, raio 12px, sombra `--shadow`, padding 24px (16px ≤ 640px).
- Botões: raio 8px, altura mínima 40px (alvo de toque ≥ 40×40).
- Badges: raio 999px, padding 2px 10px, 0.75rem, peso 600.

### 5.4 Layout e breakpoints
- **> 1024px (desktop):** menu lateral fixo à esquerda, largura 248px; recolhível para 72px (só ícones). Área principal com padding 32px. KPIs em 4 colunas. Gráficos lado a lado: linha 2fr, barras 1fr. Tabela largura total.
- **641–1024px (tablet):** menu lateral vira **gaveta** fora da tela (`transform: translateX(-100%)`), aberta pelo botão ☰ do cabeçalho, com fundo `--overlay`. Padding 24px. KPIs em 2 colunas. Gráficos empilhados.
- **≤ 640px (celular):** como tablet, mas padding 16px, KPIs em 1 coluna, gap 16px. Seletor de período quebra para a linha de baixo do título, largura total.
- Gap entre blocos: 24px (16px ≤ 640px).
- A **página** nunca rola na horizontal em 375px. A tabela fica dentro de um contêiner com `overflow-x: auto` (tabela com `min-width: 640px`).
- Cabeçalho: altura 64px, fundo `--surface`, borda inferior, `position: sticky; top: 0`.

## 6. Componentes e comportamento

### 6.1 Menu lateral (`<aside class="menu" id="menu">`)
- Topo: marca (quadrado 32px `--primary` com "IA" em `--primary-text`) + texto "Painel IA".
- Botão recolher (só desktop): `<button class="menu__recolher" aria-expanded="true" aria-controls="menu" aria-label="Recolher menu">`. Ao recolher: largura 72px, textos dos links ocultos visualmente (classe `.visualmente-oculto`, não `display:none`), cada link com `title` = nome. `aria-expanded` e `aria-label` ("Expandir menu"/"Recolher menu") atualizados. Estado salvo em `localStorage` chave **`menu-recolhido`** (`"1"`/`"0"`).
- `<nav aria-label="Principal">` com links (ícone + texto), `href` em hash:
  `#/visao-geral` Visão geral · `#/pedidos` Pedidos · `#/clientes` Clientes · `#/produtos` Produtos · `#/relatorios` Relatórios · `#/configuracoes` Configurações
- Link ativo: fundo `--primary-soft`, texto `--primary`, peso 600, `aria-current="page"` (somente no ativo). Hover: fundo `--surface-2`.
- **Navegação:** `hashchange` mostra a seção correspondente. Hash vazio ou desconhecido → `#/visao-geral`. Visão geral = dashboard. As outras 5 mostram um **estado vazio**: ícone, título "<Nome> em construção", texto "Esta seção ainda não foi implementada.", botão-link "Voltar para Visão geral". O `h1` e o `document.title` ("<Nome> · Painel IA") mudam conforme a seção.
- **Gaveta (≤ 1024px):** botão `☰` no cabeçalho `<button class="cabecalho__menu" aria-expanded="false" aria-controls="menu" aria-label="Abrir menu">`. Abrir: gaveta desliza, overlay aparece, foco vai para o primeiro link, `body` sem rolagem. Fechar com: Esc, clique no overlay, clique em um link. Ao fechar, foco volta para o botão ☰. Ao passar para > 1024px com a gaveta aberta, fechar e limpar estados.

### 6.2 Cabeçalho (`<header class="cabecalho">`)
Esquerda: botão ☰ (só ≤ 1024px). Direita: botão de tema + chip do usuário (círculo 32px `--primary-soft` com iniciais "AS" em `--primary` + nome "Ana Souza" e cargo "Administradora" em 0.75rem muted; nome/cargo ocultos ≤ 640px).
Inclua um link "Pular para o conteúdo" (`.pular-link`, visível só com foco) antes do menu, apontando para `<main id="conteudo">`.

### 6.3 Tema
- `data-theme` no `<html>`: `"claro"`/`"escuro"`. `localStorage` chave **`tema`**. Sem valor salvo: seguir `prefers-color-scheme`.
- Script anti-flash inline no `<head>` antes dos CSS (try/catch no localStorage).
- Botão: `<button class="botao-icone" id="botao-tema" aria-pressed="false" aria-label="Ativar modo escuro">` com ícone de lua (claro) / sol (escuro). `aria-pressed` e `aria-label` ("Ativar modo escuro"/"Ativar modo claro") sincronizados.
- Gráficos usam variáveis CSS → mudam de cor sem redesenhar.

### 6.4 Cabeçalho da página
`h1` (título da seção) + texto auxiliar "Atualizado em 07/12/2026 às 14:32".
Só na Visão geral, à direita: **seletor de período** — `<div class="periodo" role="group" aria-label="Período">` com 3 botões `7 dias`, `30 dias`, `12 meses` (`data-periodo="7d|30d|12m"`, `aria-pressed`). Ativo: fundo `--surface`, sombra, texto `--text`; inativos: texto `--text-muted`; contêiner fundo `--surface-2`, raio 8px, padding 4px. Padrão **30d**, salvo em `localStorage` chave **`periodo`**. Trocar o período atualiza KPIs e os dois gráficos.

### 6.5 Cartões de indicadores (4)
Cada um: rótulo, valor, e variação "▲ 8,4%" (verde `--success`) ou "▼ 3,2%" (vermelho `--danger`) seguido de " vs. período anterior" em muted. A seta é texto real + `aria-label` completo na variação (ex.: "Aumento de 8,4% em relação ao período anterior") — não depender só de cor.
1. **Receita** = soma da série do gráfico de linha do período, em moeda.
2. **Pedidos** = valor dado.
3. **Novos clientes** = valor dado.
4. **Ticket médio** = Receita ÷ Pedidos, em moeda com centavos.
Ícone no canto superior direito de cada cartão (36px, fundo `--primary-soft`, ícone `--primary`).

### 6.6 Gráfico de linha — "Receita" (SVG gerado por JS)
- Cartão com h2 "Receita" + subtítulo com o período ("Últimos 30 dias" / "Últimos 7 dias" / "Últimos 12 meses").
- SVG responsivo: largura 100% do cartão, altura 280px (220px ≤ 640px). Redesenhar ao trocar período e ao redimensionar (`ResizeObserver`, com debounce de 100ms).
- Eixo Y: 5 linhas de grade horizontais (0 até um teto "redondo" ≥ máximo), traço `--border`, rótulos à esquerda em moeda compacta ("R$ 20 mil"). Eixo X: rótulos da série; se houver mais de 8 pontos, mostrar no máximo 7 rótulos espaçados igualmente (sempre incluir o primeiro e o último).
- Linha `--primary` 2px com área preenchida `--chart-area` abaixo.
- **Interação:** passar o mouse mostra linha guia vertical, ponto destacado (círculo 5px) e tooltip (cartão pequeno `--surface`, borda, sombra) com rótulo e valor em moeda, no ponto mais próximo. O tooltip nunca sai do cartão. Teclado: o SVG tem `tabindex="0"`; setas ←/→ movem o ponto destacado; Esc/blur esconde.
- Acessibilidade: `role="img"` e `aria-label` "Receita, <período>: mínimo <valor>, máximo <valor>, total <valor>".

### 6.7 Gráfico de barras — "Vendas por categoria" (HTML/CSS)
- Lista de 5 linhas, ordenadas da maior para a menor: nome à esquerda, valor em moeda à direita, abaixo uma barra (altura 8px, raio 999px, trilho `--surface-2`, preenchimento `--primary`) com largura proporcional à maior (maior = 100%). Também mostrar a participação "(33%)" em muted ao lado do valor.
- Valor de cada categoria = `Math.round(receitaDoPeriodo * participacao / 100)`.
- Animação da largura 300ms ao trocar o período (desligada com reduced-motion).

### 6.8 Tabela "Atividades recentes"
- Cartão com h2 + barra de ferramentas: campo de busca (`<input type="search">` com `<label>` visualmente oculto "Buscar atividades", placeholder "Buscar por cliente ou descrição"), select de status ("Todos os status", "Concluído", "Pendente", "Cancelado") com label oculto.
- Colunas: Pedido, Cliente, Descrição, Valor (alinhado à direita), Status (badge), Data.
- Badges: Concluído = `--success` sobre `--success-bg`; Pendente = `--warning`/`--warning-bg`; Cancelado = `--danger`/`--danger-bg`.
- **Busca**: filtra por cliente ou descrição, sem diferenciar maiúsculas nem acentos, ao digitar (debounce 150ms).
- **Ordenação**: cabeçalhos Cliente, Valor e Data são `<button>` dentro do `<th>`; clicar alterna asc/desc; `aria-sort` ("ascending"/"descending"/"none") no `<th>`; indicador ▲/▼ visível. Padrão: Data desc.
- **Paginação**: 5 por página. Rodapé: "Mostrando 1–5 de 12" à esquerda; botões "Anterior"/"Próxima" à direita (desabilitados nos limites) e indicador "Página 1 de 3". Busca/filtro/ordenação voltam para a página 1.
- **Estado vazio**: se nenhum resultado, uma linha ocupando todas as colunas: "Nenhuma atividade encontrada." + botão "Limpar filtros" (limpa busca e status). Rodapé mostra "Mostrando 0 de 0" e botões desabilitados.
- Linhas com hover `--surface-2`. Cabeçalho da tabela com fundo `--surface-2`, texto 0.75rem maiúsculo muted, peso 600.

### 6.9 Tratamento de erros (`app.js`)
Cada inicialização (tema, menu, indicadores, gráficos, tabela) roda em `try/catch` separado. Em erro: `console.error` com o nome do módulo e, no bloco afetado, a mensagem "Não foi possível carregar este bloco." (classe `.erro-bloco`, cor `--danger`). Um módulo com erro não impede os outros. Todo acesso a `localStorage` em try/catch.

### 6.10 Formatos (`formatos.js`, `Intl` pt-BR)
`moeda(1234.5)` → "R$ 1.234,50"; `moedaCompacta(18000)` → "R$ 18 mil" (`notation: 'compact'`); `numero(5128)` → "5.128"; `percentual(8.4)` → "8,4%"; `dataHora("2026-12-07T14:32")` → "07/12/2026 14:32".

## 7. Dados de exemplo (`dados.js`, exatamente estes)

### 7.1 Séries de receita (R$)
- **7d** rótulos `01/12`…`07/12`; valores `[18420, 21350, 19870, 24110, 22980, 26540, 25310]`.
- **30d** rótulos `08/11`…`07/12` (30 dias seguidos, formato dd/mm); valores gerados por `Math.round(17000 + 6000 * Math.sin(i / 3) + i * 180)` para `i = 0…29`.
- **12m** rótulos `jan`…`dez`; valores `[412000, 398500, 451200, 437800, 469300, 488100, 472600, 503900, 521400, 515700, 548200, 571300]`.

### 7.2 Indicadores por período (variação em %)
| Período | Pedidos | Novos clientes | Var. receita | Var. pedidos | Var. clientes | Var. ticket |
|---|---|---|---|---|---|---|
| 7d | 1243 | 186 | +8.4 | +5.1 | −3.2 | +3.1 |
| 30d | 5128 | 842 | +6.2 | +7.9 | +4.6 | −1.5 |
| 12m | 61870 | 9715 | +15.3 | +12.4 | +9.8 | +2.6 |

### 7.3 Participação por categoria (%)
| Categoria | 7d | 30d | 12m |
|---|---|---|---|
| Eletrônicos | 33 | 31 | 30 |
| Casa | 24 | 26 | 25 |
| Moda | 20 | 19 | 21 |
| Esportes | 14 | 15 | 14 |
| Livros | 9 | 9 | 10 |

### 7.4 Atividades (12)
| Pedido | Cliente | Descrição | Valor | Status | Data |
|---|---|---|---|---|---|
| #1048 | Mariana Lopes | Pedido realizado | 489.90 | Concluído | 2026-12-07T14:32 |
| #1047 | Carlos Mendes | Assinatura renovada | 129.00 | Concluído | 2026-12-07T13:05 |
| #1046 | Fernanda Dias | Pedido realizado | 1249.00 | Pendente | 2026-12-07T11:47 |
| #1045 | João Pereira | Reembolso solicitado | 310.50 | Cancelado | 2026-12-06T18:20 |
| #1044 | Beatriz Rocha | Pedido realizado | 76.40 | Concluído | 2026-12-06T16:02 |
| #1043 | Rafael Costa | Pedido realizado | 2380.00 | Pendente | 2026-12-06T10:15 |
| #1042 | Ana Souza | Assinatura nova | 59.90 | Concluído | 2026-12-05T21:44 |
| #1041 | Lucas Martins | Pedido realizado | 945.00 | Cancelado | 2026-12-05T15:30 |
| #1040 | Juliana Alves | Pedido realizado | 198.70 | Concluído | 2026-12-05T09:12 |
| #1039 | Pedro Henrique | Troca solicitada | 154.00 | Pendente | 2026-12-04T19:55 |
| #1038 | Camila Ribeiro | Pedido realizado | 612.30 | Concluído | 2026-12-04T12:08 |
| #1037 | Gustavo Lima | Assinatura cancelada | 129.00 | Cancelado | 2026-12-03T17:40 |

## 8. Critérios de aceite
- **A1** Abre por `file://` e por servidor, sem erros no console e sem requisições externas. Sem `type="module"`.
- **A2** Estrutura de arquivos e ordem dos scripts exatamente como na seção 3.
- **A3** Regras de CSS da seção 4 cumpridas (só classes, sem seletor descendente de elemento fora de base.css, sem `!important`, sem cor fixa fora de tokens.css, `font: inherit` em controles).
- **A4** Tema: alterna, persiste, segue o sistema sem valor salvo, sem flash; `aria-pressed`/`aria-label` corretos; gráficos mudam de cor.
- **A5** Menu desktop recolhe/expande (248↔72px), persiste, `aria-expanded` correto, `title` nos links recolhidos.
- **A6** Gaveta ≤ 1024px: abre/fecha por ☰, Esc, overlay e link; foco entra e volta; sem rolagem do body com ela aberta.
- **A7** Navegação por hash: link ativo com `aria-current`, h1 e `document.title` corretos, estado vazio nas 5 seções e botão de volta funcionando; hash inválido → visão geral.
- **A8** Período: 3 opções, padrão 30d, persiste, atualiza os 4 KPIs, a linha e as barras; `aria-pressed` correto.
- **A9** KPIs corretos para cada período (Receita = soma da série; Ticket = Receita ÷ Pedidos), variação com seta, cor e `aria-label`.
- **A10** Gráfico de linha: grade de 5 linhas com rótulos compactos, no máx. 8 rótulos no eixo X sem sobreposição, área + linha, tooltip por mouse e por teclado (←/→), tooltip dentro do cartão, redesenha ao redimensionar.
- **A11** Barras: ordem decrescente, larguras proporcionais, valor + %, animação.
- **A12** Tabela: busca sem acento/maiúsculas, filtro de status, ordenação com `aria-sort`, paginação 5/página com textos corretos, estado vazio com "Limpar filtros".
- **A13** Responsivo: em 1280, 1024, 768 e 375px o layout segue a seção 5.4; sem rolagem horizontal da página; textos e controles sem sobreposição; alvos de toque ≥ 40px.
- **A14** Contraste mínimo 4.5:1 para texto nos dois temas (usar as cores dadas).
- **A15** Tratamento de erros conforme 6.9.
- **A16** Formatos pt-BR conforme 6.10.
- **A17** `RELATORIO.md` preenchido (arquivos, o que foi feito por critério A1–A17, verificações feitas, pendências).
