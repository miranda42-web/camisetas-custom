const API_URL = 'http://localhost:3000';

// Elementos do DOM
const listaEstampas = document.getElementById('listaEstampas');
const estadoCarregando = document.getElementById('estadoCarregando');
const estadoVazio = document.getElementById('estadoVazio');
const alertaGlobal = document.getElementById('alertaGlobal');
const alertaGlobalTexto = document.getElementById('alertaGlobalTexto');

// Instâncias dos Modais Bootstrap
const modalAuth = new bootstrap.Modal(document.getElementById('modalAuth'));
const modalEstampa = new bootstrap.Modal(document.getElementById('modalEstampa'));
const modalDetalhes = new bootstrap.Modal(document.getElementById('modalDetalhes'));

// Helpers de Sessão (Token JWT)
const obterToken = () => localStorage.getItem('tshirt_token');
const obterUsuario = () => {
  const dados = localStorage.getItem('tshirt_usuario');
  return dados ? JSON.parse(dados) : null;
};

const salvarSessao = (token, usuario) => {
  localStorage.setItem('tshirt_token', token);
  localStorage.setItem('tshirt_usuario', JSON.stringify(usuario));
  atualizarInterfaceSessao();
};

const encerrarSessao = (mensagem = null) => {
  localStorage.removeItem('tshirt_token');
  localStorage.removeItem('tshirt_usuario');
  atualizarInterfaceSessao();
  carregarEstampas();
  if (mensagem) {
    exibirAlerta(mensagem, 'warning');
    modalAuth.show();
  }
};

// Escapa texto vindo da API antes de inserir via innerHTML (evita XSS)
const escaparHtml = (texto) => String(texto ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

// Alertas visuais amigáveis na tela
const exibirAlerta = (mensagem, tipo = 'info') => {
  alertaGlobal.className = `alert alert-${tipo} alert-dismissible fade show`;
  alertaGlobalTexto.textContent = mensagem;
  alertaGlobal.classList.remove('d-none');
};

const ocultarAlerta = () => {
  alertaGlobal.classList.add('d-none');
};

// Atualiza cabeçalho e botões protegidos conforme status de login
const atualizarInterfaceSessao = () => {
  const usuario = obterUsuario();
  const token = obterToken();
  const areaDeslogado = document.getElementById('areaDeslogado');
  const areaLogado = document.getElementById('areaLogado');
  const btnNovaEstampa = document.getElementById('btnNovaEstampa');

  if (token && usuario) {
    areaDeslogado.classList.add('d-none');
    areaLogado.classList.remove('d-none');
    btnNovaEstampa.classList.remove('d-none');
    document.getElementById('nomeUsuarioLogado').textContent = usuario.nome;
    document.getElementById('emailUsuarioLogado').textContent = usuario.email;
  } else {
    areaDeslogado.classList.remove('d-none');
    areaLogado.classList.add('d-none');
    btnNovaEstampa.classList.add('d-none');
  }
};

// Tratamento centralizado de respostas HTTP da API
const tratarResposta = async (response) => {
  if (response.status === 401) {
    encerrarSessao('Sua sessão expirou ou você não está autenticado. Faça login para continuar.');
    throw new Error('Não autorizado (401)');
  }

  const dados = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(dados.erro || `Erro na requisição (Status ${response.status})`);
  }

  return dados;
};

// GET /estampas?busca=...&ordem=...
const carregarEstampas = async () => {
  const busca = document.getElementById('inputBusca').value.trim();
  const ordem = document.getElementById('selectOrdem').value;

  estadoCarregando.classList.remove('d-none');
  estadoVazio.classList.add('d-none');
  listaEstampas.innerHTML = '';

  try {
    const params = new URLSearchParams({ busca, ordem });
    const response = await fetch(`${API_URL}/estampas?${params.toString()}`);
    const estampas = await tratarResposta(response);

    estadoCarregando.classList.add('d-none');

    if (estampas.length === 0) {
      estadoVazio.classList.remove('d-none');
      return;
    }

    renderizarCards(estampas);
  } catch (error) {
    estadoCarregando.classList.add('d-none');
    if (!error.message.includes('401')) {
      exibirAlerta(`Falha ao carregar catálogo: ${error.message}`, 'danger');
    }
  }
};

