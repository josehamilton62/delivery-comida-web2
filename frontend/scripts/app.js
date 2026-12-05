// URL completa da API (front-end no Live Server em http://localhost:5500)
const API = "http://localhost:3000";
const ORDEM_STATUS = [
  "recebido",
  "em preparo",
  "saiu para entrega",
  "entregue",
];

// Estado do usuário autenticado (null quando não logado)
let usuarioAtual = null;

// Elementos de autenticação e feedback
const mensagemGlobal = document.getElementById("mensagemGlobal");
const painelAuth = document.getElementById("painelAuth");
const barraUsuario = document.getElementById("barraUsuario");
const usuarioEmail = document.getElementById("usuarioEmail");
const usuarioPapel = document.getElementById("usuarioPapel");
const btnSair = document.getElementById("btnSair");
const formLogin = document.getElementById("formLogin");
const loginEmail = document.getElementById("loginEmail");
const loginSenha = document.getElementById("loginSenha");
const formCadastro = document.getElementById("formCadastro");
const cadEmail = document.getElementById("cadEmail");
const cadSenha = document.getElementById("cadSenha");

// Navegação por abas
const botoesAba = document.querySelectorAll(".aba");
const abaPedidos = document.getElementById("abaPedidos");
const secoes = {
  itens: document.getElementById("secao-itens"),
  restaurantes: document.getElementById("secao-restaurantes"),
  pedidos: document.getElementById("secao-pedidos"),
};

// Elementos: Cardápio (Itens)
const cartaoFormItem = document.getElementById("cartaoFormItem");
const formItem = document.getElementById("formItem");
const tituloFormItem = document.getElementById("tituloFormItem");
const itemIdEdicao = document.getElementById("itemIdEdicao");
const itemRestaurante = document.getElementById("itemRestaurante");
const itemNome = document.getElementById("itemNome");
const itemPreco = document.getElementById("itemPreco");
const itemDescricao = document.getElementById("itemDescricao");
const itemDisponivel = document.getElementById("itemDisponivel");
const btnSalvarItem = document.getElementById("btnSalvarItem");
const btnCancelarItem = document.getElementById("btnCancelarItem");
const filtroItemRestaurante = document.getElementById("filtroItemRestaurante");
const filtroItemNome = document.getElementById("filtroItemNome");
const btnFiltrarItens = document.getElementById("btnFiltrarItens");
const btnLimparFiltroItens = document.getElementById("btnLimparFiltroItens");
const listaItens = document.getElementById("listaItens");
const vazioItens = document.getElementById("vazioItens");

// Elementos: Restaurantes
const cartaoFormRest = document.getElementById("cartaoFormRest");
const formRestaurante = document.getElementById("formRestaurante");
const tituloFormRest = document.getElementById("tituloFormRest");
const restIdEdicao = document.getElementById("restIdEdicao");
const restNome = document.getElementById("restNome");
const restCategoria = document.getElementById("restCategoria");
const restTaxa = document.getElementById("restTaxa");
const restTempo = document.getElementById("restTempo");
const restAberto = document.getElementById("restAberto");
const btnSalvarRest = document.getElementById("btnSalvarRest");
const btnCancelarRest = document.getElementById("btnCancelarRest");
const filtroRestBusca = document.getElementById("filtroRestBusca");
const filtroRestCategoria = document.getElementById("filtroRestCategoria");
const filtroRestAberto = document.getElementById("filtroRestAberto");
const btnFiltrarRest = document.getElementById("btnFiltrarRest");
const btnLimparFiltroRest = document.getElementById("btnLimparFiltroRest");
const listaRestaurantes = document.getElementById("listaRestaurantes");
const vazioRest = document.getElementById("vazioRest");

