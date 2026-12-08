window.Painel = window.Painel || {};

(function() {
  'use strict';

  var CHAVE_PERIODO = 'periodo';
  var botoesPeriodo = document.querySelectorAll('.periodo__botao');
  var periodoAtual = '30d';

  function obterPeriodoSalvo() {
    try {
      return localStorage.getItem(CHAVE_PERIODO);
    } catch (e) {
      return null;
    }
  }

  function salvarPeriodo(periodo) {
    try {
      localStorage.setItem(CHAVE_PERIODO, periodo);
    } catch (e) {}
  }

  function aplicarPeriodo(periodo) {
    periodoAtual = periodo;
    botoesPeriodo.forEach(function(btn) {
      var isAtivo = btn.getAttribute('data-periodo') === periodo;
      btn.classList.toggle('periodo__botao--ativo', isAtivo);
      btn.setAttribute('aria-pressed', isAtivo);
    });
    salvarPeriodo(periodo);

    if (typeof Painel.indicadores?.renderizar === 'function') {
      try {
        Painel.indicadores.renderizar(periodo);
      } catch (e) {
        console.error('Erro ao atualizar indicadores:', e);
      }
    }
    if (typeof Painel.graficos?.renderizar === 'function') {
      try {
        Painel.graficos.renderizar(periodo);
      } catch (e) {
        console.error('Erro ao atualizar gráficos:', e);
      }
    }
  }

  function inicializarPeriodo() {
    var salvo = obterPeriodoSalvo();
    var periodoInicial = salvo || '30d';
    aplicarPeriodo(periodoInicial);

    botoesPeriodo.forEach(function(btn) {
      btn.addEventListener('click', function() {
        var periodo = btn.getAttribute('data-periodo');
        if (periodo) aplicarPeriodo(periodo);
      });
    });
  }

  function inicializarModulos() {
    var modulos = [
      { nome: 'tema', fn: Painel.tema?.inicializar },
      { nome: 'menu', fn: Painel.menu?.inicializar },
      { nome: 'indicadores', fn: function() { Painel.indicadores?.renderizar(periodoAtual); } },
      { nome: 'graficos', fn: function() { Painel.graficos?.renderizar(periodoAtual); } },
      { nome: 'tabela', fn: Painel.tabela?.iniciar }
    ];

    modulos.forEach(function(modulo) {
      try {
        if (typeof modulo.fn === 'function') {
          modulo.fn();
        }
      } catch (e) {
        console.error('Erro ao inicializar módulo ' + modulo.nome + ':', e);
      }
    });
  }

  function obterPeriodoAtual() {
    return periodoAtual;
  }

  function inicializar() {
    inicializarPeriodo();
    inicializarModulos();
  }

  Painel.app = {
    inicializar: inicializar,
    obterPeriodoAtual: obterPeriodoAtual,
    aplicarPeriodo: aplicarPeriodo
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializar);
  } else {
    inicializar();
  }
})();