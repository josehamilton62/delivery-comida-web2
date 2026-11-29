const db = require("../db");

function mapearRestaurante(row) {
  if (!row) return null;
  return {
    id: row.id,
    nome: row.nome,
    categoria: row.categoria,
    aberto: Boolean(row.aberto),
    taxaEntrega: row.taxa_entrega,
    tempoMedioMin: row.tempo_medio_min,
  };
}

function listar({ categoria, aberto, tempoMax, taxaMax, busca } = {}) {
  let sql = "SELECT * FROM restaurantes WHERE 1 = 1";
  const params = [];

  if (categoria) {
    sql += " AND LOWER(categoria) = LOWER(?)";
    params.push(categoria);
  }

  if (aberto !== undefined) {
    sql += " AND aberto = ?";
    params.push(aberto ? 1 : 0);
  }

  if (tempoMax !== undefined) {
    sql += " AND tempo_medio_min <= ?";
    params.push(tempoMax);
  }

  if (taxaMax !== undefined) {
    sql += " AND taxa_entrega <= ?";
    params.push(taxaMax);
  }

  if (busca) {
    sql += " AND nome LIKE ?";
    params.push(`%${busca}%`);
  }

  sql += " ORDER BY id";
  return db
    .prepare(sql)
    .all(...params)
    .map(mapearRestaurante);
}

function buscarPorId(id) {
  const row = db.prepare("SELECT * FROM restaurantes WHERE id = ?").get(id);
  return mapearRestaurante(row);
}

function criar({ nome, categoria, aberto, taxaEntrega, tempoMedioMin }) {
  const info = db
    .prepare(
      `INSERT INTO restaurantes (nome, categoria, aberto, taxa_entrega, tempo_medio_min)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(nome, categoria, aberto ? 1 : 0, taxaEntrega, tempoMedioMin);

  return buscarPorId(info.lastInsertRowid);
}

function atualizar(
  id,
  { nome, categoria, aberto, taxaEntrega, tempoMedioMin },
) {
  const info = db
    .prepare(
      `UPDATE restaurantes
       SET nome = ?, categoria = ?, aberto = ?, taxa_entrega = ?, tempo_medio_min = ?
       WHERE id = ?`,
    )
    .run(nome, categoria, aberto ? 1 : 0, taxaEntrega, tempoMedioMin, id);

  return info.changes > 0 ? buscarPorId(id) : null;
}

function deletar(id) {
  const info = db.prepare("DELETE FROM restaurantes WHERE id = ?").run(id);
  return info.changes > 0;
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar };
