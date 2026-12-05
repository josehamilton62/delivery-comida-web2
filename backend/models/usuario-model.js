const db = require("../db");

function buscarPorEmail(email) {
  return (
    db.prepare("SELECT * FROM usuarios WHERE email = ?").get(email) || null
  );
}

// O papel nunca vem do cliente: todo cadastro novo nasce como 'user'
function criar({ email, senhaHash }) {
  const info = db
    .prepare("INSERT INTO usuarios (email, senha_hash) VALUES (?, ?)")
    .run(email, senhaHash);

  return { id: info.lastInsertRowid, email, papel: "user" };
}

module.exports = { buscarPorEmail, criar };
