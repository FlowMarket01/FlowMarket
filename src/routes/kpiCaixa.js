var express = require("express");
var router = express.Router();

var kpiCaixaController = require("../controllers/kpiCaixaController");

router.get("/qtd-caixa-cheio", function (req, res) {
    kpiCaixaController.buscarQtdCaixaCheio(req, res);
})

router.get("/tempo-caixa-cheio", function (req, res) {
    kpiCaixaController.buscarTempoTotalCheio(req, res);
})

module.exports = router;