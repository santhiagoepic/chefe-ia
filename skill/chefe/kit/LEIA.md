# Kit de design do /chefe

Base visual aprovada no projeto "Painel IA" (dashboard-ia, 2026-12-07). Copie para `css/` do projeto novo e referencie no PLANO.md em vez de reescrever tudo.

## Arquivos
- `tokens.css` — cores dos temas claro (`:root`) e escuro (`[data-theme="escuro"]` no `<html>`), com `color-scheme`.
  Variáveis: `--bg --surface --surface-2 --text --text-muted --border --primary --primary-text --primary-soft --success(-bg) --warning(-bg) --danger(-bg) --chart-area --overlay --shadow`. Contraste de texto ≥ 4.5:1 nos dois temas.
- `base.css` — reset (`box-sizing`, `font: inherit` em controles), tipografia system-ui 16px/1.5, `:focus-visible`, `[hidden]`, `.visualmente-oculto`, `.pular-link`, `.erro-bloco` e o **único** bloco `prefers-reduced-motion`.

## Convenções que o PLANO.md deve citar (em vez de repetir)
- Estilizar só por classe, BEM (`.bloco__elemento--modificador`); sem ID no CSS; sem seletor descendente de elemento fora de base.css; sem `!important` fora de base.css; cores só via `var(--…)`.
- Espaços 4/8/12/16/24/32px · raio: cartões 12px, botões 8px, badges 999px · botões com altura ≥ 40px.
- Breakpoints: > 1024 desktop · 641–1024 tablet · ≤ 640 celular.
- Tema: `data-theme` no `<html>`, `localStorage` chave `tema`, script anti-flash inline no `<head>` antes do CSS.
- JS: scripts clássicos com `defer` e objeto global `window.Painel` (ou nome do projeto); só `app.js` inicializa; `setAttribute('class')` em SVG; mostrar/ocultar com `hidden`.

## Frase pronta para o PLANO.md
> `css/tokens.css` e `css/base.css` já estão na pasta (kit da equipe): **não altere**. Estilize só por classe (BEM), sem ID no CSS, sem `!important`, sem seletor descendente de elemento, cores só via `var(--…)`. Estilos novos vão em `css/layout.css` (estrutura da página) e `css/componentes.css` (componentes).

(O chefe copia os dois arquivos para `css/` do projeto na preparação.)
