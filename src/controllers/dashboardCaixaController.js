var dashboardCaixaModel = require("../models/dashboardCaixaModel");

// GET /dashboard/caixas/dados?usuarioId=1
// Alimenta o gráfico de barras "caixas com maior tempo de fila cheia" (últimas 24 horas)
function buscarDados(req, res) {
    var usuarioId = Number(req.query.usuarioId);

    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        return res.status(400).json({ mensagem: "Informe um usuarioId válido." });
    }

    return dashboardCaixaModel.listarMinutosCheio24h(usuarioId)
        .then(function (linhas) {
            if (linhas.length === 0) {
                return res.status(404).json({ mensagem: "Nenhum caixa encontrado para este usuário." });
            }

            // A consulta já devolve do caixa com mais minutos para o com menos.
            // SUM chega do MySQL como texto, por isso a conversão para número.
            var ranking = [];
            for (var i = 0; i < linhas.length; i++) {
                ranking.push({
                    idCaixa: linhas[i].idCaixa,
                    identificacao: linhas[i].identificacao,
                    mercado: linhas[i].mercado,
                    minutosFilaCheia: Number(linhas[i].minutosFilaCheia)
                });
            }

            return res.json({
                periodo: "ultimas_24_horas",
                ranking: ranking
            });
        })
        .catch(function (erro) {
            console.error("Erro ao buscar caixas com maior tempo de fila cheia:", erro);
            return res.status(500).json({ mensagem: "Não foi possível carregar os dados do dashboard." });
        });
}

module.exports = {
    buscarDados: buscarDados
};