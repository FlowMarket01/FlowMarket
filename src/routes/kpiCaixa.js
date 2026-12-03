var express = require("express");
var router = express.Router();

var kpiCaixaController = require("../controllers/kpiCaixaController");

router.get("/qtd-caixa-cheio", function (req, res) {
    kpiCaixaController.consultarQtdCaixaCheio(req, res);
});

router.get("/impacto-estimado", function (req, res) {
    kpiCaixaController.consultarImpactoEstimado(req, res);
})

module.exports = router;