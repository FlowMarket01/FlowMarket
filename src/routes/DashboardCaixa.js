var express = require("express");
var router = express.Router();

var dashboardCaixaController = require("../controllers/dashboardCaixaController");

// GET /dashboard/caixas/dados?usuarioId=1
// Ranking de minutos em estado cheio de cada caixa nas últimas 24 horas
router.get("/dados", function (req, res) {
    dashboardCaixaController.buscarDados(req, res);
});

module.exports = router;