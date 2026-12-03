var express = require("express");
// importa as funções da biblioteca express para criar a rota.
var router = express.Router();
//cria um roteador, uma espécie de conjunto menor de rotas para uma função específica.


var dashboardCaixaController = require("../controllers/dashboardCaixaController");
// require();- carrega o outro módulo do projeto descrito na rota e salva o resultado na variavel (dashboardCaixaController).

router.get("/dados", function (req, res) {
    // router.get registra uma rota que usa a requisição Get para puxar informações(req- de requeirimento ou pedido, res- de resposta daquele requerimento);
    dashboardCaixaController.buscarDados(req, res);
    // função definida e exportada em controllers da dashboard caixa, req- leva os dados da requisição, res que permite o controler devolver resposta http
});

var dashboardController = require("../controllers/dashboardCaixaController"); 

 

router.get("/dados", function (req, res) { 

    dashboardController.buscarDados(req, res); 

}); 


module.exports = router; 
