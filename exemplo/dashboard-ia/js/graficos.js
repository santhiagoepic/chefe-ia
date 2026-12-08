window.Painel = window.Painel || {};

(function() {
  'use strict';

  var containerLinha = document.getElementById('grafico-linha-container');
  var subtituloLinha = document.getElementById('grafico-linha-subtitulo');
  var listaBarras = document.getElementById('barras-lista');
  var subtituloBarras = document.getElementById('grafico-barras-subtitulo');
  var resizeObserver = null;
  var debounceTimer = null;
  var periodoAtual = '30d';
  var pontoDestacadoIndex = -1;
  var tooltip = null;
  var linhaGuia = null;

  var periodosLabels = {
    '7d': 'Últimos 7 dias',
    '30d': 'Últimos 30 dias',
    '12m': 'Últimos 12 meses'
  };

  function criarTooltip() {
    if (tooltip) return tooltip;
    tooltip = document.createElement('div');
    tooltip.className = 'tooltip';
    tooltip.setAttribute('role', 'tooltip');
    tooltip.innerHTML = '<div class="tooltip__rotulo"></div><div class="tooltip__valor"></div>';
    return tooltip;
  }

  function criarLinhaGuia(svgNS, altura) {
    var linha = document.createElementNS(svgNS, 'line');
    linha.setAttribute('class', 'linha-guia');
    linha.setAttribute('y1', '0');
    linha.setAttribute('y2', altura);
    return linha;
  }

  function criarPontoDestacado(svgNS, cx, cy) {
    var circulo = document.createElementNS(svgNS, 'circle');
    circulo.setAttribute('class', 'ponto-destaque');
    circulo.setAttribute('r', '5');
    circulo.setAttribute('cx', cx);
    circulo.setAttribute('cy', cy);
    return circulo;
  }

  function calcularTetoRedondo(max) {
    if (max <= 0) return 10;
    var magnitude = Math.pow(10, Math.floor(Math.log10(max)));
    var teto = Math.ceil(max / magnitude) * magnitude;
    if (teto === max) teto += magnitude;
    return teto;
  }

  function obterRotulosEixoX(rotulos, maxRotulos) {
    if (rotulos.length <= maxRotulos) return rotulos;
    var indices = [0];
    var passo = (rotulos.length - 1) / (maxRotulos - 1);
    for (var i = 1; i < maxRotulos - 1; i++) {
      indices.push(Math.round(i * passo));
    }
    indices.push(rotulos.length - 1);
    return indices.map(function(idx) { return rotulos[idx]; });
  }

  function renderizarGraficoLinha(periodo) {
    if (!containerLinha) return;

    try {
      var serie = Painel.dados.series[periodo];
      if (!serie) return;

      var rotulos = serie.rotulos;
      var valores = serie.valores;
      var minValor = Math.min.apply(null, valores);
      var maxValor = Math.max.apply(null, valores);
      var total = valores.reduce(function(soma, v) { return soma + v; }, 0);
      var teto = calcularTetoRedondo(maxValor);

      var largura = containerLinha.clientWidth;
      var altura = containerLinha.clientHeight || 280;
      var padding = { top: 20, right: 60, bottom: 40, left: 80 };
      var graficoLargura = largura - padding.left - padding.right;
      var graficoAltura = altura - padding.top - padding.bottom;

      var svgNS = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('width', '100%');
      svg.setAttribute('height', '100%');
      svg.setAttribute('viewBox', '0 0 ' + largura + ' ' + altura);
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', 'Receita, ' + periodosLabels[periodo] + ': mínimo ' + Painel.formatos.moeda(minValor) + ', máximo ' + Painel.formatos.moeda(maxValor) + ', total ' + Painel.formatos.moeda(total));
      svg.classList.add('grafico-linha__svg');

      var defs = document.createElementNS(svgNS, 'defs');
      var clipPath = document.createElementNS(svgNS, 'clipPath');
      clipPath.setAttribute('id', 'clip-grafico-' + periodo);
      var clipRect = document.createElementNS(svgNS, 'rect');
      clipRect.setAttribute('x', padding.left);
      clipRect.setAttribute('y', padding.top);
      clipRect.setAttribute('width', graficoLargura);
      clipRect.setAttribute('height', graficoAltura);
      clipPath.appendChild(clipRect);
      defs.appendChild(clipPath);
      svg.appendChild(defs);

      var gradeGroup = document.createElementNS(svgNS, 'g');
      gradeGroup.setAttribute('stroke', 'var(--border)');
      gradeGroup.setAttribute('stroke-width', '1');

      for (var i = 0; i <= 5; i++) {
        var y = padding.top + (graficoAltura / 5) * i;
        var linha = document.createElementNS(svgNS, 'line');
        linha.setAttribute('x1', padding.left);
        linha.setAttribute('x2', padding.left + graficoLargura);
        linha.setAttribute('y1', y);
        linha.setAttribute('y2', y);
        gradeGroup.appendChild(linha);

        var valorGrade = teto - (teto / 5) * i;
        var texto = document.createElementNS(svgNS, 'text');
        texto.setAttribute('x', padding.left - 12);
        texto.setAttribute('y', y + 4);
        texto.setAttribute('text-anchor', 'end');
        texto.setAttribute('font-size', '12');
        texto.setAttribute('fill', 'var(--text-muted)');
        texto.setAttribute('font-variant-numeric', 'tabular-nums');
        texto.textContent = Painel.formatos.moedaCompacta(valorGrade);
        gradeGroup.appendChild(texto);
      }
      svg.appendChild(gradeGroup);

      var pontos = valores.map(function(valor, idx) {
        var x = padding.left + (idx / (valores.length - 1)) * graficoLargura;
        var y = padding.top + graficoAltura - ((valor / teto) * graficoAltura);
        return { x: x, y: y, valor: valor, rotulo: rotulos[idx] };
      });

      var areaPath = document.createElementNS(svgNS, 'path');
      var areaD = 'M' + pontos[0].x + ',' + (padding.top + graficoAltura);
      pontos.forEach(function(p) {
        areaD += ' L' + p.x + ',' + p.y;
      });
      areaD += ' L' + pontos[pontos.length - 1].x + ',' + (padding.top + graficoAltura) + ' Z';
      areaPath.setAttribute('d', areaD);
      areaPath.setAttribute('fill', 'var(--chart-area)');
      areaPath.setAttribute('clip-path', 'url(#clip-grafico-' + periodo + ')');
      svg.appendChild(areaPath);

      var linhaPath = document.createElementNS(svgNS, 'path');
      var linhaD = 'M' + pontos[0].x + ',' + pontos[0].y;
      for (var j = 1; j < pontos.length; j++) {
        linhaD += ' L' + pontos[j].x + ',' + pontos[j].y;
      }
      linhaPath.setAttribute('d', linhaD);
      linhaPath.setAttribute('fill', 'none');
      linhaPath.setAttribute('stroke', 'var(--primary)');
      linhaPath.setAttribute('stroke-width', '2');
      linhaPath.setAttribute('stroke-linecap', 'round');
      linhaPath.setAttribute('stroke-linejoin', 'round');
      linhaPath.setAttribute('clip-path', 'url(#clip-grafico-' + periodo + ')');
      svg.appendChild(linhaPath);

      var pontosGroup = document.createElementNS(svgNS, 'g');
      pontos.forEach(function(p, idx) {
        var circulo = document.createElementNS(svgNS, 'circle');
        circulo.setAttribute('cx', p.x);
        circulo.setAttribute('cy', p.y);
        circulo.setAttribute('r', '0');
        circulo.setAttribute('fill', 'var(--primary)');
        circulo.setAttribute('stroke', 'var(--surface)');
        circulo.setAttribute('stroke-width', '2');
        circulo.setAttribute('data-index', idx);
        pontosGroup.appendChild(circulo);
      });
      svg.appendChild(pontosGroup);

      var eixoXGroup = document.createElementNS(svgNS, 'g');
      eixoXGroup.setAttribute('font-size', '12');
      eixoXGroup.setAttribute('fill', 'var(--text-muted)');
      eixoXGroup.setAttribute('text-anchor', 'middle');

      var maxRotulosX = valores.length > 8 ? 7 : valores.length;
      var indicesMostrar = [];
      if (valores.length <= maxRotulosX) {
        for (var k = 0; k < valores.length; k++) indicesMostrar.push(k);
      } else {
        indicesMostrar.push(0);
        var passoX = (valores.length - 1) / (maxRotulosX - 1);
        for (var m = 1; m < maxRotulosX - 1; m++) {
          indicesMostrar.push(Math.round(m * passoX));
        }
        indicesMostrar.push(valores.length - 1);
      }

      indicesMostrar.forEach(function(idx) {
        var p = pontos[idx];
        var texto = document.createElementNS(svgNS, 'text');
        texto.setAttribute('x', p.x);
        texto.setAttribute('y', padding.top + graficoAltura + 20);
        texto.textContent = p.rotulo;
        eixoXGroup.appendChild(texto);
      });
      svg.appendChild(eixoXGroup);

      linhaGuia = criarLinhaGuia(svgNS, altura);
      linhaGuia.setAttribute('x1', 0);
      linhaGuia.setAttribute('x2', 0);
      svg.appendChild(linhaGuia);

      var pontoDestacado = criarPontoDestacado(svgNS, 0, 0);
      pontoDestacado.setAttribute('data-destaque', 'true');
      svg.appendChild(pontoDestacado);

      tooltip = criarTooltip();
      containerLinha.appendChild(tooltip);

      containerLinha.innerHTML = '';
      containerLinha.appendChild(svg);
      containerLinha.appendChild(tooltip);

      if (subtituloLinha) {
        subtituloLinha.textContent = periodosLabels[periodo];
      }

      configurarInteracao(svg, pontos, padding, graficoLargura, graficoAltura, teto);
      configurarTeclado(svg, pontos);

    } catch (e) {
      console.error('Erro ao renderizar gráfico de linha:', e);
      containerLinha.innerHTML = '<div class="erro-bloco">Não foi possível carregar este bloco.</div>';
    }
  }

  function configurarInteracao(svg, pontos, padding, graficoLargura, graficoAltura, teto) {
    var tooltipEl = containerLinha.querySelector('.tooltip');
    var linhaGuiaEl = svg.querySelector('.linha-guia');
    var pontoDestacadoEl = svg.querySelector('[data-destaque="true"]');

    function mostrarTooltip(index) {
      if (index < 0 || index >= pontos.length) return;
      var p = pontos[index];
      var rotuloEl = tooltipEl.querySelector('.tooltip__rotulo');
      var valorEl = tooltipEl.querySelector('.tooltip__valor');
      rotuloEl.textContent = p.rotulo;
      valorEl.textContent = Painel.formatos.moeda(p.valor);

      var svgRect = svg.getBoundingClientRect();
      var containerRect = containerLinha.getBoundingClientRect();
      var left = p.x;
      var top = p.y;

      tooltipEl.style.left = left + 'px';
      tooltipEl.style.top = top + 'px';
      tooltipEl.classList.add('tooltip--visivel');

      linhaGuiaEl.setAttribute('x1', p.x);
      linhaGuiaEl.setAttribute('x2', p.x);
      linhaGuiaEl.classList.add('linha-guia--visivel');

      pontoDestacadoEl.setAttribute('cx', p.x);
      pontoDestacadoEl.setAttribute('cy', p.y);
      pontoDestacadoEl.classList.add('ponto-destaque--visivel');

      pontoDestacadoIndex = index;
    }

    function esconderTooltip() {
      tooltipEl.classList.remove('tooltip--visivel');
      linhaGuiaEl.classList.remove('linha-guia--visivel');
      pontoDestacadoEl.classList.remove('ponto-destaque--visivel');
      pontoDestacadoIndex = -1;
    }

    function obterIndicePorPosicao(clientX) {
      var rect = svg.getBoundingClientRect();
      var x = clientX - rect.left;
      var relX = (x - padding.left) / graficoLargura;
      var idx = Math.round(relX * (pontos.length - 1));
      return Math.max(0, Math.min(pontos.length - 1, idx));
    }

    svg.addEventListener('mousemove', function(e) {
      var idx = obterIndicePorPosicao(e.clientX);
      mostrarTooltip(idx);
    });

    svg.addEventListener('mouseleave', esconderTooltip);
    svg.addEventListener('focusout', function(e) {
      if (!svg.contains(e.relatedTarget)) {
        esconderTooltip();
      }
    });
  }

  function configurarTeclado(svg, pontos) {
    svg.addEventListener('keydown', function(e) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        var novoIndex = Math.min(pontos.length - 1, pontoDestacadoIndex + 1);
        if (novoIndex !== pontoDestacadoIndex) {
          var p = pontos[novoIndex];
          var evt = new MouseEvent('mousemove', { clientX: svg.getBoundingClientRect().left + p.x });
          svg.dispatchEvent(evt);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        var novoIndex = Math.max(0, pontoDestacadoIndex - 1);
        if (novoIndex !== pontoDestacadoIndex) {
          var p = pontos[novoIndex];
          var evt = new MouseEvent('mousemove', { clientX: svg.getBoundingClientRect().left + p.x });
          svg.dispatchEvent(evt);
        }
      } else if (e.key === 'Escape') {
        var tooltipEl = containerLinha.querySelector('.tooltip');
        var linhaGuiaEl = svg.querySelector('.linha-guia');
        var pontoDestacadoEl = svg.querySelector('[data-destaque="true"]');
        tooltipEl.classList.remove('tooltip--visivel');
        linhaGuiaEl.classList.remove('linha-guia--visivel');
        pontoDestacadoEl.classList.remove('ponto-destaque--visivel');
        pontoDestacadoIndex = -1;
        svg.blur();
      }
    });
  }

  function renderizarGraficoBarras(periodo) {
    if (!listaBarras) return;

    try {
      var categorias = Painel.dados.categorias[periodo];
      var serie = Painel.dados.series[periodo];
      var receitaTotal = serie ? serie.valores.reduce(function(s, v) { return s + v; }, 0) : 0;

      var itens = Object.entries(categorias).map(function(_ref) {
        var nome = _ref[0];
        var perc = _ref[1];
        var valor = Math.round(receitaTotal * perc / 100);
        return { nome: nome, valor: valor, perc: perc };
      }).sort(function(a, b) { return b.valor - a.valor; });

      var maxValor = itens[0] ? itens[0].valor : 1;

      listaBarras.innerHTML = '';

      itens.forEach(function(item, idx) {
        var li = document.createElement('li');
        li.className = 'barras__item';
        li.style.animationDelay = (idx * 50) + 'ms';

        var cabecalho = document.createElement('div');
        cabecalho.className = 'barras__cabecalho';

        var nome = document.createElement('span');
        nome.className = 'barras__nome';
        nome.textContent = item.nome;

        var valorWrapper = document.createElement('div');
        valorWrapper.className = 'barras__valor';

        var valorNum = document.createElement('span');
        valorNum.className = 'barras__valor-numero';
        valorNum.textContent = Painel.formatos.moeda(item.valor);

        var valorPerc = document.createElement('span');
        valorPerc.className = 'barras__valor-percentual';
        valorPerc.textContent = '(' + item.perc + '%)';

        valorWrapper.appendChild(valorNum);
        valorWrapper.appendChild(valorPerc);
        cabecalho.appendChild(nome);
        cabecalho.appendChild(valorWrapper);

        var barra = document.createElement('div');
        barra.className = 'barras__barra';

        var preenchimento = document.createElement('div');
        preenchimento.className = 'barras__preenchimento';
        preenchimento.style.width = '0%';

        barra.appendChild(preenchimento);
        li.appendChild(cabecalho);
        li.appendChild(barra);
        listaBarras.appendChild(li);

        requestAnimationFrame(function() {
          preenchimento.style.width = ((item.valor / maxValor) * 100) + '%';
        });
      });

      if (subtituloBarras) {
        subtituloBarras.textContent = periodosLabels[periodo];
      }
    } catch (e) {
      console.error('Erro ao renderizar gráfico de barras:', e);
      listaBarras.innerHTML = '<div class="erro-bloco">Não foi possível carregar este bloco.</div>';
    }
  }

  function redesenharComDebounce() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function() {
      renderizarGraficoLinha(periodoAtual);
    }, 100);
  }

  function observarRedimensionamento() {
    if (resizeObserver) return;
    resizeObserver = new ResizeObserver(redesenharComDebounce);
    resizeObserver.observe(containerLinha);
  }

  function renderizar(periodo) {
    periodoAtual = periodo;
    renderizarGraficoLinha(periodo);
    renderizarGraficoBarras(periodo);
    observarRedimensionamento();
  }

  Painel.graficos = {
    renderizar: renderizar
  };
})();