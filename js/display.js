// ===================================================
//  CineMatch Pro — display.js
// ===================================================

(function () {
  const STORAGE_KEY = 'cinematch_filmes';

  let termoBusca = '';
  let generoSelecionado = '';

  function carregarFilmes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function removerFilme(id) {
    const filmes = carregarFilmes().filter(function(f) { return f.id !== id; });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filmes));
  }

  function atualizarEstatisticas(filmes) {
    const totalMinutos = filmes.reduce(function(acc, f) {
      return acc + (Number(f.duracao) || 0);
    }, 0);
    const totalHoras = (totalMinutos / 60).toFixed(1);
    const notaMedia = filmes.length
      ? (filmes.reduce(function(acc, f) {
          return acc + (Number(f.nota) || 0);
        }, 0) / filmes.length).toFixed(1)
      : '—';

    document.getElementById('stat-total').textContent   = filmes.length;
    document.getElementById('stat-minutos').textContent = totalMinutos;
    document.getElementById('stat-horas').textContent   = totalHoras;
    document.getElementById('stat-media').textContent   = notaMedia;
  }

  function gerarEstrelas(nota) {
    const cheias = Math.round(Number(nota) / 2);
    return '★'.repeat(cheias) + '☆'.repeat(5 - cheias);
  }

  function renderizarCards(filmes) {
    const grid = document.getElementById('catalog-grid');
    if (!grid) return;
    grid.innerHTML = '';

    if (filmes.length === 0) {
      grid.innerHTML = '<div class="empty-state"><div class="empty-icon">🎞️</div><h3>Nenhum Filme Encontrado</h3><p>Sua videoteca está vazia ou nenhum filme corresponde ao filtro.</p><a href="index.html">Cadastrar primeiro filme</a></div>';
      return;
    }

    filmes.forEach(function(filme) {
      const article = document.createElement('article');
      article.className = 'card';

      // Monta poster — aceita qualquer URL sem validar extensão
      let posterHTML = '';
      if (filme.capa && filme.capa.trim() !== '') {
        posterHTML = '<img class="card-poster" src="' + filme.capa + '" alt="Capa do filme ' + filme.titulo + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\';" /><div class="card-poster-placeholder" style="display:none">🎬</div>';
      } else {
        posterHTML = '<div class="card-poster-placeholder">🎬</div>';
      }

      const trailerBtn = (filme.trailer && filme.trailer.trim() !== '')
        ? '<button class="card-btn-trailer" data-trailer="' + filme.trailer + '" data-titulo="' + filme.titulo + '">▶ Assistir Trailer</button>'
        : '';

      article.innerHTML =
        posterHTML +
        '<div class="card-body">' +
          '<h2 class="card-title" title="' + filme.titulo + '">' + filme.titulo + '</h2>' +
          '<div class="card-meta">' +
            '<span class="card-genre">' + filme.genero + '</span>' +
            '<span class="card-year">' + filme.ano + '</span>' +
          '</div>' +
          '<p class="card-duration">⏱ ' + filme.duracao + ' min</p>' +
          '<div class="card-rating">' +
            '<span class="star">' + gerarEstrelas(filme.nota) + '</span>' +
            '<span style="font-size:0.72rem;color:var(--text-muted);margin-left:4px;">' + filme.nota + '/10</span>' +
          '</div>' +
        '</div>' +
        trailerBtn;

      article.addEventListener('dblclick', function() {
        if (confirm('Remover "' + filme.titulo + '" da videoteca?')) {
          removerFilme(filme.id);
          renderizar();
        }
      });

      grid.appendChild(article);
    });

    // Eventos trailer
    const botoesTrailer = grid.querySelectorAll('.card-btn-trailer');
    botoesTrailer.forEach(function(btn) {
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        abrirModal(btn.getAttribute('data-trailer'), btn.getAttribute('data-titulo'));
      });
    });
  }

  function aplicarFiltros() {
    return carregarFilmes().filter(function(filme) {
      const batemTitulo = filme.titulo.toLowerCase().indexOf(termoBusca.toLowerCase()) !== -1;
      const batemGenero = generoSelecionado === '' || filme.genero === generoSelecionado;
      return batemTitulo && batemGenero;
    });
  }

  function renderizar() {
    const todos    = carregarFilmes();
    const filtrados = aplicarFiltros();
    atualizarEstatisticas(todos);
    renderizarCards(filtrados);
  }

  function abrirModal(trailerID, titulo) {
    document.getElementById('modal-titulo').textContent = titulo;
    document.getElementById('modal-iframe').src = 'https://www.youtube.com/embed/' + trailerID + '?autoplay=1';
    document.getElementById('modal-overlay').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function fecharModal() {
    const overlay = document.getElementById('modal-overlay');
    const iframe  = document.getElementById('modal-iframe');
    if (overlay) overlay.classList.remove('open');
    if (iframe)  iframe.src = '';
    document.body.style.overflow = '';
  }

  // Bind events
  const btnClose = document.getElementById('modal-close');
  if (btnClose) btnClose.addEventListener('click', fecharModal);

  const overlay = document.getElementById('modal-overlay');
  if (overlay) overlay.addEventListener('click', function(e) {
    if (e.target === overlay) fecharModal();
  });

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') fecharModal();
  });

  const filtroTitulo = document.getElementById('filtro-titulo');
  if (filtroTitulo) filtroTitulo.addEventListener('input', function(e) {
    termoBusca = e.target.value;
    renderizar();
  });

  const filtroGenero = document.getElementById('filtro-genero');
  if (filtroGenero) filtroGenero.addEventListener('change', function(e) {
    generoSelecionado = e.target.value;
    renderizar();
  });

  // Executa ao carregar
  renderizar();
})();
