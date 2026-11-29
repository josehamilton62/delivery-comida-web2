const RestauranteModel = require("../models/restaurante-model");
const ItemModel = require("../models/item-model");

const CATEGORIAS_PERMITIDAS = [
  "brasileira",
  "lanches",
  "pizza",
  "japonesa",
  "sobremesas",
  "saudavel",
];

function lerId(valor) {
  const texto = String(valor ?? "").trim();
  const id = Number(texto);
  return texto !== "" && Number.isInteger(id) && id > 0 ? id : null;
}

function validarRestaurante(dados, parcial = false) {
  if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
    return "O corpo da requisição deve ser um objeto JSON válido.";
  }

  const { nome, categoria, aberto, taxaEntrega, tempoMedioMin } = dados;

  if (!parcial || nome !== undefined) {
    if (typeof nome !== "string" || nome.trim().length < 3) {
      return "O nome do restaurante é obrigatório e deve ter pelo menos 3 caracteres.";
    }
  }

  if (!parcial || categoria !== undefined) {
    if (typeof categoria !== "string" || categoria.trim() === "") {
      return "A categoria é obrigatória.";
    }
    if (!CATEGORIAS_PERMITIDAS.includes(categoria.trim().toLowerCase())) {
      return `Categoria inválida. Permitidas: ${CATEGORIAS_PERMITIDAS.join(", ")}.`;
    }
  }

  if (!parcial || aberto !== undefined) {
    if (typeof aberto !== "boolean") {
      return "O campo aberto é obrigatório e deve ser booleano (true ou false).";
    }
  }

  if (!parcial || taxaEntrega !== undefined) {
    if (
      typeof taxaEntrega !== "number" ||
      Number.isNaN(taxaEntrega) ||
      taxaEntrega < 0 ||
      taxaEntrega > 50
    ) {
      return "O campo taxaEntrega deve ser um número entre 0 e 50 reais.";
    }
  }

  if (!parcial || tempoMedioMin !== undefined) {
    if (
      !Number.isInteger(tempoMedioMin) ||
      tempoMedioMin < 10 ||
      tempoMedioMin > 180
    ) {
      return "O campo tempoMedioMin deve ser um inteiro entre 10 e 180 minutos.";
    }
  }

  return null;
}

function listarRestaurantes(req, res) {
  const filtros = {};

  if (req.query.categoria && req.query.categoria.trim() !== "") {
    filtros.categoria = req.query.categoria.trim();
  }

  if (req.query.aberto !== undefined && req.query.aberto.trim() !== "") {
    const val = req.query.aberto.trim().toLowerCase();
    if (val !== "true" && val !== "false") {
      return res
        .status(400)
        .json({ erro: "O filtro aberto deve ser 'true' ou 'false'." });
    }
    filtros.aberto = val === "true";
  }

  if (req.query.tempoMax !== undefined && req.query.tempoMax.trim() !== "") {
    const tempoMax = lerId(req.query.tempoMax);
    if (tempoMax === null) {
      return res.status(400).json({
        erro: "O filtro tempoMax deve ser um número inteiro positivo.",
      });
    }
    filtros.tempoMax = tempoMax;
  }

  if (req.query.taxaMax !== undefined && req.query.taxaMax.trim() !== "") {
    const taxaMax = Number(req.query.taxaMax.trim());
    if (Number.isNaN(taxaMax) || taxaMax < 0) {
      return res.status(400).json({
        erro: "O filtro taxaMax deve ser um número maior ou igual a zero.",
      });
    }
    filtros.taxaMax = taxaMax;
  }

  if (req.query.busca && req.query.busca.trim() !== "") {
    filtros.busca = req.query.busca.trim();
  }

  return res.json(RestauranteModel.listar(filtros));
}

function buscarRestaurante(req, res) {
  const id = lerId(req.params.id);
  if (id === null) return res.status(400).json({ erro: "ID inválido." });

  const restaurante = RestauranteModel.buscarPorId(id);
  if (!restaurante)
    return res.status(404).json({ erro: "Restaurante não encontrado." });

  return res.json(restaurante);
}

