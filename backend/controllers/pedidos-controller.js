const PedidoModel = require("../models/pedido-model");
const ClienteModel = require("../models/cliente-model");
const RestauranteModel = require("../models/restaurante-model");
const ItemModel = require("../models/item-model");

const ORDEM_STATUS = [
  "recebido",
  "em preparo",
  "saiu para entrega",
  "entregue",
];

function lerId(valor) {
  const texto = String(valor ?? "").trim();
  const id = Number(texto);
  return texto !== "" && Number.isInteger(id) && id > 0 ? id : null;
}

function listarPedidos(req, res) {
  const filtros = {};

  // Regra do Tema 2: cliente (user) vê apenas os próprios pedidos; admin vê todos
  if (req.session.usuario.papel !== "admin") {
    filtros.usuarioId = req.session.usuario.id;
  }

  if (req.query.status && req.query.status.trim() !== "") {
    const status = req.query.status.trim().toLowerCase();
    if (!ORDEM_STATUS.includes(status)) {
      return res.status(400).json({
        erro: `Status inválido. Valores permitidos: ${ORDEM_STATUS.join(", ")}.`,
      });
    }
    filtros.status = status;
  }

  if (
    req.query.restauranteId !== undefined &&
    req.query.restauranteId.trim() !== ""
  ) {
    const restauranteId = lerId(req.query.restauranteId);
    if (restauranteId === null) {
      return res
        .status(400)
        .json({ erro: "O filtro restauranteId deve ser um inteiro positivo." });
    }
    filtros.restauranteId = restauranteId;
  }

  return res.json(PedidoModel.listar(filtros));
}

function buscarPedido(req, res) {
  const id = lerId(req.params.id);
  if (id === null) {
    return res.status(400).json({ erro: "ID do pedido inválido." });
  }

  const pedido = PedidoModel.buscarPorId(id);
  if (!pedido) {
    return res.status(404).json({ erro: "Pedido não encontrado." });
  }

  // Usuário comum não pode visualizar pedido de outro usuário
  if (
    req.session.usuario.papel !== "admin" &&
    pedido.usuarioId !== req.session.usuario.id
  ) {
    return res.status(403).json({
      erro: "Acesso negado: você só pode visualizar os seus próprios pedidos.",
    });
  }

  return res.json(pedido);
}

function criarPedido(req, res) {
  const { clienteId, restauranteId, itens } = req.body || {};

  if (!Number.isInteger(clienteId) || clienteId <= 0) {
    return res
      .status(400)
      .json({ erro: "clienteId é obrigatório e deve ser um número inteiro." });
  }
  if (!Number.isInteger(restauranteId) || restauranteId <= 0) {
    return res.status(400).json({
      erro: "restauranteId é obrigatório e deve ser um número inteiro.",
    });
  }
  if (!Array.isArray(itens) || itens.length === 0) {
    return res
      .status(400)
      .json({ erro: "Informe pelo menos um item no pedido." });
  }

  const cliente = ClienteModel.buscarPorId(clienteId);
  if (!cliente) {
    return res.status(400).json({ erro: "Cliente informado não existe." });
  }

  const restaurante = RestauranteModel.buscarPorId(restauranteId);
  if (!restaurante) {
    return res.status(400).json({ erro: "Restaurante informado não existe." });
  }

  // Regra de negócio 1: não aceita pedido de restaurante fechado
  if (!restaurante.aberto) {
    return res.status(409).json({
      erro: `O restaurante "${restaurante.nome}" está fechado no momento.`,
    });
  }

  let subtotal = 0;
  const itensResolvidos = [];

  for (const entrada of itens) {
    const { itemId, quantidade } = entrada || {};
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return res.status(400).json({
        erro: "Cada item do pedido deve ter um itemId inteiro válido.",
      });
    }
    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      return res.status(400).json({
        erro: "A quantidade de cada item deve ser um inteiro maior que zero.",
      });
    }

    const itemBanco = ItemModel.buscarPorId(itemId);
    if (!itemBanco) {
      return res
        .status(400)
        .json({ erro: `Item de ID ${itemId} não existe no cardápio.` });
    }
    if (itemBanco.restauranteId !== restauranteId) {
      return res.status(400).json({
        erro: `O item "${itemBanco.nome}" não pertence ao restaurante selecionado.`,
      });
    }
    if (!itemBanco.disponivel) {
      return res.status(409).json({
        erro: `O item "${itemBanco.nome}" está indisponível no momento.`,
      });
    }

    // Regra de negócio 2: copia o preço do cardápio e calcula o total no servidor
    subtotal += itemBanco.preco * quantidade;
    itensResolvidos.push({
      itemId: itemBanco.id,
      quantidade,
      precoUnitario: itemBanco.preco,
    });
  }

  const total = Math.round((subtotal + restaurante.taxaEntrega) * 100) / 100;
  const novoPedido = PedidoModel.criar({
    usuarioId: req.session.usuario.id,
    clienteId,
    restauranteId,
    total,
    itensResolvidos,
  });

  return res.status(201).location(`/pedidos/${novoPedido.id}`).json(novoPedido);
}

function atualizarStatusPedido(req, res) {
  const id = lerId(req.params.id);
  if (id === null) {
    return res.status(400).json({ erro: "ID do pedido inválido." });
  }

  const pedido = PedidoModel.buscarPorId(id);
  if (!pedido) {
    return res.status(404).json({ erro: "Pedido não encontrado." });
  }

  const novoStatus =
    typeof req.body?.status === "string"
      ? req.body.status.trim().toLowerCase()
      : "";

  if (!ORDEM_STATUS.includes(novoStatus)) {
    return res.status(400).json({
      erro: `Status inválido. Permitidos: ${ORDEM_STATUS.join(", ")}.`,
    });
  }

  // Regra de negócio 3: status segue a ordem e nunca volta atrás
  const indiceAtual = ORDEM_STATUS.indexOf(pedido.status);
  const indiceNovo = ORDEM_STATUS.indexOf(novoStatus);

  if (indiceNovo <= indiceAtual) {
    return res.status(409).json({
      erro: `Não é possível alterar o status de "${pedido.status}" para "${novoStatus}". O status só pode avançar.`,
    });
  }

  const atualizado = PedidoModel.atualizarStatus(id, novoStatus);
  return res.json(atualizado);
}

module.exports = {
  listarPedidos,
  buscarPedido,
  criarPedido,
  atualizarStatusPedido,
};
