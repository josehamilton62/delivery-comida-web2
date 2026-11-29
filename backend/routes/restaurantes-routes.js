const express = require("express");
const router = express.Router();
const controller = require("../controllers/restaurantes-controller");

router.get("/", controller.listarRestaurantes);
router.get("/:id", controller.buscarRestaurante);
router.get("/:id/itens", controller.listarItensDoRestaurante);
router.post("/", controller.criarRestaurante);
router.put("/:id", controller.atualizarRestaurante);
router.patch("/:id", controller.atualizarParcialRestaurante);
router.delete("/:id", controller.deletarRestaurante);

module.exports = router;
