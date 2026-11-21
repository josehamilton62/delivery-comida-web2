const express = require("express");
const path = require("path");

const app = express();
const PORTA = 3000;

// Categorias permitidas (campo de valor restrito)
const CATEGORIAS_PERMITIDAS = [
  "brasileira",
  "lanches",
  "pizza",
  "japonesa",
  "sobremesas",
  "saudavel",
];

// Middleware global: registra horário, método e endereço no terminal antes das rotas
app.use((req, res, next) => {
  const horario = new Date().toLocaleTimeString("pt-BR");
  console.log(`[${horario}] ${req.method} ${req.url}`);
  next();
});

// Middlewares nativos do Express: leitura de JSON no body e entrega do front-end
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

// Armazenamento em memória (Parte 1) - 6 restaurantes iniciais
let restaurantes = [
  {
    id: 1,
    nome: "Sabor do Sertão",
    categoria: "brasileira",
    aberto: true,
    taxaEntrega: 7.5,
    tempoMedioMin: 35,
  },
  {
    id: 2,
    nome: "Forno & Massa Pizzaria",
    categoria: "pizza",
    aberto: true,
    taxaEntrega: 9.0,
    tempoMedioMin: 45,
  },
  {
    id: 3,
    nome: "Maranguape Burger House",
    categoria: "lanches",
    aberto: true,
    taxaEntrega: 6.0,
    tempoMedioMin: 25,
  },
  {
    id: 4,
    nome: "Sakura Sushi Bar",
    categoria: "japonesa",
    aberto: false,
    taxaEntrega: 12.0,
    tempoMedioMin: 50,
  },
  {
    id: 5,
    nome: "Doce Encanto Confeitaria",
    categoria: "sobremesas",
    aberto: true,
    taxaEntrega: 5.0,
    tempoMedioMin: 20,
  },
  {
    id: 6,
    nome: "Verde Vida Bowls",
    categoria: "saudavel",
    aberto: false,
    taxaEntrega: 0,
    tempoMedioMin: 30,
  },
];
let proximoId = 7;

// Verifica duplicidade do campo único "nome" (sem diferenciar maiúsculas/minúsculas nem espaços)
function nomeJaCadastrado(nome, idIgnorado = null) {
  const nomeNormalizado = nome.trim().toLowerCase();
  return restaurantes.some(
    (r) =>
      r.nome.trim().toLowerCase() === nomeNormalizado && r.id !== idIgnorado,
  );
}

// Função própria de validação (modo completo para POST/PUT e parcial para PATCH)
function validarRestaurante(dados, parcial = false) {
  if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
    return "O corpo da requisição deve ser um objeto JSON válido.";
  }

  const { nome, categoria, aberto, taxaEntrega, tempoMedioMin } = dados;

  // Regra 1 (obrigatório, tipo e regra do tema): nome com pelo menos 3 caracteres
  if (!parcial || nome !== undefined) {
    if (typeof nome !== "string" || nome.trim() === "") {
      return "O campo nome é obrigatório e deve ser um texto.";
    }
    if (nome.trim().length < 3) {
      return "O nome do restaurante deve ter pelo menos 3 caracteres.";
    }
  }

  // Regra 2 (valor restrito de lista): categoria permitida
  if (!parcial || categoria !== undefined) {
    if (typeof categoria !== "string" || categoria.trim() === "") {
      return "O campo categoria é obrigatório e deve ser um texto.";
    }
    const catNormalizada = categoria.trim().toLowerCase();
    if (!CATEGORIAS_PERMITIDAS.includes(catNormalizada)) {
      return `Categoria inválida. Valores permitidos: ${CATEGORIAS_PERMITIDAS.join(", ")}.`;
    }
  }

  // Regra 3 (tipo booleano): aberto
  if (!parcial || aberto !== undefined) {
    if (typeof aberto !== "boolean") {
      return "O campo aberto é obrigatório e deve ser booleano (true ou false).";
    }
  }

  // Regra 4 (regra específica do tema - intervalo numérico): taxaEntrega entre R$ 0 e R$ 50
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

  // Regra 5 (regra específica do tema - intervalo inteiro): tempoMedioMin entre 10 e 180 minutos
  if (!parcial || tempoMedioMin !== undefined) {
    if (
      !Number.isInteger(tempoMedioMin) ||
      tempoMedioMin < 10 ||
      tempoMedioMin > 180
    ) {
      return "O campo tempoMedioMin deve ser um número inteiro entre 10 e 180 minutos.";
    }
  }

  return null;
}

