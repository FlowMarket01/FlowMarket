var express = require("express");
var router = express.Router();

var dashboardGeralController = require("../controllers/dashboardGeralController");

// GET /dashboard/geral/progresso-diario?email=...&dias=30
router.get("/progresso-diario", function (req, res) {
    dashboardGeralController.buscarProgressoDiario(req, res);
});

// GET /dashboard/geral/tempo-por-estado?email=...&dias=30
router.get("/tempo-por-estado", function (req, res) {
    dashboardGeralController.buscarTempoPorEstado(req, res);
});

// GET /dashboard/geral/caixa-mais-cheio?email=...&dias=30
router.get("/caixa-mais-cheio", function (req, res) {
    dashboardGeralController.buscarCaixaMaisCheio(req, res);
});

module.exports = router;