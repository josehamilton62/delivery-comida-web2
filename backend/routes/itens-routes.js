const express = require("express");
const router = express.Router();
const controller = require("../controllers/itens-controller");
const { exigirLogin, exigirPapel } = require("../middlewares/autenticacao");

// Leitura pública
router.get("/", controller.listarItens);
router.get("/:id", controller.buscarItem);

// Escrita exige login; exclusão exige admin
router.post("/", exigirLogin, controller.criarItem);
router.put("/:id", exigirLogin, controller.atualizarItem);
router.patch("/:id", exigirLogin, controller.atualizarParcialItem);
router.delete(
  "/:id",
  exigirLogin,
  exigirPapel("admin"),
  controller.deletarItem,
);

module.exports = router;
