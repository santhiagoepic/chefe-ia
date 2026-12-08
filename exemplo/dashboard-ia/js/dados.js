window.Painel = window.Painel || {};

(function() {
  'use strict';

  function gerarSerie30d() {
    var serie = [];
    for (var i = 0; i < 30; i++) {
      var valor = Math.round(17000 + 6000 * Math.sin(i / 3) + i * 180);
      serie.push(valor);
    }
    return serie;
  }

  function gerarRotulos30d() {
    var rotulos = [];
    var dataBase = new Date(2026, 10, 8);
    for (var i = 0; i < 30; i++) {
      var data = new Date(dataBase);
      data.setDate(data.getDate() + i);
      var dia = String(data.getDate()).padStart(2, '0');
      var mes = String(data.getMonth() + 1).padStart(2, '0');
      rotulos.push(dia + '/' + mes);
    }
    return rotulos;
  }

  Painel.dados = {
    series: {
      '7d': {
        rotulos: ['01/12', '02/12', '03/12', '04/12', '05/12', '06/12', '07/12'],
        valores: [18420, 21350, 19870, 24110, 22980, 26540, 25310]
      },
      '30d': {
        rotulos: gerarRotulos30d(),
        valores: gerarSerie30d()
      },
      '12m': {
        rotulos: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
        valores: [412000, 398500, 451200, 437800, 469300, 488100, 472600, 503900, 521400, 515700, 548200, 571300]
      }
    },
    indicadores: {
      '7d': {
        pedidos: 1243,
        novosClientes: 186,
        varReceita: 8.4,
        varPedidos: 5.1,
        varClientes: -3.2,
        varTicket: 3.1
      },
      '30d': {
        pedidos: 5128,
        novosClientes: 842,
        varReceita: 6.2,
        varPedidos: 7.9,
        varClientes: 4.6,
        varTicket: -1.5
      },
      '12m': {
        pedidos: 61870,
        novosClientes: 9715,
        varReceita: 15.3,
        varPedidos: 12.4,
        varClientes: 9.8,
        varTicket: 2.6
      }
    },
    categorias: {
      '7d': {
        'Eletrônicos': 33,
        'Casa': 24,
        'Moda': 20,
        'Esportes': 14,
        'Livros': 9
      },
      '30d': {
        'Eletrônicos': 31,
        'Casa': 26,
        'Moda': 19,
        'Esportes': 15,
        'Livros': 9
      },
      '12m': {
        'Eletrônicos': 30,
        'Casa': 25,
        'Moda': 21,
        'Esportes': 14,
        'Livros': 10
      }
    },
    atividades: [
      { pedido: '#1048', cliente: 'Mariana Lopes', descricao: 'Pedido realizado', valor: 489.90, status: 'Concluído', data: '2026-12-07T14:32' },
      { pedido: '#1047', cliente: 'Carlos Mendes', descricao: 'Assinatura renovada', valor: 129.00, status: 'Concluído', data: '2026-12-07T13:05' },
      { pedido: '#1046', cliente: 'Fernanda Dias', descricao: 'Pedido realizado', valor: 1249.00, status: 'Pendente', data: '2026-12-07T11:47' },
      { pedido: '#1045', cliente: 'João Pereira', descricao: 'Reembolso solicitado', valor: 310.50, status: 'Cancelado', data: '2026-12-06T18:20' },
      { pedido: '#1044', cliente: 'Beatriz Rocha', descricao: 'Pedido realizado', valor: 76.40, status: 'Concluído', data: '2026-12-06T16:02' },
      { pedido: '#1043', cliente: 'Rafael Costa', descricao: 'Pedido realizado', valor: 2380.00, status: 'Pendente', data: '2026-12-06T10:15' },
      { pedido: '#1042', cliente: 'Ana Souza', descricao: 'Assinatura nova', valor: 59.90, status: 'Concluído', data: '2026-12-05T21:44' },
      { pedido: '#1041', cliente: 'Lucas Martins', descricao: 'Pedido realizado', valor: 945.00, status: 'Cancelado', data: '2026-12-05T15:30' },
      { pedido: '#1040', cliente: 'Juliana Alves', descricao: 'Pedido realizado', valor: 198.70, status: 'Concluído', data: '2026-12-05T09:12' },
      { pedido: '#1039', cliente: 'Pedro Henrique', descricao: 'Troca solicitada', valor: 154.00, status: 'Pendente', data: '2026-12-04T19:55' },
      { pedido: '#1038', cliente: 'Camila Ribeiro', descricao: 'Pedido realizado', valor: 612.30, status: 'Concluído', data: '2026-12-04T12:08' },
      { pedido: '#1037', cliente: 'Gustavo Lima', descricao: 'Assinatura cancelada', valor: 129.00, status: 'Cancelado', data: '2026-12-03T17:40' }
    ],
    periodos: {
      '7d': { label: 'Últimos 7 dias', labelCurto: '7 dias' },
      '30d': { label: 'Últimos 30 dias', labelCurto: '30 dias' },
      '12m': { label: 'Últimos 12 meses', labelCurto: '12 meses' }
    },
    secoes: {
      'visao-geral': { titulo: 'Visão geral', icone: null },
      'pedidos': { titulo: 'Pedidos', icone: 'shopping-bag' },
      'clientes': { titulo: 'Clientes', icone: 'users' },
      'produtos': { titulo: 'Produtos', icone: 'package' },
      'relatorios': { titulo: 'Relatórios', icone: 'file-text' },
      'configuracoes': { titulo: 'Configurações', icone: 'settings' }
    }
  };
})();