// Elementos: Pedidos
const formPedido = document.getElementById("formPedido");
const pedidoCliente = document.getElementById("pedidoCliente");
const pedidoRestaurante = document.getElementById("pedidoRestaurante");
const pedidoItem = document.getElementById("pedidoItem");
const pedidoQuantidade = document.getElementById("pedidoQuantidade");
const filtroPedidoStatus = document.getElementById("filtroPedidoStatus");
const filtroPedidoRestaurante = document.getElementById(
  "filtroPedidoRestaurante",
);
const btnFiltrarPedidos = document.getElementById("btnFiltrarPedidos");
const btnLimparFiltroPedidos = document.getElementById(
  "btnLimparFiltroPedidos",
);
const tituloListaPedidos = document.getElementById("tituloListaPedidos");
const listaPedidos = document.getElementById("listaPedidos");
const vazioPedidos = document.getElementById("vazioPedidos");

// Função centralizada de fetch com credentials: 'include' em TODAS as requisições
async function requisitar(caminho, opcoes = {}) {
  const resposta = await fetch(API + caminho, {
    credentials: "include",
    ...opcoes,
  });

  if (resposta.status === 204) {
    return null;
  }

  let dados = null;
  try {
    dados = await resposta.json();
  } catch (e) {
    dados = null;
  }

  if (!resposta.ok) {
    const erro = new Error(
      (dados && dados.erro) || `Erro HTTP ${resposta.status}`,
    );
    erro.status = resposta.status;
    throw erro;
  }

  return dados;
}

function formatarReais(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function exibirMensagem(texto, tipo = "") {
  mensagemGlobal.textContent = texto;
  mensagemGlobal.className = "mensagem";
  if (tipo) mensagemGlobal.classList.add(tipo);
}

function preencherSelect(selectEl, lista, textoPadrao, obterRotulo) {
  const valorAnterior = selectEl.value;
  selectEl.textContent = "";

  const optPadrao = document.createElement("option");
  optPadrao.value = "";
  optPadrao.textContent = textoPadrao;
  selectEl.appendChild(optPadrao);

  for (const item of lista) {
    const opt = document.createElement("option");
    opt.value = item.id;
    opt.textContent = obterRotulo(item);
    selectEl.appendChild(opt);
  }

  if (valorAnterior) selectEl.value = valorAnterior;
}

function ativarAba(nomeAba) {
  for (const b of botoesAba) {
    b.classList.toggle("ativa", b.dataset.aba === nomeAba);
  }
  for (const chave in secoes) {
    secoes[chave].classList.toggle("oculto", chave !== nomeAba);
  }
}

for (const botao of botoesAba) {
  botao.addEventListener("click", () => {
    ativarAba(botao.dataset.aba);
    exibirMensagem("");
  });
}

// ============================================================================
// AUTENTICAÇÃO E ATUALIZAÇÃO DA INTERFACE POR PAPEL
// ============================================================================
function aplicarInterfacePorPapel(usuario) {
  usuarioAtual = usuario;
  const logado = Boolean(usuario);
  const ehAdmin = logado && usuario.papel === "admin";

  painelAuth.classList.toggle("oculto", logado);
  barraUsuario.classList.toggle("oculto", !logado);

  if (logado) {
    usuarioEmail.textContent = usuario.email;
    usuarioPapel.textContent = usuario.papel;
  } else {
    usuarioEmail.textContent = "";
    usuarioPapel.textContent = "";
  }

  // Formulários de cadastro/edição e aba de pedidos só aparecem para quem está logado
  cartaoFormItem.classList.toggle("oculto", !logado);
  cartaoFormRest.classList.toggle("oculto", !logado);
  abaPedidos.classList.toggle("oculto", !logado);

  if (!logado) {
    resetarFormItem();
    resetarFormRest();
    if (!secoes.pedidos.classList.contains("oculto")) {
      ativarAba("itens");
    }
    listaPedidos.textContent = "";
  } else {
    tituloListaPedidos.textContent = ehAdmin
      ? "Todos os pedidos (visão administrador)"
      : "Meus pedidos";
  }
}

async function verificarSessao() {
  try {
    const usuario = await requisitar("/auth/me");
    aplicarInterfacePorPapel(usuario);
  } catch (erro) {
    // 401 significa apenas que não há sessão ativa
    aplicarInterfacePorPapel(null);
    if (!erro.status) {
      exibirMensagem(
        "Não foi possível conectar à API em http://localhost:3000. Abra o front-end por http://localhost:5500 e verifique se o servidor está rodando.",
        "erro",
      );
    }
  }
}

formLogin.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const usuario = await requisitar("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: loginEmail.value,
        senha: loginSenha.value,
      }),
    });
    formLogin.reset();
    aplicarInterfacePorPapel(usuario);
    exibirMensagem(
      `Bem-vindo(a), ${usuario.email} (${usuario.papel})!`,
      "sucesso",
    );
    await recarregarDadosTela();
  } catch (erro) {
    exibirMensagem(erro.message || "Erro ao fazer login.", "erro");
  }
});

