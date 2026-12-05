const express = require("express");
const router = express.Router();
const controller = require("../controllers/pedidos-controller");
const { exigirLogin, exigirPapel } = require("../middlewares/autenticacao");

// Pedidos exigem login; usuário comum vê só os próprios pedidos; só admin avança status
router.get("/", exigirLogin, controller.listarPedidos);
router.get("/:id", exigirLogin, controller.buscarPedido);
router.post("/", exigirLogin, controller.criarPedido);
router.patch(
  "/:id/status",
  exigirLogin,
  exigirPapel("admin"),
  controller.atualizarStatusPedido,
);

module.exports = router;
