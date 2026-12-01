var express = require("express");
var router = express.Router();

var dashboardGeralController = require("../controllers/dashboardGeralController");

// GET /dashboard/geral/progresso-diario?email=...
// Minutos em estado cheio, por dia e por caixa, nos últimos 30 dias
router.get("/progresso-diario", function (req, res) {
    dashboardGeralController.buscarProgressoDiario(req, res);
});

// GET /dashboard/geral/tempo-por-estado?email=...
// Minutos acumulados nos últimos 30 dias em cada estado da fila (leve, moderado, cheio)
router.get("/tempo-por-estado", function (req, res) {
    dashboardGeralController.buscarTempoPorEstado(req, res);
});

module.exports = router;