const express = require("express");
const router = express.Router();
const controller = require("../controllers/itens-controller");

router.get("/", controller.listarItens);
router.get("/:id", controller.buscarItem);
router.post("/", controller.criarItem);
router.put("/:id", controller.atualizarItem);
router.patch("/:id", controller.atualizarParcialItem);
router.delete("/:id", controller.deletarItem);

module.exports = router;