// ============================================================================
// ROTAS CRUD: /restaurantes
// ============================================================================

// 1. GET /restaurantes - Lista todos ou aplica filtros combináveis por query string
app.get("/restaurantes", (req, res) => {
  let resultado = [...restaurantes];

  // Filtro por categoria (case-insensitive)
  if (req.query.categoria !== undefined && req.query.categoria.trim() !== "") {
    const categoriaFiltro = req.query.categoria.trim().toLowerCase();
    resultado = resultado.filter(
      (r) => r.categoria.toLowerCase() === categoriaFiltro,
    );
  }

  // Filtro booleano por status aberto (?aberto=true ou ?aberto=false)
  if (req.query.aberto !== undefined && req.query.aberto.trim() !== "") {
    const valorAberto = req.query.aberto.trim().toLowerCase();
    if (valorAberto !== "true" && valorAberto !== "false") {
      return res.status(400).json({
        erro: "O filtro aberto deve ser 'true' ou 'false'.",
      });
    }
    resultado = resultado.filter((r) => String(r.aberto) === valorAberto);
  }

  // Filtro numérico: tempo máximo de entrega em minutos (?tempoMax=35)
  if (req.query.tempoMax !== undefined && req.query.tempoMax.trim() !== "") {
    const textoTempo = req.query.tempoMax.trim();
    const tempoMax = parseInt(textoTempo, 10);
    if (isNaN(tempoMax) || String(tempoMax) !== textoTempo || tempoMax < 1) {
      return res.status(400).json({
        erro: "O filtro tempoMax deve ser um número inteiro maior que zero.",
      });
    }
    resultado = resultado.filter((r) => r.tempoMedioMin <= tempoMax);
  }

  // Filtro numérico: taxa máxima de entrega em reais (?taxaMax=10)
  if (req.query.taxaMax !== undefined && req.query.taxaMax.trim() !== "") {
    const taxaMax = Number(req.query.taxaMax.trim());
    if (isNaN(taxaMax) || taxaMax < 0) {
      return res.status(400).json({
        erro: "O filtro taxaMax deve ser um número maior ou igual a zero.",
      });
    }
    resultado = resultado.filter((r) => r.taxaEntrega <= taxaMax);
  }

  // Bônus: busca por texto no nome (?busca=pizza)
  if (req.query.busca !== undefined && req.query.busca.trim() !== "") {
    const termoBusca = req.query.busca.trim().toLowerCase();
    resultado = resultado.filter((r) =>
      r.nome.toLowerCase().includes(termoBusca),
    );
  }

  return res.status(200).json(resultado);
});

// 2. GET /restaurantes/:id - Devolve um único restaurante
app.get("/restaurantes/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id) || String(id) !== req.params.id.trim()) {
    return res
      .status(400)
      .json({ erro: "O id deve ser um número inteiro válido." });
  }

  const restaurante = restaurantes.find((r) => r.id === id);
  if (!restaurante) {
    return res.status(404).json({ erro: "Restaurante não encontrado." });
  }

  return res.status(200).json(restaurante);
});

