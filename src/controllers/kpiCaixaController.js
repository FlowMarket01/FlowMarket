var dashboardCaixaModel = require("../models/kpiCaixaModel");

function buscarQtdCaixaCheio(req, res) {

    return kpiCaixaModel.buscarQtdCaixaCheio(email)
        .then(function (resultado) {
            let quantidade = resultado.length;

            res.json({
                quantidade: quantidade,
                caixas: resultado
            });
        })
        .catch(function (erro) {
            console.error("Erro ao buscar quantidade de caixas em cheios:", erro);
            return res.status(500).json({ mensagem: "Não foi possível carregar a quantidade de caixas cheios." });
        });
}

function buscarTempoTotalCheio(req, res) {

    return kpiCaixaModel.buscarTempoTotalCheio(email)
        .then(function (resultado) {
            
            res.json({
                tempo: resultado
            });
        })
        .catch(function (erro) {
            console.error("Erro ao buscar quantidade de caixas em cheios:", erro);
            return res.status(500).json({ mensagem: "Não foi possível carregar a quantidade de caixas cheios." });
        });
}

module.exports = {
    buscarQtdCaixaCheio,
    buscarTempoTotalCheio
}
