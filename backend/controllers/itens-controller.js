const ItemModel = require("../models/item-model");
const RestauranteModel = require("../models/restaurante-model");

function lerId(valor) {
  const texto = String(valor ?? "").trim();
  const id = Number(texto);
  return texto !== "" && Number.isInteger(id) && id > 0 ? id : null;
}

function validarItem(dados, parcial = false) {
  if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
    return "O corpo da requisição deve ser um objeto JSON válido.";
  }

  const { restauranteId, nome, descricao, preco, disponivel } = dados;

  if (!parcial || restauranteId !== undefined) {
    if (!Number.isInteger(restauranteId) || restauranteId <= 0) {
      return "restauranteId é obrigatório e deve ser um inteiro positivo.";
    }
    if (!RestauranteModel.buscarPorId(restauranteId)) {
      return "Restaurante inexistente.";
    }
  }

  if (!parcial || nome !== undefined) {
    if (typeof nome !== "string" || nome.trim().length < 2) {
      return "O nome do item é obrigatório e deve ter pelo menos 2 caracteres.";
    }
  }

  if (descricao !== undefined && typeof descricao !== "string") {
    return "A descrição do item deve ser um texto.";
  }

  if (!parcial || preco !== undefined) {
    if (typeof preco !== "number" || Number.isNaN(preco) || preco <= 0) {
      return "O preço do item é obrigatório e deve ser um número maior que zero.";
    }
  }

  if (!parcial || disponivel !== undefined) {
    if (typeof disponivel !== "boolean") {
      return "O campo disponivel é obrigatório e deve ser true ou false.";
    }
  }

  return null;
}

function listarItens(req, res) {
  const filtros = {};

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

  if (req.query.nome && req.query.nome.trim() !== "") {
    filtros.nome = req.query.nome.trim();
  }

  if (
    req.query.disponivel !== undefined &&
    req.query.disponivel.trim() !== ""
  ) {
    const val = req.query.disponivel.trim().toLowerCase();
    if (val !== "true" && val !== "false") {
      return res
        .status(400)
        .json({ erro: "O filtro disponivel deve ser 'true' ou 'false'." });
    }
    filtros.disponivel = val === "true";
  }

  return res.json(ItemModel.listar(filtros));
}

function buscarItem(req, res) {
  const id = lerId(req.params.id);
  if (id === null)
    return res.status(400).json({ erro: "ID do item inválido." });

  const item = ItemModel.buscarPorId(id);
  if (!item) return res.status(404).json({ erro: "Item não encontrado." });

  return res.json(item);
}

function criarItem(req, res) {
  const erro = validarItem(req.body, false);
  if (erro) return res.status(400).json({ erro });

  try {
    const { restauranteId, nome, descricao = "", preco, disponivel } = req.body;
    const novo = ItemModel.criar({
      restauranteId,
      nome: nome.trim(),
      descricao: descricao.trim(),
      preco: Math.round(preco * 100) / 100,
      disponivel,
    });
    return res.status(201).location(`/itens/${novo.id}`).json(novo);
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        erro: "Este restaurante já possui um item cadastrado com esse nome.",
      });
    }
    throw err;
  }
}

function atualizarItem(req, res) {
  const id = lerId(req.params.id);
  if (id === null)
    return res.status(400).json({ erro: "ID do item inválido." });

  const erro = validarItem(req.body, false);
  if (erro) return res.status(400).json({ erro });

  try {
    const { restauranteId, nome, descricao = "", preco, disponivel } = req.body;
    const atualizado = ItemModel.atualizar(id, {
      restauranteId,
      nome: nome.trim(),
      descricao: descricao.trim(),
      preco: Math.round(preco * 100) / 100,
      disponivel,
    });
    if (!atualizado)
      return res.status(404).json({ erro: "Item não encontrado." });
    return res.json(atualizado);
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        erro: "Este restaurante já possui outro item cadastrado com esse nome.",
      });
    }
    throw err;
  }
}

function atualizarParcialItem(req, res) {
  const id = lerId(req.params.id);
  if (id === null)
    return res.status(400).json({ erro: "ID do item inválido." });

  const atual = ItemModel.buscarPorId(id);
  if (!atual) return res.status(404).json({ erro: "Item não encontrado." });

  const erro = validarItem(req.body, true);
  if (erro) return res.status(400).json({ erro });

  const mesclado = {
    restauranteId:
      req.body.restauranteId !== undefined
        ? req.body.restauranteId
        : atual.restauranteId,
    nome: req.body.nome !== undefined ? req.body.nome.trim() : atual.nome,
    descricao:
      req.body.descricao !== undefined
        ? req.body.descricao.trim()
        : atual.descricao,
    preco:
      req.body.preco !== undefined
        ? Math.round(req.body.preco * 100) / 100
        : atual.preco,
    disponivel:
      req.body.disponivel !== undefined
        ? req.body.disponivel
        : atual.disponivel,
  };

  try {
    return res.json(ItemModel.atualizar(id, mesclado));
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        erro: "Este restaurante já possui outro item cadastrado com esse nome.",
      });
    }
    throw err;
  }
}

function deletarItem(req, res) {
  const id = lerId(req.params.id);
  if (id === null)
    return res.status(400).json({ erro: "ID do item inválido." });

  try {
    const apagado = ItemModel.deletar(id);
    if (!apagado) return res.status(404).json({ erro: "Item não encontrado." });
    return res.status(204).send();
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
      return res.status(409).json({
        erro: "Não é possível excluir este item porque ele já foi usado em um pedido.",
      });
    }
    throw err;
  }
}

module.exports = {
  listarItens,
  buscarItem,
  criarItem,
  atualizarItem,
  atualizarParcialItem,
  deletarItem,
};