// 3. POST /restaurantes - Cadastra um novo restaurante (201 + Location, 400, 409)
app.post("/restaurantes", (req, res) => {
  const erroValidacao = validarRestaurante(req.body, false);
  if (erroValidacao) {
    return res.status(400).json({ erro: erroValidacao });
  }

  const { nome, categoria, aberto, taxaEntrega, tempoMedioMin } = req.body;

  if (nomeJaCadastrado(nome)) {
    return res.status(409).json({
      erro: "Já existe um restaurante cadastrado com esse nome.",
    });
  }

  const novoRestaurante = {
    id: proximoId++,
    nome: nome.trim(),
    categoria: categoria.trim().toLowerCase(),
    aberto,
    taxaEntrega: Math.round(taxaEntrega * 100) / 100,
    tempoMedioMin,
  };

  restaurantes.push(novoRestaurante);
  return res
    .status(201)
    .location(`/restaurantes/${novoRestaurante.id}`)
    .json(novoRestaurante);
});

// 4. PUT /restaurantes/:id - Substitui o restaurante inteiro (200, 400, 404, 409)
app.put("/restaurantes/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id) || String(id) !== req.params.id.trim()) {
    return res
      .status(400)
      .json({ erro: "O id deve ser um número inteiro válido." });
  }

  const indice = restaurantes.findIndex((r) => r.id === id);
  if (indice === -1) {
    return res.status(404).json({ erro: "Restaurante não encontrado." });
  }

  const erroValidacao = validarRestaurante(req.body, false);
  if (erroValidacao) {
    return res.status(400).json({ erro: erroValidacao });
  }

  const { nome, categoria, aberto, taxaEntrega, tempoMedioMin } = req.body;

  if (nomeJaCadastrado(nome, id)) {
    return res.status(409).json({
      erro: "Já existe outro restaurante cadastrado com esse nome.",
    });
  }

  restaurantes[indice] = {
    id,
    nome: nome.trim(),
    categoria: categoria.trim().toLowerCase(),
    aberto,
    taxaEntrega: Math.round(taxaEntrega * 100) / 100,
    tempoMedioMin,
  };

  return res.status(200).json(restaurantes[indice]);
});

// 5. PATCH /restaurantes/:id - Atualiza apenas os campos enviados (200, 400, 404, 409)
app.patch("/restaurantes/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id) || String(id) !== req.params.id.trim()) {
    return res
      .status(400)
      .json({ erro: "O id deve ser um número inteiro válido." });
  }

  const restaurante = restaurantes.find((r) => r.id === id);
  if (!restaurante) {
    return res.status(404).json({ erro: "Restaurante não encontrado." });
  }

  const erroValidacao = validarRestaurante(req.body, true);
  if (erroValidacao) {
    return res.status(400).json({ erro: erroValidacao });
  }

  const { nome, categoria, aberto, taxaEntrega, tempoMedioMin } = req.body;

  if (nome !== undefined && nomeJaCadastrado(nome, id)) {
    return res.status(409).json({
      erro: "Já existe outro restaurante cadastrado com esse nome.",
    });
  }

  if (nome !== undefined) restaurante.nome = nome.trim();
  if (categoria !== undefined)
    restaurante.categoria = categoria.trim().toLowerCase();
  if (aberto !== undefined) restaurante.aberto = aberto;
  if (taxaEntrega !== undefined) {
    restaurante.taxaEntrega = Math.round(taxaEntrega * 100) / 100;
  }
  if (tempoMedioMin !== undefined) restaurante.tempoMedioMin = tempoMedioMin;

  return res.status(200).json(restaurante);
});

// 6. DELETE /restaurantes/:id - Remove um restaurante (204, 400, 404)
app.delete("/restaurantes/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id) || String(id) !== req.params.id.trim()) {
    return res
      .status(400)
      .json({ erro: "O id deve ser um número inteiro válido." });
  }

  if (!restaurantes.some((r) => r.id === id)) {
    return res.status(404).json({ erro: "Restaurante não encontrado." });
  }

  restaurantes = restaurantes.filter((r) => r.id !== id);
  return res.status(204).send();
});

app.listen(PORTA, () => {
  console.log(`API Delivery de Comida rodando em http://localhost:${PORTA}`);
});
