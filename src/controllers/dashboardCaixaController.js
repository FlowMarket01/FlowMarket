var dashboardCaixaModel = require("../models/dashboardCaixaModel"); 

// GET /dashboard/caixas/dados?usuarioId=1
// Alimenta o gráfico de barras (ranking) e o gráfico de linhas (histórico 24h)
async function buscarDados(req, res) {
    var usuarioId = Number(req.query.usuarioId);

    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        return res.status(400).json({ mensagem: "Informe um usuarioId válido." });
    }

    try {
        var linhasRanking = await dashboardCaixaModel.listarMinutosCheio24h(usuarioId);

        if (linhasRanking.length === 0) {
            return res.status(404).json({ mensagem: "Nenhum caixa encontrado para este usuário." });
        }

        // SUM chega do MySQL como texto, por isso a conversão para número.
        var ranking = [];
        for (var i = 0; i < linhasRanking.length; i++) {
            ranking.push({
                idCaixa: linhasRanking[i].idCaixa,
                identificacao: linhasRanking[i].identificacao,
                mercado: linhasRanking[i].mercado,
                minutosFilaCheia: Number(linhasRanking[i].minutosFilaCheia)
            });
        }

        var historico = await dashboardCaixaModel.listarHistorico24h(usuarioId);

        return res.json({
            periodo: "ultimas_24_horas",
            ranking: ranking,
            historico: historico
        });
    } catch (erro) {
        console.error("Erro ao buscar dados do dashboard de caixas:", erro);
        return res.status(500).json({ mensagem: "Não foi possível carregar os dados do dashboard." });
    }
}

module.exports = {
    buscarDados: buscarDados
};