formCadastro.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const novo = await requisitar("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: cadEmail.value,
        senha: cadSenha.value,
      }),
    });
    loginEmail.value = novo.email;
    formCadastro.reset();
    exibirMensagem(
      `Conta "${novo.email}" criada com papel "${novo.papel}". Agora faça login ao lado!`,
      "sucesso",
    );
  } catch (erro) {
    exibirMensagem(erro.message || "Erro ao cadastrar usuário.", "erro");
  }
});

btnSair.addEventListener("click", async () => {
  try {
    await requisitar("/auth/logout", { method: "POST" });
    aplicarInterfacePorPapel(null);
    exibirMensagem("Sessão encerrada com sucesso.", "sucesso");
    await recarregarDadosTela();
  } catch (erro) {
    exibirMensagem(erro.message || "Erro ao encerrar sessão.", "erro");
  }
});

// ============================================================================
// CARREGAMENTO DOS SELECTS DE APOIO (RESTAURANTES E CLIENTES)
// ============================================================================
async function carregarSelectsDeApoio() {
  try {
    const [restaurantes, clientes] = await Promise.all([
      requisitar("/restaurantes"),
      requisitar("/clientes"),
    ]);

    preencherSelect(
      itemRestaurante,
      restaurantes,
      "Selecione um restaurante...",
      (r) => `${r.nome} (${r.aberto ? "Aberto" : "Fechado"})`,
    );
    preencherSelect(
      filtroItemRestaurante,
      restaurantes,
      "Todos os restaurantes",
      (r) => r.nome,
    );
    preencherSelect(
      pedidoRestaurante,
      restaurantes,
      "Selecione o restaurante...",
      (r) => `${r.nome} (${r.aberto ? "Aberto" : "Fechado"})`,
    );
    preencherSelect(
      filtroPedidoRestaurante,
      restaurantes,
      "Todos os restaurantes",
      (r) => r.nome,
    );
    preencherSelect(
      pedidoCliente,
      clientes,
      "Selecione o cliente...",
      (c) => `${c.nome} — ${c.telefone}`,
    );
  } catch (erro) {
    exibirMensagem(
      erro.message || "Não foi possível carregar os dados iniciais.",
      "erro",
    );
  }
}

// ============================================================================
// SEÇÃO 1: CARDÁPIO (ITENS)
// ============================================================================
function resetarFormItem() {
  formItem.reset();
  itemIdEdicao.value = "";
  itemDisponivel.checked = true;
  tituloFormItem.textContent = "Novo item do cardápio";
  btnSalvarItem.textContent = "Cadastrar item";
  btnCancelarItem.classList.add("oculto");
}

function iniciarEdicaoItem(item) {
  itemIdEdicao.value = item.id;
  itemRestaurante.value = item.restauranteId;
  itemNome.value = item.nome;
  itemPreco.value = item.preco;
  itemDescricao.value = item.descricao;
  itemDisponivel.checked = item.disponivel;
  tituloFormItem.textContent = `Editando item #${item.id}`;
  btnSalvarItem.textContent = "Salvar alterações";
  btnCancelarItem.classList.remove("oculto");
  itemNome.focus();
}

