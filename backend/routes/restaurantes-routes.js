const express = require("express");
const router = express.Router();
const controller = require("../controllers/restaurantes-controller");
const { exigirLogin, exigirPapel } = require("../middlewares/autenticacao");

// Leitura pública
router.get("/", controller.listarRestaurantes);
router.get("/:id", controller.buscarRestaurante);
router.get("/:id/itens", controller.listarItensDoRestaurante);

// Escrita exige login; exclusão exige admin
router.post("/", exigirLogin, controller.criarRestaurante);
router.put("/:id", exigirLogin, controller.atualizarRestaurante);
router.patch("/:id", exigirLogin, controller.atualizarParcialRestaurante);
router.delete(
  "/:id",
  exigirLogin,
  exigirPapel("admin"),
  controller.deletarRestaurante,
);

module.exports = router;
