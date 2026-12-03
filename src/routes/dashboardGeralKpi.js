var express = require("express");
var router = express.Router();

var dashboardGeralKpiController = require("../controllers/dashboardGeralKpiController");

// GET /dashboard/geral/kpis?email=...
// Alimenta os 3 KPIs da visão geral (últimos 30 dias).
// No app.js este router é montado em "/dashboard/geral/kpis", por isso o caminho aqui é só "/".
router.get("/", function (req, res) {
    dashboardGeralKpiController.buscarKpis(req, res);
});

module.exports = router;
