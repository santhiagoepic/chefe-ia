window.Painel = window.Painel || {};

(function() {
  'use strict';

  var CHAVE_TEMA = 'tema';
  var html = document.documentElement;
  var botaoTema = document.getElementById('botao-tema');
  var iconeLua = botaoTema ? botaoTema.querySelector('.icone-lua') : null;
  var iconeSol = botaoTema ? botaoTema.querySelector('.icone-sol') : null;

  function obterTemaSalvo() {
    try {
      return localStorage.getItem(CHAVE_TEMA);
    } catch (e) {
      return null;
    }
  }

  function salvarTema(tema) {
    try {
      localStorage.setItem(CHAVE_TEMA, tema);
    } catch (e) {}
  }

  function obterTemaSistema() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
  }

  function aplicarTema(tema) {
    html.setAttribute('data-theme', tema);
    if (botaoTema) {
      botaoTema.setAttribute('aria-pressed', tema === 'escuro');
      botaoTema.setAttribute('aria-label', tema === 'escuro' ? 'Ativar modo claro' : 'Ativar modo escuro');
    }
    if (iconeLua && iconeSol) {
      iconeLua.hidden = tema === 'escuro';
      iconeSol.hidden = tema !== 'escuro';
    }
  }

  function alternarTema() {
    var temaAtual = html.getAttribute('data-theme');
    var novoTema = temaAtual === 'escuro' ? 'claro' : 'escuro';
    aplicarTema(novoTema);
    salvarTema(novoTema);
  }

  var iniciado = false;

  function inicializar() {
    if (iniciado) return;
    iniciado = true;
    var temaSalvo = obterTemaSalvo();
    var temaInicial = temaSalvo || obterTemaSistema();
    aplicarTema(temaInicial);

    if (botaoTema) {
      botaoTema.addEventListener('click', alternarTema);
    }

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function(e) {
      if (!obterTemaSalvo()) {
        aplicarTema(e.matches ? 'escuro' : 'claro');
      }
    });
  }

  Painel.tema = {
    inicializar: inicializar,
    aplicarTema: aplicarTema,
    alternarTema: alternarTema
  };
})();