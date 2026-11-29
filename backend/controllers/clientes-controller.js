const ClienteModel = require("../models/cliente-model");

function listarClientes(req, res) {
  return res.json(ClienteModel.listarTodos());
}

function buscarCliente(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ erro: "ID do cliente inválido." });
  }

  const cliente = ClienteModel.buscarPorId(id);
  if (!cliente)
    return res.status(404).json({ erro: "Cliente não encontrado." });

  return res.json(cliente);
}

function criarCliente(req, res) {
  const { nome, telefone, endereco } = req.body || {};

  if (typeof nome !== "string" || nome.trim().length < 3) {
    return res
      .status(400)
      .json({ erro: "Nome do cliente é obrigatório (mínimo 3 caracteres)." });
  }
  if (typeof telefone !== "string" || telefone.trim().length < 8) {
    return res.status(400).json({ erro: "Telefone é obrigatório." });
  }
  if (typeof endereco !== "string" || endereco.trim().length < 5) {
    return res.status(400).json({ erro: "Endereço de entrega é obrigatório." });
  }

  try {
    const novo = ClienteModel.criar({
      nome: nome.trim(),
      telefone: telefone.trim(),
      endereco: endereco.trim(),
    });
    return res.status(201).location(`/clientes/${novo.id}`).json(novo);
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res
        .status(409)
        .json({ erro: "Já existe um cliente cadastrado com esse telefone." });
    }
    throw err;
  }
}

module.exports = { listarClientes, buscarCliente, criarCliente };
