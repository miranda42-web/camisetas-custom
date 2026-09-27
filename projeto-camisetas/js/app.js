// Estado global da aplicação
let produtosGlobais = [];

// Elementos do DOM
const containerProdutos = document.getElementById('containerProdutos');
const loadingSpinner = document.getElementById('loadingSpinner');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');
const emptyMessage = document.getElementById('emptyMessage');
const btnRetry = document.getElementById('btnRetry');
const inputBusca = document.getElementById('inputBusca');
const selectCategoria = document.getElementById('selectCategoria');

// Instância do Modal Bootstrap
const modalDetalhesBs = new bootstrap.Modal(document.getElementById('modalDetalhes'));
const modalDetalhesCorpo = document.getElementById('modalDetalhesCorpo');

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  carregarCatalogo();

  // Eventos de Busca e Filtro
  inputBusca.addEventListener('input', aplicarFiltros);
  selectCategoria.addEventListener('change', aplicarFiltros);
  btnRetry.addEventListener('click', carregarCatalogo);
});

// REQUISICÃO AJAX 1: Carregar Lista do Catálogo
function carregarCatalogo() {
  exibirEstado('loading');

  fetch('data/produtos.json')
    .then(response => {
      if (!response.ok) throw new Error('Falha HTTP ao carregar o ficheiro de produtos.');
      return response.json();
    })
    .then(dados => {
      produtosGlobais = dados;
      if (produtosGlobais.length === 0) {
        exibirEstado('empty');
      } else {
        renderizarProdutos(produtosGlobais);
        exibirEstado('sucesso');
      }
    })
    .catch(erro => {
      console.error('Erro no Fetch:', erro);
      errorText.textContent = `Erro ao carregar o catálogo: ${erro.message}`;
      exibirEstado('error');
    });
}

// Renderização dos Cards no DOM
function renderizarProdutos(lista) {
  containerProdutos.innerHTML = '';

  lista.forEach(item => {
    const col = document.createElement('div');
    col.className = 'col';

    col.innerHTML = `
      <article class="card h-100 shadow-sm">
        <img src="${item.imagem}" class="card-img-top" alt="Estampa: ${item.titulo}">
        <div class="card-body d-flex flex-column">
          <span class="badge bg-secondary mb-2 w-auto align-self-start">${item.categoria}</span>
          <h3 class="card-title h5">${item.titulo}</h3>
          <p class="card-text text-muted flex-grow-1">${item.resumo}</p>
          <button class="btn btn-outline-warning text-dark fw-bold mt-2" onclick="carregarDetalhes('${item.id}', '${item.titulo}')">
            Ver Detalhes
          </button>
        </div>
      </article>
    `;

    containerProdutos.appendChild(col);
  });
}

// REQUISIÇÃO AJAX 2: Carregar Detalhes de um Item específico
function carregarDetalhes(idProduto, tituloProduto) {
  // Exibe feedback de carregamento no modal
  document.getElementById('modalDetalhesLabel').textContent = tituloProduto;
  modalDetalhesCorpo.innerHTML = `
    <div class="text-center py-4">
      <div class="spinner-border text-warning" role="status"></div>
      <p class="mt-2 text-muted">A carregar detalhes...</p>
    </div>
  `;
  modalDetalhesBs.show();

  // Executa a segunda requisição AJAX
  fetch('data/detalhes.json')
    .then(response => {
      if (!response.ok) throw new Error('Erro ao buscar ficheiro de detalhes.');
      return response.json();
    })
    .then(detalhesGerais => {
      const detalhe = detalhesGerais[idProduto];
      if (detalhe) {
        modalDetalhesCorpo.innerHTML = `
          <div class="mb-3">
            <h4 class="text-success fw-bold display-6 fs-3">${detalhe.preco}</h4>
            <p><strong>Tecido:</strong> ${detalhe.tecido}</p>
            <p><strong>Técnica de Estamparia:</strong> ${detalhe.tecnica}</p>
            <p><strong>Tamanhos Disponíveis:</strong> 
              ${detalhe.tamanhos.map(t => `<span class="badge bg-dark me-1">${t}</span>`).join('')}
            </p>
            <hr>
            <p class="text-secondary">${detalhe.descricaoCompleta}</p>
          </div>
        `;
      } else {
        modalDetalhesCorpo.innerHTML = `<div class="alert alert-warning">Detalhes não encontrados para este produto.</div>`;
      }
    })
    .catch(erro => {
      modalDetalhesCorpo.innerHTML = `
        <div class="alert alert-danger">
          Não foi possível carregar os detalhes do produto.<br>
          <small>${erro.message}</small>
        </div>
      `;
    });
}

// Lógica de Busca e Filtro Local
function aplicarFiltros() {
  const termo = inputBusca.value.toLowerCase().trim();
  const categoria = selectCategoria.value;

  const filtrados = produtosGlobais.filter(item => {
    const bateTexto = item.titulo.toLowerCase().includes(termo) || item.resumo.toLowerCase().includes(termo);
    const bateCategoria = categoria === 'todos' || item.categoria === categoria;
    return bateTexto && bateCategoria;
  });

  if (filtrados.length === 0) {
    containerProdutos.innerHTML = '';
    exibirEstado('empty');
  } else {
    exibirEstado('sucesso');
    renderizarProdutos(filtrados);
  }
}

// Gestão de Estados da Interface
function exibirEstado(estado) {
  loadingSpinner.classList.add('d-none');
  errorMessage.classList.add('d-none');
  emptyMessage.classList.add('d-none');

  if (estado === 'loading') {
    loadingSpinner.classList.remove('d-none');
    containerProdutos.innerHTML = '';
  } else if (estado === 'error') {
    errorMessage.classList.remove('d-none');
    containerProdutos.innerHTML = '';
  } else if (estado === 'empty') {
    emptyMessage.classList.remove('d-none');
  }
}