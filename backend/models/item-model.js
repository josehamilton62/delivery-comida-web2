const db = require("../db");

const SELECT_COM_RESTAURANTE = `
  SELECT
    i.id,
    i.restaurante_id,
    r.nome AS restaurante,
    r.aberto AS restaurante_aberto,
    i.nome,
    i.descricao,
    i.preco,
    i.disponivel
  FROM itens i
  INNER JOIN restaurantes r ON r.id = i.restaurante_id
`;

function mapearItem(row) {
  if (!row) return null;
  return {
    id: row.id,
    restauranteId: row.restaurante_id,
    restaurante: row.restaurante,
    restauranteAberto: Boolean(row.restaurante_aberto),
    nome: row.nome,
    descricao: row.descricao,
    preco: row.preco,
    disponivel: Boolean(row.disponivel),
  };
}

function listar({ restauranteId, nome, disponivel } = {}) {
  let sql = SELECT_COM_RESTAURANTE + " WHERE 1 = 1";
  const params = [];

  if (restauranteId !== undefined) {
    sql += " AND i.restaurante_id = ?";
    params.push(restauranteId);
  }

  if (nome) {
    sql += " AND i.nome LIKE ?";
    params.push(`%${nome}%`);
  }

  if (disponivel !== undefined) {
    sql += " AND i.disponivel = ?";
    params.push(disponivel ? 1 : 0);
  }

  sql += " ORDER BY i.id";
  return db
    .prepare(sql)
    .all(...params)
    .map(mapearItem);
}

function buscarPorId(id) {
  const row = db.prepare(SELECT_COM_RESTAURANTE + " WHERE i.id = ?").get(id);
  return mapearItem(row);
}

function criar({ restauranteId, nome, descricao, preco, disponivel }) {
  const info = db
    .prepare(
      `INSERT INTO itens (restaurante_id, nome, descricao, preco, disponivel)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(restauranteId, nome, descricao, preco, disponivel ? 1 : 0);

  return buscarPorId(info.lastInsertRowid);
}

function atualizar(id, { restauranteId, nome, descricao, preco, disponivel }) {
  const info = db
    .prepare(
      `UPDATE itens
       SET restaurante_id = ?, nome = ?, descricao = ?, preco = ?, disponivel = ?
       WHERE id = ?`,
    )
    .run(restauranteId, nome, descricao, preco, disponivel ? 1 : 0, id);

  return info.changes > 0 ? buscarPorId(id) : null;
}

function deletar(id) {
  const info = db.prepare("DELETE FROM itens WHERE id = ?").run(id);
  return info.changes > 0;
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar };
