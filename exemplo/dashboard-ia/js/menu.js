window.Painel = window.Painel || {};

(function() {
  'use strict';

  var CHAVE_MENU = 'menu-recolhido';
  var menu = document.getElementById('menu');
  var botaoRecolher = menu ? menu.querySelector('.menu__recolher') : null;
  var botaoMenuMobile = document.querySelector('.cabecalho__menu');
  var overlay = document.getElementById('menu-overlay');
  var links = menu ? menu.querySelectorAll('.menu__item') : [];
  var secaoVisaoGeral = document.getElementById('secao-visao-geral');
  var secaoVazia = document.getElementById('secao-vazia');
  var paginaTitulo = document.getElementById('pagina-titulo');
  var paginaSubtitulo = document.getElementById('pagina-subtitulo');
  var periodoSeletor = document.getElementById('periodo-seletor');
  var primeiroLink = null;
  var ultimoFoco = null;

  var iconeExpandir = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>';
  var iconeRecolher = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>';

  function obterEstadoRecolhido() {
    try {
      return localStorage.getItem(CHAVE_MENU) === '1';
    } catch (e) {
      return false;
    }
  }

  function salvarEstadoRecolhido(recolhido) {
    try {
      localStorage.setItem(CHAVE_MENU, recolhido ? '1' : '0');
    } catch (e) {}
  }

  function aplicarEstadoMenu(recolhido, animar) {
    if (!menu || !botaoRecolher) return;
    if (recolhido) {
      menu.classList.add('menu--recolhido');
      botaoRecolher.setAttribute('aria-expanded', 'false');
      botaoRecolher.setAttribute('aria-label', 'Expandir menu');
      botaoRecolher.innerHTML = iconeExpandir;
      links.forEach(function(link) {
        link.setAttribute('title', link.querySelector('.menu__texto')?.textContent?.trim() || '');
      });
    } else {
      menu.classList.remove('menu--recolhido');
      botaoRecolher.setAttribute('aria-expanded', 'true');
      botaoRecolher.setAttribute('aria-label', 'Recolher menu');
      botaoRecolher.innerHTML = iconeRecolher;
      links.forEach(function(link) {
        link.removeAttribute('title');
      });
    }
  }

  function alternarMenu() {
    var recolhido = !menu.classList.contains('menu--recolhido');
    aplicarEstadoMenu(recolhido, true);
    salvarEstadoRecolhido(recolhido);
  }

  function abrirGaveta() {
    if (!menu || !overlay || !botaoMenuMobile) return;
    ultimoFoco = document.activeElement;
    menu.classList.add('menu--aberto');
    overlay.classList.add('menu-overlay--visivel');
    overlay.setAttribute('aria-hidden', 'false');
    botaoMenuMobile.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-aberto');
    var primeiroLink = menu.querySelector('.menu__item');
    if (primeiroLink) {
      primeiroLink.focus();
    }
  }

  function fecharGaveta(origem) {
    if (!menu || !overlay || !botaoMenuMobile) return;
    menu.classList.remove('menu--aberto');
    overlay.classList.remove('menu-overlay--visivel');
    overlay.setAttribute('aria-hidden', 'true');
    botaoMenuMobile.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-aberto');
    // origem: 'overlay' | 'escape' | 'link' | 'resize'
    if (origem === 'link') {
      var h1 = document.getElementById('pagina-titulo');
      if (h1 && typeof h1.focus === 'function') {
        h1.focus();
      }
    } else {
      if (botaoMenuMobile && typeof botaoMenuMobile.focus === 'function') {
        botaoMenuMobile.focus();
      }
    }
  }

  function alternarGaveta() {
    if (menu.classList.contains('menu--aberto')) {
      fecharGaveta();
    } else {
      abrirGaveta();
    }
  }

  function obterSecaoAtiva() {
    var hash = window.location.hash.slice(1) || 'visao-geral';
    if (hash.startsWith('/')) hash = hash.slice(1);
    return hash;
  }

  function mostrarSecao(secao) {
    var secoes = Painel.dados.secoes;
    var info = secoes[secao] || secoes['visao-geral'];
    var isVisaoGeral = secao === 'visao-geral';

    if (paginaTitulo) paginaTitulo.textContent = info.titulo;
    if (paginaSubtitulo) paginaSubtitulo.textContent = 'Atualizado em 07/12/2026 às 14:32';
    document.title = info.titulo + ' · Painel IA';

    links.forEach(function(link) {
      var href = link.getAttribute('href');
      var linkSecao = href ? href.replace('#/', '').replace('#', '') : '';
      var isAtivo = linkSecao === secao;
      link.classList.toggle('menu__item--ativo', isAtivo);
      if (isAtivo) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    if (isVisaoGeral) {
      if (secaoVisaoGeral) secaoVisaoGeral.hidden = false;
      if (secaoVazia) secaoVazia.hidden = true;
      if (periodoSeletor) periodoSeletor.hidden = false;
      if (typeof Painel.indicadores?.renderizar === 'function') {
        Painel.indicadores.renderizar(Painel.app?.obterPeriodoAtual?.() || '30d');
      }
      if (typeof Painel.graficos?.renderizar === 'function') {
        Painel.graficos.renderizar(Painel.app?.obterPeriodoAtual?.() || '30d');
      }
    } else {
      if (secaoVisaoGeral) secaoVisaoGeral.hidden = true;
      if (secaoVazia) secaoVazia.hidden = false;
      if (periodoSeletor) periodoSeletor.hidden = true;
      renderizarEstadoVazio(info.titulo);
    }

    if (window.innerWidth <= 1024) {
      fecharGaveta();
    }
  }

  function renderizarEstadoVazio(tituloSecao) {
    if (!secaoVazia) return;
    secaoVazia.innerHTML = '';

    var container = document.createElement('div');
    container.className = 'estado-vazio';

    var icone = document.createElement('div');
    icone.className = 'estado-vazio__icone';
    icone.innerHTML = '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>';

    var titulo = document.createElement('h2');
    titulo.className = 'estado-vazio__titulo';
    titulo.textContent = tituloSecao + ' em construção';

    var texto = document.createElement('p');
    texto.className = 'estado-vazio__texto';
    texto.textContent = 'Esta seção ainda não foi implementada.';

    var botao = document.createElement('button');
    botao.className = 'estado-vazio__botao';
    botao.textContent = 'Voltar para Visão geral';
    botao.addEventListener('click', function() {
      window.location.hash = '#/visao-geral';
    });

    container.appendChild(icone);
    container.appendChild(titulo);
    container.appendChild(texto);
    container.appendChild(botao);
    secaoVazia.appendChild(container);
  }

  function tratarHashChange() {
    var secao = obterSecaoAtiva();
    mostrarSecao(secao);
  }

  var iniciado = false;

  function inicializar() {
    if (iniciado) return;
    iniciado = true;
    var recolhido = obterEstadoRecolhido();
    aplicarEstadoMenu(recolhido, false);

    if (botaoRecolher) {
      botaoRecolher.addEventListener('click', alternarMenu);
    }

    if (botaoMenuMobile) {
      botaoMenuMobile.addEventListener('click', alternarGaveta);
    }

    if (overlay) {
      overlay.addEventListener('click', function() { fecharGaveta('overlay'); });
    }

    links.forEach(function(link) {
      link.addEventListener('click', function() {
        if (window.innerWidth <= 1024) {
          fecharGaveta('link');
        }
      });
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && menu.classList.contains('menu--aberto')) {
        fecharGaveta('escape');
      }
    });

    window.addEventListener('hashchange', tratarHashChange);
    window.addEventListener('resize', function() {
      if (window.innerWidth > 1024 && menu.classList.contains('menu--aberto')) {
        fecharGaveta('resize');
      }
    });

    tratarHashChange();
  }

  Painel.menu = {
    inicializar: inicializar,
    abrirGaveta: abrirGaveta,
    fecharGaveta: fecharGaveta,
    mostrarSecao: mostrarSecao,
    obterSecaoAtiva: obterSecaoAtiva
  };
})();