const API = "http://localhost:3000";

const ORDEM_STATUS = [
  "recebido",
  "em preparo",
  "saiu para entrega",
  "entregue",
];

const mensagemGlobal = document.getElementById("mensagemGlobal");

// Navegação por abas
const botoesAba = document.querySelectorAll(".aba");
const secoes = {
  itens: document.getElementById("secao-itens"),
  restaurantes: document.getElementById("secao-restaurantes"),
  pedidos: document.getElementById("secao-pedidos"),
};

// Elementos: Cardápio (Itens)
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
const listaPedidos = document.getElementById("listaPedidos");
const vazioPedidos = document.getElementById("vazioPedidos");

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

// ============================================================================
// NAVEGAÇÃO POR ABAS
// ============================================================================
for (const botao of botoesAba) {
  botao.addEventListener("click", () => {
    const alvo = botao.dataset.aba;
    for (const b of botoesAba) b.classList.toggle("ativa", b === botao);
    for (const chave in secoes) {
      secoes[chave].classList.toggle("oculto", chave !== alvo);
    }
    exibirMensagem("");
  });
}

// ============================================================================
// CARREGAMENTO DOS SELECTS DE APOIO (RESTAURANTES E CLIENTES)
// ============================================================================
async function carregarSelectsDeApoio() {
  try {
    const [respRest, respCli] = await Promise.all([
      fetch(`${API}/restaurantes`),
      fetch(`${API}/clientes`),
    ]);

    const restaurantes = await respRest.json();
    const clientes = await respCli.json();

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
      "Não foi possível conectar à API em http://localhost:3000. O servidor está rodando?",
      "erro",
    );
  }
}

// ============================================================================
// SEÇÃO 1: CARDÁPIO (ITENS) - LISTAR, CADASTRAR, EDITAR, EXCLUIR E FILTRAR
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

  const divAcoes = document.createElement("div");
  divAcoes.classList.add("acoes-item");

  const btnEditar = document.createElement("button");
  btnEditar.type = "button";
  btnEditar.classList.add("btn-acao");
  btnEditar.textContent = "Editar";
  btnEditar.addEventListener("click", () => iniciarEdicaoItem(item));

  const btnExcluir = document.createElement("button");
  btnExcluir.type = "button";
  btnExcluir.classList.add("btn-excluir");
  btnExcluir.textContent = "Excluir";
  btnExcluir.addEventListener("click", () => excluirItem(item.id));

  divAcoes.appendChild(btnEditar);
  divAcoes.appendChild(btnExcluir);

  li.appendChild(divInfo);
  li.appendChild(divAcoes);
  return li;
}

async function carregarItens() {
  const params = new URLSearchParams();
  if (filtroItemRestaurante.value)
    params.set("restauranteId", filtroItemRestaurante.value);
  if (filtroItemNome.value.trim())
    params.set("nome", filtroItemNome.value.trim());

  const query = params.toString();
  const url = query ? `${API}/itens?${query}` : `${API}/itens`;

  try {
    const resp = await fetch(url);
    const dados = await resp.json();

    if (!resp.ok) {
      exibirMensagem(dados.erro || "Erro ao listar itens.", "erro");
      return;
    }

    listaItens.textContent = "";
    for (const item of dados) {
      listaItens.appendChild(criarCardItem(item));
    }
    vazioItens.classList.toggle("oculto", dados.length > 0);
  } catch (erro) {
    exibirMensagem("Erro de conexão ao carregar cardápio.", "erro");
  }
}

