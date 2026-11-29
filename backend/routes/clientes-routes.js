const express = require("express");
const router = express.Router();
const controller = require("../controllers/clientes-controller");

router.get("/", controller.listarClientes);
router.get("/:id", controller.buscarCliente);
router.post("/", controller.criarCliente);

module.exports = router;