function criarCardItem(item) {
  const li = document.createElement("li");
  li.classList.add("item-card");

  const divInfo = document.createElement("div");
  divInfo.classList.add("info-card");

  const divCab = document.createElement("div");
  divCab.classList.add("cabecalho-item");

  const strong = document.createElement("strong");
  strong.textContent = item.nome;

  const badgeRest = document.createElement("span");
  badgeRest.classList.add("badge");
  badgeRest.textContent = item.restaurante;

  const badgeDisp = document.createElement("span");
  badgeDisp.classList.add("badge", item.disponivel ? "ok" : "off");
  badgeDisp.textContent = item.disponivel ? "Disponível" : "Indisponível";

  divCab.appendChild(strong);
  divCab.appendChild(badgeRest);
  divCab.appendChild(badgeDisp);

  const detalhes = document.createElement("div");
  detalhes.classList.add("detalhes-item");
  const textoDesc = item.descricao ? ` — ${item.descricao}` : "";
  detalhes.textContent = `${formatarReais(item.preco)}${textoDesc}`;

  divInfo.appendChild(divCab);
  divInfo.appendChild(detalhes);
  li.appendChild(divInfo);

  // Botão Editar aparece para qualquer logado; Excluir aparece somente para admin
  if (usuarioAtual) {
    const divAcoes = document.createElement("div");
    divAcoes.classList.add("acoes-item");

    const btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.classList.add("btn-acao");
    btnEditar.textContent = "Editar";
    btnEditar.addEventListener("click", () => iniciarEdicaoItem(item));
    divAcoes.appendChild(btnEditar);

    if (usuarioAtual.papel === "admin") {
      const btnExcluir = document.createElement("button");
      btnExcluir.type = "button";
      btnExcluir.classList.add("btn-excluir");
      btnExcluir.textContent = "Excluir";
      btnExcluir.addEventListener("click", () => excluirItem(item.id));
      divAcoes.appendChild(btnExcluir);
    }

    li.appendChild(divAcoes);
  }

  return li;
}

async function carregarItens() {
  const params = new URLSearchParams();
  if (filtroItemRestaurante.value)
    params.set("restauranteId", filtroItemRestaurante.value);
  if (filtroItemNome.value.trim())
    params.set("nome", filtroItemNome.value.trim());

  const query = params.toString();
  const caminho = query ? `/itens?${query}` : "/itens";

  try {
    const dados = await requisitar(caminho);
    listaItens.textContent = "";
    for (const item of dados) {
      listaItens.appendChild(criarCardItem(item));
    }
    vazioItens.classList.toggle("oculto", dados.length > 0);
  } catch (erro) {
    exibirMensagem(erro.message || "Erro ao carregar cardápio.", "erro");
  }
}

async function excluirItem(id) {
  try {
    await requisitar(`/itens/${id}`, { method: "DELETE" });
    exibirMensagem("Item excluído com sucesso.", "sucesso");
    if (Number(itemIdEdicao.value) === id) resetarFormItem();
    carregarItens();
  } catch (erro) {
    exibirMensagem(erro.message || "Não foi possível excluir o item.", "erro");
  }
}

