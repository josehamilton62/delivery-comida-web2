const express = require("express");
const router = express.Router();
const controller = require("../controllers/clientes-controller");
const { exigirLogin } = require("../middlewares/autenticacao");

router.get("/", controller.listarClientes);
router.get("/:id", controller.buscarCliente);
router.post("/", exigirLogin, controller.criarCliente);

module.exports = router;