async function excluirItem(id) {
  try {
    const resp = await fetch(`${API}/itens/${id}`, { method: "DELETE" });
    if (!resp.ok) {
      const dados = await resp.json();
      exibirMensagem(dados.erro || "Não foi possível excluir o item.", "erro");
      return;
    }
    exibirMensagem("Item excluído com sucesso.", "sucesso");
    if (Number(itemIdEdicao.value) === id) resetarFormItem();
    carregarItens();
  } catch (erro) {
    exibirMensagem("Erro de conexão ao excluir item.", "erro");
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

  const url = idEditando ? `${API}/itens/${idEditando}` : `${API}/itens`;
  const metodo = idEditando ? "PUT" : "POST";

  try {
    const resp = await fetch(url, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const corpo = await resp.json();

    if (!resp.ok) {
      exibirMensagem(corpo.erro || "Erro ao salvar item.", "erro");
      return;
    }

    exibirMensagem(
      idEditando
        ? `Item "${corpo.nome}" atualizado!`
        : `Item "${corpo.nome}" cadastrado!`,
      "sucesso",
    );
    resetarFormItem();
    carregarItens();
  } catch (erro) {
    exibirMensagem("Erro de conexão ao salvar item.", "erro");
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
// SEÇÃO 2: RESTAURANTES - LISTAR, CADASTRAR, EDITAR, EXCLUIR E FILTRAR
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

  const divAcoes = document.createElement("div");
  divAcoes.classList.add("acoes-item");

  const btnEditar = document.createElement("button");
  btnEditar.type = "button";
  btnEditar.classList.add("btn-acao");
  btnEditar.textContent = "Editar";
  btnEditar.addEventListener("click", () => iniciarEdicaoRest(rest));

  const btnExcluir = document.createElement("button");
  btnExcluir.type = "button";
  btnExcluir.classList.add("btn-excluir");
  btnExcluir.textContent = "Excluir";
  btnExcluir.addEventListener("click", () => excluirRestaurante(rest.id));

  divAcoes.appendChild(btnEditar);
  divAcoes.appendChild(btnExcluir);

  li.appendChild(divInfo);
  li.appendChild(divAcoes);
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
  const url = query ? `${API}/restaurantes?${query}` : `${API}/restaurantes`;

  try {
    const resp = await fetch(url);
    const dados = await resp.json();

    if (!resp.ok) {
      exibirMensagem(dados.erro || "Erro ao carregar restaurantes.", "erro");
      return;
    }

    listaRestaurantes.textContent = "";
    for (const r of dados) {
      listaRestaurantes.appendChild(criarCardRestaurante(r));
    }
    vazioRest.classList.toggle("oculto", dados.length > 0);
  } catch (erro) {
    exibirMensagem("Erro de conexão ao carregar restaurantes.", "erro");
  }
}

async function excluirRestaurante(id) {
  try {
    const resp = await fetch(`${API}/restaurantes/${id}`, { method: "DELETE" });
    if (!resp.ok) {
      const dados = await resp.json();
      exibirMensagem(
        dados.erro || "Não foi possível excluir restaurante.",
        "erro",
      );
      return;
    }
    exibirMensagem("Restaurante excluído com sucesso.", "sucesso");
    if (Number(restIdEdicao.value) === id) resetarFormRest();
    await carregarSelectsDeApoio();
    carregarRestaurantes();
  } catch (erro) {
    exibirMensagem("Erro de conexão ao excluir restaurante.", "erro");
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

  const url = idEditando
    ? `${API}/restaurantes/${idEditando}`
    : `${API}/restaurantes`;
  const metodo = idEditando ? "PUT" : "POST";

  try {
    const resp = await fetch(url, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const corpo = await resp.json();

    if (!resp.ok) {
      exibirMensagem(corpo.erro || "Erro ao salvar restaurante.", "erro");
      return;
    }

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
    exibirMensagem("Erro de conexão ao salvar restaurante.", "erro");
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
// SEÇÃO 3: PEDIDOS - CRIAR, FILTRAR (?status= & ?restauranteId=) E AVANÇAR STATUS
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
    const resp = await fetch(`${API}/restaurantes/${restId}/itens`);
    const itens = await resp.json();
    preencherSelect(
      pedidoItem,
      itens,
      "Selecione o item do cardápio...",
      (i) =>
        `${i.nome} — ${formatarReais(i.preco)}${i.disponivel ? "" : " (Indisponível)"}`,
    );
  } catch (erro) {
    exibirMensagem("Erro ao carregar itens do restaurante.", "erro");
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

  const divAcoes = document.createElement("div");
  divAcoes.classList.add("acoes-item");

  const indiceAtual = ORDEM_STATUS.indexOf(pedido.status);
  if (indiceAtual >= 0 && indiceAtual < ORDEM_STATUS.length - 1) {
    const proximoStatus = ORDEM_STATUS[indiceAtual + 1];
    const btnAvancar = document.createElement("button");
    btnAvancar.type = "button";
    btnAvancar.classList.add("btn-acao");
    btnAvancar.textContent = `Avançar para "${proximoStatus}"`;
    btnAvancar.addEventListener("click", () =>
      avancarStatusPedido(pedido.id, proximoStatus),
    );
    divAcoes.appendChild(btnAvancar);
  }

  li.appendChild(divInfo);
  li.appendChild(divAcoes);
  return li;
}

async function carregarPedidos() {
  const params = new URLSearchParams();
  if (filtroPedidoStatus.value) params.set("status", filtroPedidoStatus.value);
  if (filtroPedidoRestaurante.value) {
    params.set("restauranteId", filtroPedidoRestaurante.value);
  }

  const query = params.toString();
  const url = query ? `${API}/pedidos?${query}` : `${API}/pedidos`;

  try {
    const resp = await fetch(url);
    const dados = await resp.json();

    if (!resp.ok) {
      exibirMensagem(dados.erro || "Erro ao carregar pedidos.", "erro");
      return;
    }

    listaPedidos.textContent = "";
    for (const p of dados) {
      listaPedidos.appendChild(criarCardPedido(p));
    }
    vazioPedidos.classList.toggle("oculto", dados.length > 0);
  } catch (erro) {
    exibirMensagem("Erro de conexão ao carregar pedidos.", "erro");
  }
}

async function avancarStatusPedido(id, novoStatus) {
  try {
    const resp = await fetch(`${API}/pedidos/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: novoStatus }),
    });
    const dados = await resp.json();
    if (!resp.ok) {
      exibirMensagem(
        dados.erro || "Não foi possível atualizar status.",
        "erro",
      );
      return;
    }
    exibirMensagem(
      `Pedido #${id} atualizado para "${dados.status}".`,
      "sucesso",
    );
    carregarPedidos();
  } catch (erro) {
    exibirMensagem("Erro de conexão ao atualizar status.", "erro");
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
    const resp = await fetch(`${API}/pedidos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const corpo = await resp.json();
    if (!resp.ok) {
      exibirMensagem(corpo.erro || "Erro ao registrar pedido.", "erro");
      return;
    }
    exibirMensagem(
      `Pedido #${corpo.id} criado! Total calculado no servidor: ${formatarReais(corpo.total)}.`,
      "sucesso",
    );
    formPedido.reset();
    pedidoQuantidade.value = 1;
    carregarPedidos();
  } catch (erro) {
    exibirMensagem("Erro de conexão ao registrar pedido.", "erro");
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
async function iniciar() {
  await carregarSelectsDeApoio();
  await Promise.all([
    carregarItens(),
    carregarRestaurantes(),
    carregarPedidos(),
  ]);
}

iniciar();
