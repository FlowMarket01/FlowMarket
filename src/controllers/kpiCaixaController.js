var kpiCaixaModel = require("../models/kpiCaixaModel");

function consultarQtdCaixaCheio(req, res) {
    var email = req.query.email;

    return kpiCaixaModel.consultarQtdCaixaCheio(email)
        .then(function (resultado) {
            if (resultado.length === 0) {
                return res.status(404).json({ mensagem: "Nenhum caixa encontrado para este usuário." });
            }

            var resultadoConsulta = [];
            var quantidade = resultado.quantidade;

            for (var i = 0; i < resultado.length; i++) {
                resultadoConsulta.push({
                    id_caixa: resultado[i].id_caixa,
                    descricao: resultado[i].descricao,
                    cheio: resultado[i].caixa_cheia
                });
            }

            console.log(resultado)

            return res.json({
                periodo: "ultimas_24_horas",
                resultadoConsulta: resultadoConsulta,
                quantidade : resultado[0].qtd_caixas_cheias,
                total: resultado[0].total_caixas
            });
        })
        .catch(function (erro) {
            console.error("Erro ao buscar a quantidade de caixas com fila cheia:", erro);
            return res.status(500).json({ mensagem: "Não foi possível carregar os dados do dashboard." });
        });
}

function consultarImpactoEstimado(req, res) {
    var email = req.query.email;

    return kpiCaixaModel.consultarImpactoEstimado(email)
        .then(function (resultado) {

            if (resultado.length === 0) {
                return res.status(404).json({
                    mensagem: "Nenhum mercado encontrado para este usuário."
                });
            }

            return res.json({
                impacto_estimado: resultado[0].impacto_financeiro_estimado
            });
        })
        .catch(function (erro) {
            console.error("Erro ao buscar impacto financeiro estimado:", erro);

            return res.status(500).json({
                mensagem: "Não foi possível carregar os dados do dashboard."
            });
        });
}

module.exports = {
    consultarQtdCaixaCheio,
    consultarImpactoEstimado
};

