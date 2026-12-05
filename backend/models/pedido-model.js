const db = require("../db");

const SELECT_PEDIDOS = `
  SELECT
    p.id,
    p.usuario_id,
    p.cliente_id,
    c.nome AS cliente,
    c.endereco AS endereco_entrega,
    p.restaurante_id,
    r.nome AS restaurante,
    p.status,
    p.total,
    p.criado_em
  FROM pedidos p
  INNER JOIN clientes c ON c.id = p.cliente_id
  INNER JOIN restaurantes r ON r.id = p.restaurante_id
`;

const SELECT_ITENS_DO_PEDIDO = `
  SELECT
    ip.item_id AS itemId,
    i.nome,
    ip.quantidade,
    ip.preco_unitario AS precoUnitario
  FROM itens_pedido ip
  INNER JOIN itens i ON i.id = ip.item_id
  WHERE ip.pedido_id = ?
`;

function anexarItens(row) {
  if (!row) return null;
  const itens = db.prepare(SELECT_ITENS_DO_PEDIDO).all(row.id);
  return {
    id: row.id,
    usuarioId: row.usuario_id,
    clienteId: row.cliente_id,
    cliente: row.cliente,
    enderecoEntrega: row.endereco_entrega,
    restauranteId: row.restaurante_id,
    restaurante: row.restaurante,
    status: row.status,
    total: row.total,
    criadoEm: row.criado_em,
    itens,
  };
}

function listar({ status, restauranteId, usuarioId } = {}) {
  let sql = SELECT_PEDIDOS + " WHERE 1 = 1";
  const params = [];

  if (usuarioId !== undefined) {
    sql += " AND p.usuario_id = ?";
    params.push(usuarioId);
  }

  if (status) {
    sql += " AND LOWER(p.status) = LOWER(?)";
    params.push(status);
  }

  if (restauranteId !== undefined) {
    sql += " AND p.restaurante_id = ?";
    params.push(restauranteId);
  }

  sql += " ORDER BY p.id DESC";
  return db
    .prepare(sql)
    .all(...params)
    .map(anexarItens);
}

function buscarPorId(id) {
  const row = db.prepare(SELECT_PEDIDOS + " WHERE p.id = ?").get(id);
  return anexarItens(row);
}

const criarComTransacao = db.transaction(
  ({ usuarioId, clienteId, restauranteId, total, itensResolvidos }) => {
    const infoPedido = db
      .prepare(
        `INSERT INTO pedidos (usuario_id, cliente_id, restaurante_id, status, total)
         VALUES (?, ?, ?, 'recebido', ?)`,
      )
      .run(usuarioId, clienteId, restauranteId, total);

    const pedidoId = infoPedido.lastInsertRowid;
    const stmtItem = db.prepare(
      `INSERT INTO itens_pedido (pedido_id, item_id, quantidade, preco_unitario)
       VALUES (?, ?, ?, ?)`,
    );

    for (const item of itensResolvidos) {
      stmtItem.run(pedidoId, item.itemId, item.quantidade, item.precoUnitario);
    }

    return pedidoId;
  },
);

function criar(dadosPedido) {
  const pedidoId = criarComTransacao(dadosPedido);
  return buscarPorId(pedidoId);
}

function atualizarStatus(id, novoStatus) {
  const info = db
    .prepare("UPDATE pedidos SET status = ? WHERE id = ?")
    .run(novoStatus, id);

  return info.changes > 0 ? buscarPorId(id) : null;
}

module.exports = { listar, buscarPorId, criar, atualizarStatus };