// Montagem dos Cards no DOM
const renderizarCards = (estampas) => {
  const logado = Boolean(obterToken());
  listaEstampas.innerHTML = '';

  estampas.forEach((item) => {
    const col = document.createElement('div');
    col.className = 'col';

    const precoFormatado = Number(item.preco).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });

    const botoesProtegidos = logado
      ? `
        <div class="d-flex gap-2 mt-2 pt-2 border-top">
          <button type="button" class="btn btn-outline-primary btn-sm flex-fill" onclick="abrirModalEditar(${item.id})">Editar</button>
          <button type="button" class="btn btn-outline-danger btn-sm flex-fill" data-titulo="${escaparHtml(item.titulo)}" onclick="excluirEstampa(${item.id}, this.dataset.titulo)">Excluir</button>
        </div>
      `
      : '';

    col.innerHTML = `
      <article class="card h-100 shadow-sm card-estampa">
        <img src="${escaparHtml(item.imagem)}" class="card-img-top" alt="Estampa ${escaparHtml(item.titulo)}">
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="badge bg-dark">${escaparHtml(item.categoria)}</span>
            <span class="fw-bold text-success">${precoFormatado}</span>
          </div>
          <h3 class="card-title h5">${escaparHtml(item.titulo)}</h3>
          <p class="card-text text-muted small flex-grow-1">${escaparHtml(item.resumo)}</p>
          <p class="text-secondary small mb-2">Criado por: <strong>${escaparHtml(item.criador_nome)}</strong></p>
          <button type="button" class="btn btn-warning btn-sm fw-semibold w-100" onclick="verDetalhes(${item.id})">
            Ver Detalhes
          </button>
          ${botoesProtegidos}
        </div>
      </article>
    `;

    listaEstampas.appendChild(col);
  });
};

// GET /estampas/:id
const verDetalhes = async (id) => {
  const corpoDetalhes = document.getElementById('corpoDetalhes');
  corpoDetalhes.innerHTML = '<div class="text-center py-3"><div class="spinner-border text-warning"></div></div>';
  modalDetalhes.show();

  try {
    const response = await fetch(`${API_URL}/estampas/${id}`);
    const item = await tratarResposta(response);

    const precoFormatado = Number(item.preco).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });

    document.getElementById('modalDetalhesLabel').textContent = item.titulo;
    corpoDetalhes.innerHTML = `
      <img src="${escaparHtml(item.imagem)}" alt="Estampa ${escaparHtml(item.titulo)}" class="img-fluid rounded mb-3 w-100" style="max-height: 250px; object-fit: cover;">
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="badge bg-dark fs-6">${escaparHtml(item.categoria)}</span>
        <span class="fs-4 fw-bold text-success">${precoFormatado}</span>
      </div>
      <p class="mt-3">${escaparHtml(item.resumo)}</p>
      <hr>
      <p class="small text-muted mb-0">Cadastrado por: <strong>${escaparHtml(item.criador_nome)}</strong></p>
    `;
  } catch (error) {
    modalDetalhes.hide();
    exibirAlerta(error.message, 'danger');
  }
};

// Preparar Modal para Criação
const abrirModalNovaEstampa = () => {
  document.getElementById('formEstampa').reset();
  document.getElementById('estampaId').value = '';
  document.getElementById('modalEstampaLabel').textContent = 'Cadastrar Nova Estampa';
  document.getElementById('erroFormEstampa').classList.add('d-none');
  modalEstampa.show();
};

// Preparar Modal para Edição (GET /estampas/:id)
const abrirModalEditar = async (id) => {
  try {
    const response = await fetch(`${API_URL}/estampas/${id}`);
    const item = await tratarResposta(response);

    document.getElementById('estampaId').value = item.id;
    document.getElementById('estampaTitulo').value = item.titulo;
    document.getElementById('estampaCategoria').value = item.categoria;
    document.getElementById('estampaPreco').value = item.preco;
    document.getElementById('estampaImagem').value = item.imagem;
    document.getElementById('estampaResumo').value = item.resumo;

    document.getElementById('modalEstampaLabel').textContent = `Editar Estampa #${item.id}`;
    document.getElementById('erroFormEstampa').classList.add('d-none');
    modalEstampa.show();
  } catch (error) {
    exibirAlerta(error.message, 'danger');
  }
};

