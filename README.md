# /chefe: Claude chefe, Nemotron programador

Uma *skill* para o [Claude Code](https://claude.com/claude-code) que monta uma **equipe de duas IAs** para economizar seus tokens do Claude:

- **Claude (chefe):** entende o pedido, escreve a especificação, revisa o código, testa no navegador e aprova ou reprova.
- **NVIDIA Nemotron via [OpenCode](https://opencode.ai) (programador):** escreve e corrige o código.

Você conversa só com o Claude. Ele chama o Nemotron sozinho, revisa o que voltou e manda corrigir até ficar bom.

**Site com o passo a passo da instalação:** https://santhiagoepic.github.io/chefe-ia/

## Por que usar

A parte cara de um projeto é escrever centenas de linhas de código. Com o /chefe, quem escreve é o Nemotron, e o Claude gasta tokens só com plano, revisão e testes.

**Medição real (1 projeto, o painel em [`exemplo/dashboard-ia`](exemplo/dashboard-ia)):**

| | Uso da janela de 5h do Claude |
|---|---|
| Com o /chefe (3 rodadas de correção) | +9 pontos percentuais |
| Estimativa fazendo tudo só com o Claude | +12 a 15 pontos |

Isso dá uma economia **estimada** de 30–40%. É uma medição só, não um benchmark. Na mesma sessão a conversa já estava longa, o que encareceu o resultado. Começar o /chefe numa sessão nova deve economizar mais.

**Quando compensa:** projetos médios e grandes, de umas 300 linhas para cima.
**Quando não compensa:** ajustes pequenos. Aí o plano e a revisão custam mais do que fazer direto.

## Como funciona

```
Você ──pedido──▶ Claude (chefe)
                   │ 1. escreve PLANO.md (escopo, arquivos, design, critérios A1, A2…)
                   │ 2. roda o Nemotron  ──▶  escreve o código + RELATORIO.md
                   │ 3. revisa: verificador automático + teste no navegador + git diff
                   │ 4. REVISAO.md (R1, R2… ou APROVADO) ──▶ Nemotron corrige
                   ▼ (até 3 rodadas; depois pergunta a você)
              projeto aprovado, com histórico no Git
```

O que vem na skill:

- **`SKILL.md`**: o roteiro do chefe, com o ciclo de trabalho e uma lista de **erros recorrentes do Nemotron** que já é prevenida no plano. Exemplos: SVG com `className`, inicialização duplicada, estilo via JS, navegador aberto à toa.
- **`scripts/chefe-rodada.ps1`**: roda uma rodada inteira num comando e devolve um resumo curto, para o Claude não precisar ler o log. A rodada:
  - faz o commit do plano;
  - chama o Nemotron com regras de segurança (não apagar, não instalar, não abrir navegador nem servidor);
  - encerra servidores que ele tenha deixado abertos;
  - faz o commit da rodada.
- **`scripts/verificar-regras.ps1`**: checagem estática de HTML/CSS/JS. Procura cores fora dos tokens, `!important`, seletor por ID, CDN, erro de sintaxe JS, `DOMContentLoaded` duplicado e outros. O próprio Nemotron roda antes de entregar.
- **`kit/`**: base visual pronta (`tokens.css` com tema claro e escuro, `base.css`), para o plano não precisar redescrever o design.

## Requisitos

- **Windows** com PowerShell 5.1 ou mais novo. Os scripts usam comandos do Windows; macOS e Linux não foram testados.
- **Claude Code.** O app desktop é o recomendado, porque o chefe testa a página no navegador embutido.
- **Git** e **Node.js**.
- **OpenCode** com o provedor **NVIDIA** configurado (o passo a passo completo está [no site](https://santhiagoepic.github.io/chefe-ia/#instalar)):
  1. Instale o OpenCode com `npm install -g @opencode/cli`, ou baixe o [OpenCode Desktop](https://opencode.ai/download).
  2. Gere uma chave de API (`nvapi-…`) em [build.nvidia.com](https://build.nvidia.com).
  3. Rode `opencode auth login`, escolha **Nvidia** e cole a chave. Confira com `opencode auth list`.
  4. Veja se o modelo padrão `nvidia/nvidia/nemotron-3-ultra-550b-a55b` aparece em `opencode models`.

O script procura o OpenCode nesta ordem:

1. a variável de ambiente `CHEFE_OPENCODE`;
2. o comando `opencode` (ou `opencode-v2`) no PATH;
3. a instalação padrão do OpenCode Desktop.

## Instalação

```powershell
git clone https://github.com/santhiagoepic/chefe-ia.git
cd chefe-ia
powershell -NoProfile -ExecutionPolicy Bypass -File .\instalar.ps1
```

O instalador só copia `skill/chefe` para `%USERPROFILE%\.claude\skills\chefe`. Se já existir uma pasta com esse nome, ele para sem mexer em nada.

## Uso

Numa **sessão nova** do Claude Code, digite:

```
/chefe crie um site de receitas com busca, favoritos e modo escuro na pasta Documentos\receitas
```

O Claude prepara a pasta, escreve o plano, chama o Nemotron, revisa e te entrega o resultado com um resumo das rodadas. Só use o /chefe nos projetos em que quiser esse modo; nos outros, o Claude trabalha normalmente.

## Exemplo incluído

**Veja funcionando:** https://santhiagoepic.github.io/chefe-ia/exemplo/dashboard-ia/

[`exemplo/dashboard-ia`](exemplo/dashboard-ia) é um painel administrativo feito inteiro pelo Nemotron e aprovado na 3ª rodada. Ele tem:

- menu lateral recolhível;
- gráficos em SVG;
- tabela com busca, filtro, ordenação e paginação;
- tema claro e escuro;
- layout responsivo.

Na pasta estão o `PLANO.md` original, as revisões (`historico/` e `REVISAO.md`) e os relatórios do Nemotron, para você ver como o ciclo funciona na prática. Para abrir, basta abrir o `index.html` no navegador.

| Tema escuro | Celular |
|---|---|
| ![Tema escuro](docs/tema-escuro.jpg) | ![Celular](docs/celular.jpg) |

## Limitações

- O verificador e o kit foram feitos para front-end em HTML/CSS/JS puro. Outras stacks funcionam pelo ciclo plano → código → revisão, mas sem a checagem automática.
- O Nemotron é mais fraco que o Claude. A qualidade depende de um plano bem especificado, e o SKILL.md ensina o Claude a escrever esse plano.
- A NVIDIA pode limitar requisições (HTTP 429). O resumo da rodada mostra quantas vezes isso aconteceu.

## Segurança

O Nemotron recebe sempre as mesmas regras: trabalhar só na pasta do projeto, não apagar arquivos que não criou, não instalar nada, não abrir navegador nem servidor. Tudo fica registrado em commits Git locais, um por rodada, então dá para desfazer qualquer passo. Mesmo assim, rode em pastas de projeto, não em pastas com arquivos importantes soltos.

## Licença

[MIT](LICENSE)
