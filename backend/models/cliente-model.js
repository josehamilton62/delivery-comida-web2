const db = require("../db");

function listarTodos() {
  return db.prepare("SELECT * FROM clientes ORDER BY nome").all();
}

function buscarPorId(id) {
  return db.prepare("SELECT * FROM clientes WHERE id = ?").get(id) || null;
}

function criar({ nome, telefone, endereco }) {
  const info = db
    .prepare("INSERT INTO clientes (nome, telefone, endereco) VALUES (?, ?, ?)")
    .run(nome, telefone, endereco);

  return buscarPorId(info.lastInsertRowid);
}

module.exports = { listarTodos, buscarPorId, criar };