// POST /estampas ou PUT /estampas/:id
const salvarEstampa = async (event) => {
  event.preventDefault();

  const erroBox = document.getElementById('erroFormEstampa');
  erroBox.classList.add('d-none');

  const id = document.getElementById('estampaId').value;
  const payload = {
    titulo: document.getElementById('estampaTitulo').value.trim(),
    categoria: document.getElementById('estampaCategoria').value,
    preco: Number(document.getElementById('estampaPreco').value),
    imagem: document.getElementById('estampaImagem').value.trim(),
    resumo: document.getElementById('estampaResumo').value.trim()
  };

  if (!payload.titulo || !payload.categoria || !payload.preco || payload.preco <= 0 || !payload.resumo) {
    erroBox.textContent = 'Preencha todos os campos obrigatórios com valores válidos.';
    erroBox.classList.remove('d-none');
    return;
  }

  const metodo = id ? 'PUT' : 'POST';
  const endpoint = id ? `${API_URL}/estampas/${id}` : `${API_URL}/estampas`;

  try {
    const response = await fetch(endpoint, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${obterToken()}`
      },
      body: JSON.stringify(payload)
    });

    await tratarResposta(response);
    modalEstampa.hide();
    exibirAlerta(id ? 'Estampa atualizada com sucesso!' : 'Nova estampa cadastrada com sucesso!', 'success');
    await carregarEstampas();
  } catch (error) {
    if (error.message.includes('401')) {
      modalEstampa.hide();
    } else {
      erroBox.textContent = error.message;
      erroBox.classList.remove('d-none');
    }
  }
};

// DELETE /estampas/:id com confirmação
const excluirEstampa = async (id, titulo) => {
  const confirmado = window.confirm(`Tem certeza que deseja excluir a estampa "${titulo}"?`);
  if (!confirmado) return;

  try {
    const response = await fetch(`${API_URL}/estampas/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${obterToken()}`
      }
    });

    await tratarResposta(response);
    exibirAlerta('Estampa excluída com sucesso!', 'success');
    await carregarEstampas();
  } catch (error) {
    if (!error.message.includes('401')) {
      exibirAlerta(error.message, 'danger');
    }
  }
};

// POST /auth/login
const realizarLogin = async (event) => {
  event.preventDefault();
  const erroAuth = document.getElementById('erroAuthModal');
  erroAuth.classList.add('d-none');

  const email = document.getElementById('loginEmail').value.trim();
  const senha = document.getElementById('loginSenha').value;

  if (!email || !senha) {
    erroAuth.textContent = 'Informe e-mail e senha.';
    erroAuth.classList.remove('d-none');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha })
    });

    const dados = await response.json();
    if (!response.ok) {
      throw new Error(dados.erro || 'Falha na autenticação.');
    }

    salvarSessao(dados.token, dados.usuario);
    document.getElementById('formLogin').reset();
    modalAuth.hide();
    exibirAlerta(`Bem-vindo(a), ${dados.usuario.nome}!`, 'success');
    await carregarEstampas();
  } catch (error) {
    erroAuth.textContent = error.message;
    erroAuth.classList.remove('d-none');
  }
};

// POST /auth/registrar
const realizarRegistro = async (event) => {
  event.preventDefault();
  const msgBox = document.getElementById('msgRegistroModal');
  msgBox.classList.add('d-none');

  const nome = document.getElementById('regNome').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const senha = document.getElementById('regSenha').value;

  if (!nome || !email || senha.length < 6) {
    msgBox.className = 'alert alert-danger py-2';
    msgBox.textContent = 'Preencha todos os campos (senha mínima de 6 caracteres).';
    msgBox.classList.remove('d-none');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/auth/registrar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, email, senha })
    });

    const dados = await response.json();
    if (!response.ok) {
      throw new Error(dados.erro || 'Erro ao criar conta.');
    }

    document.getElementById('formRegistro').reset();
    msgBox.className = 'alert alert-success py-2';
    msgBox.textContent = 'Conta criada com sucesso! Agora acesse a aba "Entrar".';
    msgBox.classList.remove('d-none');
  } catch (error) {
    msgBox.className = 'alert alert-danger py-2';
    msgBox.textContent = error.message;
    msgBox.classList.remove('d-none');
  }
};

// Inicialização dos Eventos
document.addEventListener('DOMContentLoaded', () => {
  atualizarInterfaceSessao();
  carregarEstampas();

  document.getElementById('formBusca').addEventListener('submit', (e) => {
    e.preventDefault();
    carregarEstampas();
  });

  document.getElementById('selectOrdem').addEventListener('change', carregarEstampas);
  document.getElementById('formLogin').addEventListener('submit', realizarLogin);
  document.getElementById('formRegistro').addEventListener('submit', realizarRegistro);
  document.getElementById('formEstampa').addEventListener('submit', salvarEstampa);
  document.getElementById('btnSair').addEventListener('click', () => {
    encerrarSessao();
    exibirAlerta('Você saiu da sua conta.', 'info');
  });
});
