const express = require("express");
const cors = require("cors");

const restaurantesRoutes = require("./routes/restaurantes-routes");
const itensRoutes = require("./routes/itens-routes");
const clientesRoutes = require("./routes/clientes-routes");
const pedidosRoutes = require("./routes/pedidos-routes");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Middleware global de log de requisições
app.use((req, res, next) => {
  const horario = new Date().toLocaleTimeString("pt-BR");
  console.log(`[${horario}] ${req.method} ${req.url}`);
  next();
});

app.use("/restaurantes", restaurantesRoutes);
app.use("/itens", itensRoutes);
app.use("/clientes", clientesRoutes);
app.use("/pedidos", pedidosRoutes);

// Rota não encontrada
app.use((req, res) => {
  res.status(404).json({ erro: "Rota não encontrada." });
});

// Middleware de tratamento de erros inesperados e JSON inválido
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ erro: "JSON inválido no corpo da requisição." });
  }
  console.error(err);
  res.status(500).json({ erro: "Erro interno do servidor." });
});

app.listen(PORT, () => {
  console.log(
    `API Delivery de Comida (SQLite + MVC) rodando em http://localhost:${PORT}`,
  );
});
