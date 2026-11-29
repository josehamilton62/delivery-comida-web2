const db = require("./db");

const restaurantes = [
  ["Sabor do Sertão", "brasileira", 1, 7.5, 35],
  ["Forno & Massa Pizzaria", "pizza", 1, 9.0, 45],
  ["Maranguape Burger House", "lanches", 1, 6.0, 25],
  ["Sakura Sushi Bar", "japonesa", 0, 12.0, 50],
  ["Doce Encanto Confeitaria", "sobremesas", 1, 5.0, 20],
  ["Verde Vida Bowls", "saudavel", 1, 0.0, 30],
];

const inserirRestaurante = db.prepare(`
  INSERT OR IGNORE INTO restaurantes (nome, categoria, aberto, taxa_entrega, tempo_medio_min)
  VALUES (?, ?, ?, ?, ?)
`);

let restInseridos = 0;
for (const r of restaurantes) {
  restInseridos += inserirRestaurante.run(...r).changes;
}

const buscarRestaurante = db.prepare(
  "SELECT id, taxa_entrega FROM restaurantes WHERE nome = ?",
);

// 12 itens de cardápio ligados aos restaurantes por chave estrangeira
const itens = [
  [
    "Sabor do Sertão",
    "Baião de Dois Completo",
    "Arroz, feijão de corda, queijo coalho e carne de sol",
    38.9,
    1,
  ],
  [
    "Sabor do Sertão",
    "Carne de Sol na Nata",
    "Acompanha macaxeira frita e farofa de cuscuz",
    46.5,
    1,
  ],
  ["Sabor do Sertão", "Suco de Caju 500ml", "Polpa natural gelada", 9.0, 1],
  [
    "Forno & Massa Pizzaria",
    "Pizza Calabresa G",
    "Molho artesanal, mussarela, calabresa e cebola roxa",
    54.0,
    1,
  ],
  [
    "Forno & Massa Pizzaria",
    "Pizza Quatro Queijos G",
    "Mussarela, provolone, parmesão e gorgonzola",
    58.0,
    1,
  ],
  [
    "Forno & Massa Pizzaria",
    "Borda Recheada Catupiry",
    "Adicional de borda cremosa",
    12.0,
    0,
  ],
  [
    "Maranguape Burger House",
    "Smash Serra Duplo",
    "Dois blends 90g, cheddar e molho da casa no brioche",
    29.9,
    1,
  ],
  [
    "Maranguape Burger House",
    "Batata Rústica com Alecrim",
    "Porção individual crocante com páprica",
    16.0,
    1,
  ],
  [
    "Sakura Sushi Bar",
    "Combinado Salmão 20 peças",
    "Sashimis, niguiris e uramakis frescos",
    79.9,
    1,
  ],
  [
    "Doce Encanto Confeitaria",
    "Torta de Limão Siciliano",
    "Fatia cremosa com merengue maçaricado",
    18.5,
    1,
  ],
  [
    "Doce Encanto Confeitaria",
    "Brownie com Sorvete",
    "Brownie artesanal morno com bola de creme",
    22.0,
    1,
  ],
  [
    "Verde Vida Bowls",
    "Bowl Frango Grelhado",
    "Mix de folhas, quinoa, manga e frango em tiras",
    32.0,
    1,
  ],
];

const inserirItem = db.prepare(`
  INSERT OR IGNORE INTO itens (restaurante_id, nome, descricao, preco, disponivel)
  VALUES (?, ?, ?, ?, ?)
`);

let itensInseridos = 0;
for (const [nomeRest, nome, descricao, preco, disponivel] of itens) {
  const rest = buscarRestaurante.get(nomeRest);
  if (rest) {
    itensInseridos += inserirItem.run(
      rest.id,
      nome,
      descricao,
      preco,
      disponivel,
    ).changes;
  }
}

const clientes = [
  [
    "Ana Maria Gonçalves",
    "(85) 99111-2233",
    "Rua Coronel Antônio Botelho, 120 - Centro, Maranguape",
  ],
  [
    "José Hamilton Meneses",
    "(85) 99222-3344",
    "Av. Godofredo Maciel, 450 - Mondubim, Fortaleza",
  ],
  [
    "Lucas Pereira Lima",
    "(85) 99333-4455",
    "Rua Mundica Paula, 85 - Parque Santa Fé, Maranguape",
  ],
  [
    "Beatriz Costa Silva",
    "(85) 99444-5566",
    "Rua Chico Anysio, 310 - Outra Banda, Maranguape",
  ],
];

const inserirCliente = db.prepare(`
  INSERT OR IGNORE INTO clientes (nome, telefone, endereco)
  VALUES (?, ?, ?)
`);

let clientesInseridos = 0;
for (const c of clientes) {
  clientesInseridos += inserirCliente.run(...c).changes;
}

// Popula 3 pedidos iniciais apenas se a tabela pedidos estiver vazia
const totalPedidos = db
  .prepare("SELECT COUNT(*) AS qtd FROM pedidos")
  .get().qtd;
let pedidosInseridos = 0;

if (totalPedidos === 0) {
  const buscarCliente = db.prepare(
    "SELECT id FROM clientes WHERE telefone = ?",
  );
  const buscarItem = db.prepare(
    "SELECT id, preco FROM itens WHERE restaurante_id = ? AND nome = ?",
  );
  const inserirPedido = db.prepare(
    "INSERT INTO pedidos (cliente_id, restaurante_id, status, total) VALUES (?, ?, ?, ?)",
  );
  const inserirItemPedido = db.prepare(
    "INSERT INTO itens_pedido (pedido_id, item_id, quantidade, preco_unitario) VALUES (?, ?, ?, ?)",
  );

  const criarPedidoSeed = db.transaction(
    (telefoneCliente, nomeRest, status, listaItens) => {
      const cli = buscarCliente.get(telefoneCliente);
      const rest = buscarRestaurante.get(nomeRest);
      if (!cli || !rest) return;

      let somaItens = 0;
      const resolvidos = [];

      for (const [nomeItem, qtd] of listaItens) {
        const item = buscarItem.get(rest.id, nomeItem);
        if (item) {
          somaItens += item.preco * qtd;
          resolvidos.push({
            itemId: item.id,
            quantidade: qtd,
            precoUnitario: item.preco,
          });
        }
      }

      const total = Math.round((somaItens + rest.taxa_entrega) * 100) / 100;
      const info = inserirPedido.run(cli.id, rest.id, status, total);

      for (const r of resolvidos) {
        inserirItemPedido.run(
          info.lastInsertRowid,
          r.itemId,
          r.quantidade,
          r.precoUnitario,
        );
      }
      pedidosInseridos += 1;
    },
  );

  criarPedidoSeed("(85) 99111-2233", "Sabor do Sertão", "em preparo", [
    ["Baião de Dois Completo", 1],
    ["Suco de Caju 500ml", 2],
  ]);
  criarPedidoSeed("(85) 99222-3344", "Forno & Massa Pizzaria", "recebido", [
    ["Pizza Calabresa G", 1],
  ]);
  criarPedidoSeed("(85) 99333-4455", "Maranguape Burger House", "entregue", [
    ["Smash Serra Duplo", 2],
    ["Batata Rústica com Alecrim", 1],
  ]);
}

console.log(`Seed concluído:`);
console.log(`- Restaurantes inseridos: ${restInseridos}`);
console.log(`- Itens inseridos: ${itensInseridos}`);
console.log(`- Clientes inseridos: ${clientesInseridos}`);
console.log(`- Pedidos inseridos: ${pedidosInseridos}`);
