// ===================================================
//  CineMatch Pro — main.js
//  Classe Filme, LocalStorage, Formulário
// ===================================================

const STORAGE_KEY = 'cinematch_filmes';

class Filme {
  constructor({ titulo, genero, ano, duracao, nota, capa, trailer, sinopse }) {
    this.id           = Date.now().toString(36) + Math.random().toString(36).slice(2);
    this.titulo       = titulo;
    this.genero       = genero;
    this.ano          = Number(ano);
    this.duracao      = Number(duracao);
    this.nota         = Number(nota);
    this.capa         = capa || '';
    this.trailer      = trailer || '';
    this.sinopse      = sinopse || '';
    this.dataCadastro = new Date().toISOString();
  }
}

function getFilmes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveFilmes(filmes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filmes));
}

function adicionarFilme(filme) {
  const filmes = getFilmes();
  filmes.push(filme);
  saveFilmes(filmes);
}

function showToast(msg, tipo) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.style.background = tipo === 'error' ? '#e05252' : '#52c47a';
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

const formFilme = document.getElementById('form-filme');

if (formFilme) {
  formFilme.addEventListener('submit', function(e) {
    e.preventDefault();

    const titulo  = document.getElementById('titulo').value.trim();
    const genero  = document.getElementById('genero').value;
    const ano     = document.getElementById('ano').value.trim();
    const duracao = document.getElementById('duracao').value.trim();
    const nota    = document.getElementById('nota').value.trim();
    const capa    = document.getElementById('capa').value.trim();
    const trailer = document.getElementById('trailer').value.trim();
    const sinopse = document.getElementById('sinopse').value.trim();

    if (!titulo || !genero || !ano || !duracao || !nota) {
      showToast('⚠️ Preencha todos os campos obrigatórios.', 'error');
      return;
    }

    const novoFilme = new Filme({ titulo, genero, ano, duracao, nota, capa, trailer, sinopse });
    adicionarFilme(novoFilme);
    showToast('✅ "' + novoFilme.titulo + '" adicionado à videoteca!');
    formFilme.reset();
  });
}
