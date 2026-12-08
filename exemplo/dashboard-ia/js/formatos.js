window.Painel = window.Painel || {};

(function() {
  'use strict';

  var locale = 'pt-BR';

  var formatadores = {
    moeda: new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }),
    moedaCompacta: new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'BRL',
      notation: 'compact',
      compactDisplay: 'short',
      minimumFractionDigits: 0,
      maximumFractionDigits: 1
    }),
    numero: new Intl.NumberFormat(locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }),
    percentual: new Intl.NumberFormat(locale, {
      style: 'percent',
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    }),
    dataHora: new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }),
    dataCurta: new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  };

  function moeda(valor) {
    if (typeof valor !== 'number' || isNaN(valor)) return 'R$ 0,00';
    return formatadores.moeda.format(valor);
  }

  function moedaCompacta(valor) {
    if (typeof valor !== 'number' || isNaN(valor)) return 'R$ 0';
    return formatadores.moedaCompacta.format(valor);
  }

  function numero(valor) {
    if (typeof valor !== 'number' || isNaN(valor)) return '0';
    return formatadores.numero.format(valor);
  }

  function percentual(valor) {
    if (typeof valor !== 'number' || isNaN(valor)) return '0,0%';
    return formatadores.percentual.format(valor / 100);
  }

  function dataHora(isoString) {
    if (!isoString) return '';
    try {
      var data = new Date(isoString);
      if (isNaN(data.getTime())) return '';
      return formatadores.dataHora.format(data).replace(',', '');
    } catch (e) {
      return '';
    }
  }

  function dataCurta(isoString) {
    if (!isoString) return '';
    try {
      var data = new Date(isoString);
      if (isNaN(data.getTime())) return '';
      return formatadores.dataCurta.format(data);
    } catch (e) {
      return '';
    }
  }

  function removerAcentos(texto) {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function normalizarBusca(texto) {
    return removerAcentos(String(texto)).toLowerCase();
  }

  Painel.formatos = {
    moeda: moeda,
    moedaCompacta: moedaCompacta,
    numero: numero,
    percentual: percentual,
    dataHora: dataHora,
    dataCurta: dataCurta,
    normalizarBusca: normalizarBusca
  };
})();