// Rota exigida no Tema 2: GET /restaurantes/:id/itens
function listarItensDoRestaurante(req, res) {
  const id = lerId(req.params.id);
  if (id === null)
    return res.status(400).json({ erro: "ID do restaurante inválido." });

  const restaurante = RestauranteModel.buscarPorId(id);
  if (!restaurante)
    return res.status(404).json({ erro: "Restaurante não encontrado." });

  return res.json(ItemModel.listar({ restauranteId: id }));
}

function criarRestaurante(req, res) {
  const erro = validarRestaurante(req.body, false);
  if (erro) return res.status(400).json({ erro });

  try {
    const { nome, categoria, aberto, taxaEntrega, tempoMedioMin } = req.body;
    const novo = RestauranteModel.criar({
      nome: nome.trim(),
      categoria: categoria.trim().toLowerCase(),
      aberto,
      taxaEntrega: Math.round(taxaEntrega * 100) / 100,
      tempoMedioMin,
    });
    return res.status(201).location(`/restaurantes/${novo.id}`).json(novo);
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res
        .status(409)
        .json({ erro: "Já existe um restaurante cadastrado com esse nome." });
    }
    throw err;
  }
}

function atualizarRestaurante(req, res) {
  const id = lerId(req.params.id);
  if (id === null) return res.status(400).json({ erro: "ID inválido." });

  const erro = validarRestaurante(req.body, false);
  if (erro) return res.status(400).json({ erro });

  try {
    const { nome, categoria, aberto, taxaEntrega, tempoMedioMin } = req.body;
    const atualizado = RestauranteModel.atualizar(id, {
      nome: nome.trim(),
      categoria: categoria.trim().toLowerCase(),
      aberto,
      taxaEntrega: Math.round(taxaEntrega * 100) / 100,
      tempoMedioMin,
    });
    if (!atualizado)
      return res.status(404).json({ erro: "Restaurante não encontrado." });
    return res.json(atualizado);
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res
        .status(409)
        .json({ erro: "Já existe outro restaurante com esse nome." });
    }
    throw err;
  }
}

function atualizarParcialRestaurante(req, res) {
  const id = lerId(req.params.id);
  if (id === null) return res.status(400).json({ erro: "ID inválido." });

  const atual = RestauranteModel.buscarPorId(id);
  if (!atual)
    return res.status(404).json({ erro: "Restaurante não encontrado." });

  const erro = validarRestaurante(req.body, true);
  if (erro) return res.status(400).json({ erro });

  const mesclado = {
    nome: req.body.nome !== undefined ? req.body.nome.trim() : atual.nome,
    categoria:
      req.body.categoria !== undefined
        ? req.body.categoria.trim().toLowerCase()
        : atual.categoria,
    aberto: req.body.aberto !== undefined ? req.body.aberto : atual.aberto,
    taxaEntrega:
      req.body.taxaEntrega !== undefined
        ? Math.round(req.body.taxaEntrega * 100) / 100
        : atual.taxaEntrega,
    tempoMedioMin:
      req.body.tempoMedioMin !== undefined
        ? req.body.tempoMedioMin
        : atual.tempoMedioMin,
  };

  try {
    return res.json(RestauranteModel.atualizar(id, mesclado));
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res
        .status(409)
        .json({ erro: "Já existe outro restaurante com esse nome." });
    }
    throw err;
  }
}

function deletarRestaurante(req, res) {
  const id = lerId(req.params.id);
  if (id === null) return res.status(400).json({ erro: "ID inválido." });

  try {
    const apagado = RestauranteModel.deletar(id);
    if (!apagado)
      return res.status(404).json({ erro: "Restaurante não encontrado." });
    return res.status(204).send();
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
      return res.status(409).json({
        erro: "Não é possível excluir este restaurante porque existem itens ou pedidos vinculados a ele.",
      });
    }
    throw err;
  }
}

module.exports = {
  listarRestaurantes,
  buscarRestaurante,
  listarItensDoRestaurante,
  criarRestaurante,
  atualizarRestaurante,
  atualizarParcialRestaurante,
  deletarRestaurante,
};
