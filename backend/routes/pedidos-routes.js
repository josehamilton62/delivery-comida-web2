const express = require("express");
const router = express.Router();
const controller = require("../controllers/pedidos-controller");

router.get("/", controller.listarPedidos);
router.get("/:id", controller.buscarPedido);
router.post("/", controller.criarPedido);
router.patch("/:id/status", controller.atualizarStatusPedido);

module.exports = router;