formItem.addEventListener("submit", async (e) => {
  e.preventDefault();
  const idEditando = itemIdEdicao.value;
  const payload = {
    restauranteId: itemRestaurante.value ? Number(itemRestaurante.value) : null,
    nome: itemNome.value,
    descricao: itemDescricao.value,
    preco: itemPreco.value.trim() === "" ? null : Number(itemPreco.value),
    disponivel: itemDisponivel.checked,
  };

  const caminho = idEditando ? `/itens/${idEditando}` : "/itens";
  const metodo = idEditando ? "PUT" : "POST";

  try {
    const corpo = await requisitar(caminho, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    exibirMensagem(
      idEditando
        ? `Item "${corpo.nome}" atualizado!`
        : `Item "${corpo.nome}" cadastrado!`,
      "sucesso",
    );
    resetarFormItem();
    carregarItens();
  } catch (erro) {
    exibirMensagem(erro.message || "Erro ao salvar item.", "erro");
  }
});

btnCancelarItem.addEventListener("click", resetarFormItem);
btnFiltrarItens.addEventListener("click", carregarItens);
btnLimparFiltroItens.addEventListener("click", () => {
  filtroItemRestaurante.value = "";
  filtroItemNome.value = "";
  exibirMensagem("");
  carregarItens();
});

// ============================================================================
// SEÇÃO 2: RESTAURANTES
// ============================================================================
function resetarFormRest() {
  formRestaurante.reset();
  restIdEdicao.value = "";
  restAberto.checked = true;
  tituloFormRest.textContent = "Novo restaurante";
  btnSalvarRest.textContent = "Cadastrar restaurante";
  btnCancelarRest.classList.add("oculto");
}

function iniciarEdicaoRest(rest) {
  restIdEdicao.value = rest.id;
  restNome.value = rest.nome;
  restCategoria.value = rest.categoria;
  restTaxa.value = rest.taxaEntrega;
  restTempo.value = rest.tempoMedioMin;
  restAberto.checked = rest.aberto;
  tituloFormRest.textContent = `Editando restaurante #${rest.id}`;
  btnSalvarRest.textContent = "Salvar alterações";
  btnCancelarRest.classList.remove("oculto");
  restNome.focus();
}

function criarCardRestaurante(rest) {
  const li = document.createElement("li");
  li.classList.add("item-card");

  const divInfo = document.createElement("div");
  divInfo.classList.add("info-card");

  const divCab = document.createElement("div");
  divCab.classList.add("cabecalho-item");

  const strong = document.createElement("strong");
  strong.textContent = rest.nome;

  const badgeCat = document.createElement("span");
  badgeCat.classList.add("badge");
  badgeCat.textContent = rest.categoria;

  const badgeStatus = document.createElement("span");
  badgeStatus.classList.add("badge", rest.aberto ? "ok" : "off");
  badgeStatus.textContent = rest.aberto ? "Aberto" : "Fechado";

  divCab.appendChild(strong);
  divCab.appendChild(badgeCat);
  divCab.appendChild(badgeStatus);

  const detalhes = document.createElement("div");
  detalhes.classList.add("detalhes-item");
  const taxaTxt =
    rest.taxaEntrega === 0 ? "Entrega grátis" : formatarReais(rest.taxaEntrega);
  detalhes.textContent = `Taxa: ${taxaTxt} • Tempo médio: ${rest.tempoMedioMin} min`;

  divInfo.appendChild(divCab);
  divInfo.appendChild(detalhes);
  li.appendChild(divInfo);

  if (usuarioAtual) {
    const divAcoes = document.createElement("div");
    divAcoes.classList.add("acoes-item");

    const btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.classList.add("btn-acao");
    btnEditar.textContent = "Editar";
    btnEditar.addEventListener("click", () => iniciarEdicaoRest(rest));
    divAcoes.appendChild(btnEditar);

    if (usuarioAtual.papel === "admin") {
      const btnExcluir = document.createElement("button");
      btnExcluir.type = "button";
      btnExcluir.classList.add("btn-excluir");
      btnExcluir.textContent = "Excluir";
      btnExcluir.addEventListener("click", () => excluirRestaurante(rest.id));
      divAcoes.appendChild(btnExcluir);
    }

    li.appendChild(divAcoes);
  }

  return li;
}

async function carregarRestaurantes() {
  const params = new URLSearchParams();
  if (filtroRestBusca.value.trim())
    params.set("busca", filtroRestBusca.value.trim());
  if (filtroRestCategoria.value)
    params.set("categoria", filtroRestCategoria.value);
  if (filtroRestAberto.value) params.set("aberto", filtroRestAberto.value);

  const query = params.toString();
  const caminho = query ? `/restaurantes?${query}` : "/restaurantes";

  try {
    const dados = await requisitar(caminho);
    listaRestaurantes.textContent = "";
    for (const r of dados) {
      listaRestaurantes.appendChild(criarCardRestaurante(r));
    }
    vazioRest.classList.toggle("oculto", dados.length > 0);
  } catch (erro) {
    exibirMensagem(erro.message || "Erro ao carregar restaurantes.", "erro");
  }
}

async function excluirRestaurante(id) {
  try {
    await requisitar(`/restaurantes/${id}`, { method: "DELETE" });
    exibirMensagem("Restaurante excluído com sucesso.", "sucesso");
    if (Number(restIdEdicao.value) === id) resetarFormRest();
    await carregarSelectsDeApoio();
    carregarRestaurantes();
  } catch (erro) {
    exibirMensagem(
      erro.message || "Não foi possível excluir restaurante.",
      "erro",
    );
  }
}

formRestaurante.addEventListener("submit", async (e) => {
  e.preventDefault();
  const idEditando = restIdEdicao.value;
  const payload = {
    nome: restNome.value,
    categoria: restCategoria.value,
    aberto: restAberto.checked,
    taxaEntrega: restTaxa.value.trim() === "" ? null : Number(restTaxa.value),
    tempoMedioMin:
      restTempo.value.trim() === "" ? null : Number(restTempo.value),
  };

  const caminho = idEditando ? `/restaurantes/${idEditando}` : "/restaurantes";
  const metodo = idEditando ? "PUT" : "POST";

  try {
    const corpo = await requisitar(caminho, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    exibirMensagem(
      idEditando
        ? `Restaurante "${corpo.nome}" atualizado!`
        : `Restaurante "${corpo.nome}" cadastrado!`,
      "sucesso",
    );
    resetarFormRest();
    await carregarSelectsDeApoio();
    carregarRestaurantes();
    carregarItens();
  } catch (erro) {
    exibirMensagem(erro.message || "Erro ao salvar restaurante.", "erro");
  }
});

btnCancelarRest.addEventListener("click", resetarFormRest);
btnFiltrarRest.addEventListener("click", carregarRestaurantes);
btnLimparFiltroRest.addEventListener("click", () => {
  filtroRestBusca.value = "";
  filtroRestCategoria.value = "";
  filtroRestAberto.value = "";
  exibirMensagem("");
  carregarRestaurantes();
});

// ============================================================================
// SEÇÃO 3: PEDIDOS (LOGADO VÊ SEUS PEDIDOS; ADMIN AVANÇA STATUS)
// ============================================================================
pedidoRestaurante.addEventListener("change", async () => {
  const restId = pedidoRestaurante.value;
  if (!restId) {
    preencherSelect(
      pedidoItem,
      [],
      "Escolha um restaurante primeiro...",
      () => "",
    );
    return;
  }
  try {
    const itens = await requisitar(`/restaurantes/${restId}/itens`);
    preencherSelect(
      pedidoItem,
      itens,
      "Selecione o item do cardápio...",
      (i) =>
        `${i.nome} — ${formatarReais(i.preco)}${i.disponivel ? "" : " (Indisponível)"}`,
    );
  } catch (erro) {
    exibirMensagem(
      erro.message || "Erro ao carregar itens do restaurante.",
      "erro",
    );
  }
});

function criarCardPedido(pedido) {
  const li = document.createElement("li");
  li.classList.add("item-card");

  const divInfo = document.createElement("div");
  divInfo.classList.add("info-card");

  const divCab = document.createElement("div");
  divCab.classList.add("cabecalho-item");

  const strong = document.createElement("strong");
  strong.textContent = `Pedido #${pedido.id} — ${pedido.restaurante}`;

  const badgeStatus = document.createElement("span");
  badgeStatus.classList.add("badge", "status");
  badgeStatus.textContent = pedido.status;

  divCab.appendChild(strong);
  divCab.appendChild(badgeStatus);

  const resumoItens = pedido.itens
    .map(
      (i) => `${i.quantidade}x ${i.nome} (${formatarReais(i.precoUnitario)})`,
    )
    .join(", ");

  const det1 = document.createElement("div");
  det1.classList.add("detalhes-item");
  det1.textContent = `Cliente: ${pedido.cliente} • Total (com entrega): ${formatarReais(pedido.total)}`;

  const det2 = document.createElement("div");
  det2.classList.add("detalhes-item");
  det2.textContent = `Itens: ${resumoItens}`;

  divInfo.appendChild(divCab);
  divInfo.appendChild(det1);
  divInfo.appendChild(det2);
  li.appendChild(divInfo);

  // Somente admin pode avançar o status do pedido
  const indiceAtual = ORDEM_STATUS.indexOf(pedido.status);
  if (
    usuarioAtual &&
    usuarioAtual.papel === "admin" &&
    indiceAtual >= 0 &&
    indiceAtual < ORDEM_STATUS.length - 1
  ) {
    const divAcoes = document.createElement("div");
    divAcoes.classList.add("acoes-item");

    const proximoStatus = ORDEM_STATUS[indiceAtual + 1];
    const btnAvancar = document.createElement("button");
    btnAvancar.type = "button";
    btnAvancar.classList.add("btn-acao");
    btnAvancar.textContent = `Avançar para "${proximoStatus}"`;
    btnAvancar.addEventListener("click", () =>
      avancarStatusPedido(pedido.id, proximoStatus),
    );
    divAcoes.appendChild(btnAvancar);
    li.appendChild(divAcoes);
  }

  return li;
}

async function carregarPedidos() {
  if (!usuarioAtual) return;

  const params = new URLSearchParams();
  if (filtroPedidoStatus.value) params.set("status", filtroPedidoStatus.value);
  if (filtroPedidoRestaurante.value) {
    params.set("restauranteId", filtroPedidoRestaurante.value);
  }

  const query = params.toString();
  const caminho = query ? `/pedidos?${query}` : "/pedidos";

  try {
    const dados = await requisitar(caminho);
    listaPedidos.textContent = "";
    for (const p of dados) {
      listaPedidos.appendChild(criarCardPedido(p));
    }
    vazioPedidos.classList.toggle("oculto", dados.length > 0);
  } catch (erro) {
    exibirMensagem(erro.message || "Erro ao carregar pedidos.", "erro");
  }
}

async function avancarStatusPedido(id, novoStatus) {
  try {
    const dados = await requisitar(`/pedidos/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: novoStatus }),
    });
    exibirMensagem(
      `Pedido #${id} atualizado para "${dados.status}".`,
      "sucesso",
    );
    carregarPedidos();
  } catch (erro) {
    exibirMensagem(
      erro.message || "Não foi possível atualizar status.",
      "erro",
    );
  }
}

formPedido.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    clienteId: pedidoCliente.value ? Number(pedidoCliente.value) : null,
    restauranteId: pedidoRestaurante.value
      ? Number(pedidoRestaurante.value)
      : null,
    itens: pedidoItem.value
      ? [
          {
            itemId: Number(pedidoItem.value),
            quantidade: Number(pedidoQuantidade.value),
          },
        ]
      : [],
  };

  try {
    const corpo = await requisitar("/pedidos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    exibirMensagem(
      `Pedido #${corpo.id} criado! Total calculado no servidor: ${formatarReais(corpo.total)}.`,
      "sucesso",
    );
    formPedido.reset();
    pedidoQuantidade.value = 1;
    carregarPedidos();
  } catch (erro) {
    exibirMensagem(erro.message || "Erro ao registrar pedido.", "erro");
  }
});

btnFiltrarPedidos.addEventListener("click", carregarPedidos);
btnLimparFiltroPedidos.addEventListener("click", () => {
  filtroPedidoStatus.value = "";
  filtroPedidoRestaurante.value = "";
  exibirMensagem("");
  carregarPedidos();
});

// ============================================================================
// INICIALIZAÇÃO
// ============================================================================
async function recarregarDadosTela() {
  await carregarSelectsDeApoio();
  const promessas = [carregarItens(), carregarRestaurantes()];
  if (usuarioAtual) {
    promessas.push(carregarPedidos());
  }
  await Promise.all(promessas);
}

async function iniciar() {
  await verificarSessao();
  await recarregarDadosTela();
}

iniciar();
