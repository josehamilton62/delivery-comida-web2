const API = "/restaurantes";

const formRestaurante = document.getElementById("formRestaurante");
const campoNome = document.getElementById("nome");
const campoCategoria = document.getElementById("categoria");
const campoTaxaEntrega = document.getElementById("taxaEntrega");
const campoTempoMedioMin = document.getElementById("tempoMedioMin");
const campoAberto = document.getElementById("aberto");
const mensagem = document.getElementById("mensagem");
const listaRestaurantes = document.getElementById("listaRestaurantes");
const vazio = document.getElementById("vazio");

const filtroBusca = document.getElementById("filtroBusca");
const filtroCategoria = document.getElementById("filtroCategoria");
const filtroAberto = document.getElementById("filtroAberto");
const filtroTempoMax = document.getElementById("filtroTempoMax");
const btnFiltrar = document.getElementById("btnFiltrar");
const btnLimparFiltros = document.getElementById("btnLimparFiltros");

function formatarReais(valor) {
  if (valor === 0) return "Entrega grátis";
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function exibirMensagem(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = "mensagem";
  if (tipo) {
    mensagem.classList.add(tipo);
  }
}

// Monta a URL com os filtros preenchidos
function montarUrlConsulta() {
  const params = new URLSearchParams();
  if (filtroBusca.value.trim() !== "")
    params.set("busca", filtroBusca.value.trim());
  if (filtroCategoria.value !== "")
    params.set("categoria", filtroCategoria.value);
  if (filtroAberto.value !== "") params.set("aberto", filtroAberto.value);
  if (filtroTempoMax.value.trim() !== "")
    params.set("tempoMax", filtroTempoMax.value.trim());

  const query = params.toString();
  return query ? `${API}?${query}` : API;
}

// Cria o item da lista de forma segura usando createElement e textContent (sem innerHTML)
function criarItemLista(restaurante) {
  const li = document.createElement("li");
  li.classList.add("item-restaurante");

  const divInfo = document.createElement("div");
  divInfo.classList.add("info-restaurante");

  const divCabecalho = document.createElement("div");
  divCabecalho.classList.add("cabecalho-item");

  const strongNome = document.createElement("strong");
  strongNome.textContent = restaurante.nome;

  const badgeCat = document.createElement("span");
  badgeCat.classList.add("badge");
  badgeCat.textContent = restaurante.categoria;

  const badgeStatus = document.createElement("span");
  badgeStatus.classList.add("badge", restaurante.aberto ? "aberto" : "fechado");
  badgeStatus.textContent = restaurante.aberto ? "Aberto" : "Fechado";

  divCabecalho.appendChild(strongNome);
  divCabecalho.appendChild(badgeCat);
  divCabecalho.appendChild(badgeStatus);

  const divDetalhes = document.createElement("div");
  divDetalhes.classList.add("detalhes-item");
  divDetalhes.textContent = `Taxa: ${formatarReais(restaurante.taxaEntrega)} • Tempo médio: ${restaurante.tempoMedioMin} min`;

  divInfo.appendChild(divCabecalho);
  divInfo.appendChild(divDetalhes);

  // Botões bônus: alternar aberto/fechado (PATCH) e remover (DELETE)
  const divAcoes = document.createElement("div");
  divAcoes.classList.add("acoes-item");

  const btnStatus = document.createElement("button");
  btnStatus.type = "button";
  btnStatus.classList.add("btn-status");
  btnStatus.textContent = restaurante.aberto ? "Fechar" : "Abrir";
  btnStatus.addEventListener("click", () => {
    alternarStatus(restaurante.id, !restaurante.aberto);
  });

  const btnExcluir = document.createElement("button");
  btnExcluir.type = "button";
  btnExcluir.classList.add("btn-excluir");
  btnExcluir.textContent = "Excluir";
  btnExcluir.addEventListener("click", () => {
    excluirRestaurante(restaurante.id);
  });

  divAcoes.appendChild(btnStatus);
  divAcoes.appendChild(btnExcluir);

  li.appendChild(divInfo);
  li.appendChild(divAcoes);
  return li;
}

async function carregarRestaurantes() {
  try {
    const resposta = await fetch(montarUrlConsulta());
    const dados = await resposta.json();

    if (!resposta.ok) {
      exibirMensagem(dados.erro || "Erro ao consultar restaurantes.", "erro");
      return;
    }

    listaRestaurantes.textContent = "";
    for (const item of dados) {
      listaRestaurantes.appendChild(criarItemLista(item));
    }

    vazio.classList.toggle("oculto", dados.length > 0);
  } catch (erro) {
    exibirMensagem("Não foi possível conectar ao servidor da API.", "erro");
  }
}

async function alternarStatus(id, novoStatus) {
  try {
    const resposta = await fetch(`${API}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ aberto: novoStatus }),
    });

    if (!resposta.ok) {
      const erro = await resposta.json();
      exibirMensagem(erro.erro || "Erro ao atualizar status.", "erro");
      return;
    }

    exibirMensagem("Status do restaurante atualizado!", "sucesso");
    carregarRestaurantes();
  } catch (erro) {
    exibirMensagem("Erro de conexão ao atualizar status.", "erro");
  }
}

async function excluirRestaurante(id) {
  try {
    const resposta = await fetch(`${API}/${id}`, { method: "DELETE" });

    if (!resposta.ok) {
      const erro = await resposta.json();
      exibirMensagem(erro.erro || "Erro ao excluir restaurante.", "erro");
      return;
    }

    exibirMensagem("Restaurante removido com sucesso.", "sucesso");
    carregarRestaurantes();
  } catch (erro) {
    exibirMensagem("Erro de conexão ao excluir restaurante.", "erro");
  }
}

formRestaurante.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const textoTaxa = campoTaxaEntrega.value.trim();
  const textoTempo = campoTempoMedioMin.value.trim();

  // Envia os valores para que o servidor valide (envia null/string se vazio para testar 400 do servidor)
  const payload = {
    nome: campoNome.value,
    categoria: campoCategoria.value,
    aberto: campoAberto.checked,
    taxaEntrega: textoTaxa === "" ? null : Number(textoTaxa),
    tempoMedioMin: textoTempo === "" ? null : Number(textoTempo),
  };

  try {
    const resposta = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const corpo = await resposta.json();

    if (!resposta.ok) {
      exibirMensagem(corpo.erro || "Erro ao cadastrar restaurante.", "erro");
      return;
    }

    exibirMensagem(
      `Restaurante "${corpo.nome}" cadastrado com sucesso!`,
      "sucesso",
    );
    formRestaurante.reset();
    campoAberto.checked = true;
    campoNome.focus();
    carregarRestaurantes();
  } catch (erro) {
    exibirMensagem("Erro de conexão ao enviar cadastro.", "erro");
  }
});

btnFiltrar.addEventListener("click", carregarRestaurantes);

btnLimparFiltros.addEventListener("click", () => {
  filtroBusca.value = "";
  filtroCategoria.value = "";
  filtroAberto.value = "";
  filtroTempoMax.value = "";
  exibirMensagem("", "");
  carregarRestaurantes();
});

carregarRestaurantes();
