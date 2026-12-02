var express = require("express");
var router = express.Router();

var dashboardCaixaController = require("../controllers/dashboardCaixaController");

// GET /dashboard/caixas/dados?usuarioId=1
router.get("/dados", function (req, res) {
    dashboardCaixaController.buscarDados(req, res);
});

module.exports = router;