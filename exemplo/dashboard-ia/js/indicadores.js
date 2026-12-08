window.Painel = window.Painel || {};

(function() {
  'use strict';

  var container = document.getElementById('indicadores-container');
  var icones = {
    receita: '<svg class="cartao__icone-svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>',
    pedidos: '<svg class="cartao__icone-svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>',
    clientes: '<svg class="cartao__icone-svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>',
    ticket: '<svg class="cartao__icone-svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>'
  };

  function somarSerie(periodo) {
    var serie = Painel.dados.series[periodo];
    if (!serie || !serie.valores) return 0;
    return serie.valores.reduce(function(soma, val) { return soma + val; }, 0);
  }

  function criarCartaoIndicador(config) {
    var cartao = document.createElement('article');
    cartao.className = 'cartao cartao--indicador';
    cartao.setAttribute('role', 'region');
    cartao.setAttribute('aria-label', config.rotulo);

    var iconeWrapper = document.createElement('div');
    iconeWrapper.className = 'cartao__icone-wrapper';

    var rotulo = document.createElement('p');
    rotulo.className = 'cartao__rotulo';
    rotulo.textContent = config.rotulo;

    var valor = document.createElement('p');
    valor.className = 'cartao__valor';
    valor.textContent = config.valor;

    var variacao = document.createElement('p');
    variacao.className = 'cartao__variacao ' + (config.variacao >= 0 ? 'cartao__variacao--positiva' : 'cartao__variacao--negativa');
    var seta = config.variacao >= 0 ? '▲' : '▼';
    var variacaoAbs = Math.abs(config.variacao);
    var variacaoTexto = Painel.formatos.percentual(variacaoAbs);
    variacao.innerHTML = '<span class="cartao__variacao-valor" aria-label="' + (config.variacao >= 0 ? 'Aumento de ' : 'Queda de ') + variacaoTexto + ' em relação ao período anterior">' + seta + ' ' + variacaoTexto + '</span><span class="cartao__variacao-texto"> vs. período anterior</span>';

    var iconeDiv = document.createElement('div');
    iconeDiv.className = 'cartao__icone';
    iconeDiv.innerHTML = config.icone;

    iconeWrapper.appendChild(rotulo);
    iconeWrapper.appendChild(iconeDiv);
    cartao.appendChild(iconeWrapper);
    cartao.appendChild(valor);
    cartao.appendChild(variacao);

    return cartao;
  }

  function renderizar(periodo) {
    if (!container) return;

    try {
      var receita = somarSerie(periodo);
      var indicadores = Painel.dados.indicadores[periodo] || Painel.dados.indicadores['30d'];
      var pedidos = indicadores.pedidos;
      var novosClientes = indicadores.novosClientes;
      var ticketMedio = pedidos > 0 ? receita / pedidos : 0;

      var cartoes = [
        {
          rotulo: 'Receita',
          valor: Painel.formatos.moeda(receita),
          variacao: indicadores.varReceita,
          icone: icones.receita
        },
        {
          rotulo: 'Pedidos',
          valor: Painel.formatos.numero(pedidos),
          variacao: indicadores.varPedidos,
          icone: icones.pedidos
        },
        {
          rotulo: 'Novos clientes',
          valor: Painel.formatos.numero(novosClientes),
          variacao: indicadores.varClientes,
          icone: icones.clientes
        },
        {
          rotulo: 'Ticket médio',
          valor: Painel.formatos.moeda(ticketMedio),
          variacao: indicadores.varTicket,
          icone: icones.ticket
        }
      ];

      container.innerHTML = '';
      cartoes.forEach(function(config) {
        container.appendChild(criarCartaoIndicador(config));
      });
    } catch (e) {
      console.error('Erro ao renderizar indicadores:', e);
      container.innerHTML = '<div class="erro-bloco">Não foi possível carregar este bloco.</div>';
    }
  }

  Painel.indicadores = {
    renderizar: renderizar
  };
})();