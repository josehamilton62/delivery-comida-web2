const express = require("express");
const cors = require("cors");
const session = require("express-session");

const authRoutes = require("./routes/auth-routes");
const restaurantesRoutes = require("./routes/restaurantes-routes");
const itensRoutes = require("./routes/itens-routes");
const clientesRoutes = require("./routes/clientes-routes");
const pedidosRoutes = require("./routes/pedidos-routes");

const app = express();
const PORT = 3000;

// CORS com credenciais exige a origem exata do front-end (Live Server em localhost:5500)
app.use(
  cors({
    origin: "http://localhost:5500",
    credentials: true,
  }),
);

app.use(express.json());

// Sessões configuradas antes das rotas
app.use(
  session({
    secret: process.env.SESSION_SECRET || "segredo-de-desenvolvimento",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 2, // 2 horas
    },
  }),
);

// Middleware global de log de requisições
app.use((req, res, next) => {
  const horario = new Date().toLocaleTimeString("pt-BR");
  console.log(`[${horario}] ${req.method} ${req.url}`);
  next();
});

app.use("/auth", authRoutes);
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
    `API Delivery de Comida (SQLite + MVC + Auth) rodando em http://localhost:${PORT}`,
  );
});
