window.Painel = window.Painel || {};

(function() {
  'use strict';

  var corpo = document.getElementById('tabela-corpo');
  var inputBusca = document.getElementById('tabela-busca');
  var selectFiltro = document.getElementById('tabela-filtro');
  var botoesOrdenar = document.querySelectorAll('.tabela__ordenar');
  var botaoAnterior = document.getElementById('tabela-anterior');
  var botaoProxima = document.getElementById('tabela-proxima');
  var contador = document.getElementById('tabela-contador');
  var paginaInfo = document.getElementById('tabela-pagina-info');
  var botaoLimparFiltros = null;

  var atividadesOriginais = [];
  var atividadesFiltradas = [];
  var paginaAtual = 1;
  var itensPorPagina = 5;
  var ordenacao = { coluna: 'data', direcao: 'desc' };
  var debounceBusca = null;

  function obterBadgeClass(status) {
    switch (status) {
      case 'Concluído': return 'badge--concluido';
      case 'Pendente': return 'badge--pendente';
      case 'Cancelado': return 'badge--cancelado';
      default: return '';
    }
  }

  function criarLinha(atividade) {
    var tr = document.createElement('tr');
    tr.className = 'tabela__corpo-linha';

    var tdPedido = document.createElement('td');
    tdPedido.className = 'tabela__celula tabela__pedido';
    tdPedido.textContent = atividade.pedido;

    var tdCliente = document.createElement('td');
    tdCliente.className = 'tabela__celula tabela__cliente';
    tdCliente.textContent = atividade.cliente;

    var tdDescricao = document.createElement('td');
    tdDescricao.className = 'tabela__celula tabela__descricao';
    tdDescricao.textContent = atividade.descricao;

    var tdValor = document.createElement('td');
    tdValor.className = 'tabela__celula tabela__celula--direita tabela__valor';
    tdValor.textContent = Painel.formatos.moeda(atividade.valor);

    var tdStatus = document.createElement('td');
    tdStatus.className = 'tabela__celula';
    var badge = document.createElement('span');
    badge.className = 'badge ' + obterBadgeClass(atividade.status);
    badge.textContent = atividade.status;
    tdStatus.appendChild(badge);

    var tdData = document.createElement('td');
    tdData.className = 'tabela__celula';
    tdData.textContent = Painel.formatos.dataHora(atividade.data);

    tr.appendChild(tdPedido);
    tr.appendChild(tdCliente);
    tr.appendChild(tdDescricao);
    tr.appendChild(tdValor);
    tr.appendChild(tdStatus);
    tr.appendChild(tdData);

    return tr;
  }

  function renderizarLinhas() {
    if (!corpo) return;

    var inicio = (paginaAtual - 1) * itensPorPagina;
    var fim = inicio + itensPorPagina;
    var itensPagina = atividadesFiltradas.slice(inicio, fim);

    corpo.innerHTML = '';

    if (itensPagina.length === 0) {
      var tr = document.createElement('tr');
      var td = document.createElement('td');
      td.className = 'tabela__vazio';
      td.setAttribute('colspan', '6');
      td.innerHTML = '<p class="tabela__vazio-texto">Nenhuma atividade encontrada.</p>';
      if (!botaoLimparFiltros) {
        botaoLimparFiltros = document.createElement('button');
        botaoLimparFiltros.className = 'tabela__vazio-botao';
        botaoLimparFiltros.textContent = 'Limpar filtros';
        botaoLimparFiltros.addEventListener('click', limparFiltros);
      }
      td.appendChild(botaoLimparFiltros);
      tr.appendChild(td);
      corpo.appendChild(tr);
    } else {
      botaoLimparFiltros = null;
      itensPagina.forEach(function(atividade) {
        corpo.appendChild(criarLinha(atividade));
      });
    }

    atualizarRodape();
  }

  function atualizarRodape() {
    var total = atividadesFiltradas.length;
    var inicio = total > 0 ? (paginaAtual - 1) * itensPorPagina + 1 : 0;
    var fim = Math.min(paginaAtual * itensPorPagina, total);
    var totalPaginas = Math.ceil(total / itensPorPagina) || 1;

    if (contador) {
      if (total === 0) {
        contador.textContent = 'Mostrando 0 de 0';
      } else {
        contador.textContent = 'Mostrando ' + inicio + '–' + fim + ' de ' + total;
      }
    }
    if (paginaInfo) {
      paginaInfo.textContent = 'Página ' + paginaAtual + ' de ' + totalPaginas;
    }
    if (botaoAnterior) {
      botaoAnterior.disabled = paginaAtual <= 1;
    }
    if (botaoProxima) {
      botaoProxima.disabled = paginaAtual >= totalPaginas;
    }
  }

  function aplicarFiltros() {
    var termo = inputBusca ? Painel.formatos.normalizarBusca(inputBusca.value) : '';
    var status = selectFiltro ? selectFiltro.value : '';

    atividadesFiltradas = atividadesOriginais.filter(function(a) {
      var matchBusca = !termo ||
        Painel.formatos.normalizarBusca(a.cliente).includes(termo) ||
        Painel.formatos.normalizarBusca(a.descricao).includes(termo);
      var matchStatus = !status || a.status === status;
      return matchBusca && matchStatus;
    });

    paginaAtual = 1;
    aplicarOrdenacao();
    renderizarLinhas();
  }

  function aplicarOrdenacao() {
    var coluna = ordenacao.coluna;
    var direcao = ordenacao.direcao;

    atividadesFiltradas.sort(function(a, b) {
      var valA, valB;
      var resultado;
      switch (coluna) {
        case 'cliente':
          resultado = a.cliente.localeCompare(b.cliente, 'pt-BR', { sensitivity: 'base' });
          break;
        case 'valor':
          valA = a.valor;
          valB = b.valor;
          if (valA < valB) resultado = -1;
          else if (valA > valB) resultado = 1;
          else resultado = 0;
          break;
        case 'data':
          valA = new Date(a.data).getTime();
          valB = new Date(b.data).getTime();
          if (valA < valB) resultado = -1;
          else if (valA > valB) resultado = 1;
          else resultado = 0;
          break;
        default:
          return 0;
      }
      return direcao === 'asc' ? resultado : -resultado;
    });
  }

  function alternarOrdenacao(coluna) {
    if (ordenacao.coluna === coluna) {
      ordenacao.direcao = ordenacao.direcao === 'asc' ? 'desc' : 'asc';
    } else {
      ordenacao.coluna = coluna;
      ordenacao.direcao = coluna === 'data' ? 'desc' : 'asc';
    }

    botoesOrdenar.forEach(function(btn) {
      var btnColuna = btn.getAttribute('data-coluna');
      var th = btn.closest('th');
      if (btnColuna === coluna) {
        if (th) th.setAttribute('aria-sort', ordenacao.direcao === 'asc' ? 'ascending' : 'descending');
      } else {
        if (th) th.setAttribute('aria-sort', 'none');
      }
    });

    paginaAtual = 1;
    aplicarOrdenacao();
    renderizarLinhas();
  }

  function limparFiltros() {
    if (inputBusca) inputBusca.value = '';
    if (selectFiltro) selectFiltro.value = '';
    paginaAtual = 1;
    aplicarFiltros();
  }

  function paginaAnterior() {
    if (paginaAtual > 1) {
      paginaAtual--;
      renderizarLinhas();
    }
  }

  function proximaPagina() {
    var totalPaginas = Math.ceil(atividadesFiltradas.length / itensPorPagina);
    if (paginaAtual < totalPaginas) {
      paginaAtual++;
      renderizarLinhas();
    }
  }

  var iniciado = false;

  function inicializar() {
    if (iniciado) return;
    iniciado = true;
    try {
      atividadesOriginais = Painel.dados.atividades.map(function(a) { return Object.assign({}, a); });
      atividadesFiltradas = atividadesOriginais.slice();
      aplicarOrdenacao();
      renderizarLinhas();

      if (inputBusca) {
        inputBusca.addEventListener('input', function() {
          clearTimeout(debounceBusca);
          debounceBusca = setTimeout(aplicarFiltros, 150);
        });
      }

      if (selectFiltro) {
        selectFiltro.addEventListener('change', aplicarFiltros);
      }

      botoesOrdenar.forEach(function(btn) {
        btn.addEventListener('click', function() {
          alternarOrdenacao(btn.getAttribute('data-coluna'));
        });
      });

      if (botaoAnterior) {
        botaoAnterior.addEventListener('click', paginaAnterior);
      }
      if (botaoProxima) {
        botaoProxima.addEventListener('click', proximaPagina);
      }
    } catch (e) {
      console.error('Erro ao inicializar tabela:', e);
      if (corpo) {
        corpo.innerHTML = '<tr><td colspan="6" class="tabela__vazio"><div class="erro-bloco">Não foi possível carregar este bloco.</div></td></tr>';
      }
    }
  }

  Painel.tabela = {
    iniciar: inicializar
  };
})();