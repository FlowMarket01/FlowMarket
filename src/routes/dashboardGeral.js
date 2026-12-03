var express = require("express");
// importa as bibliotecas de express para criar uma rota 
var router = express.Router();
// novamente, usar a função router para criar uma rota específica .

var dashboardGeralController = require("../controllers/dashboardGeralController");
//require();- carrega o outro módulo do projeto descrito na rota e salva o resultado na variavel (dashboardGeralController).


router.get("/progresso-diario", function (req, res) {
        // router.get registra uma rota que usa a requisição Get para puxar informações(req- de requeirimento ou pedido, res- de resposta daquele requerimento);
    dashboardGeralController.buscarProgressoDiario(req, res);
});


router.get("/tempo-por-estado", function (req, res) {
    dashboardGeralController.buscarTempoPorEstado(req, res);
        // função definida e exportada em controllers da dashboard geral, req- leva os dados da requisição, res que permite o controler devolver resposta http
});

module.exports = router;