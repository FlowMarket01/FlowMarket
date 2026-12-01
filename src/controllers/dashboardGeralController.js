var dashboardGeralModel = require("../models/dashboardGeralModel");

// Lê o email da URL (?email=...), remove espaços e deixa em minúsculo
function lerEmail(req) {
    var email = req.query.email ? String(req.query.email).trim().toLowerCase() : "";
    var emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    return emailValido ? email : null;
}

// Arredonda para 1 casa decimal (ex.: 16.666 vira 16.7)
function arredondar(valor) {
    return Math.round(valor * 10) / 10;
}

// GET /dashboard/geral/progresso-diario?email=...
// Alimenta o gráfico "progresso diário no nível cheio das filas" (últimos 30 dias).
// Cada item diz: no dia X, o caixa Y ficou Z minutos em estado cheio.
function buscarProgressoDiario(req, res) {
    var email = lerEmail(req);

    if (!email) {
        return res.status(400).json({ mensagem: "Informe um email válido." });
    }

    return dashboardGeralModel.listarProgressoDiarioCheio(email)
        .then(function (linhas) {
            var registros = [];
            for (var i = 0; i < linhas.length; i++) {
                registros.push({
                    dia: linhas[i].dia,
                    idCaixa: linhas[i].idCaixa,
                    caixa: linhas[i].caixa,
                    mercado: linhas[i].mercado,
                    minutosCheio: Number(linhas[i].minutosCheio)
                });
            }

            return res.json({
                periodo: "ultimos_30_dias",
                registros: registros
            });
        })
        .catch(function (erro) {
            console.error("Erro ao buscar progresso diário no nível cheio:", erro);
            return res.status(500).json({ mensagem: "Não foi possível carregar o progresso diário." });
        });
}

// GET /dashboard/geral/tempo-por-estado?email=...
// Alimenta o gráfico "tempo total por estado da fila": acumulado dos últimos 30 dias
// de cada estado (leve, moderado e cheio).
function buscarTempoPorEstado(req, res) {
    var email = lerEmail(req);

    if (!email) {
        return res.status(400).json({ mensagem: "Informe um email válido." });
    }

    return Promise.all([
        dashboardGeralModel.listarMinutosLeveModerado30Dias(email),
        dashboardGeralModel.somarMinutosCheio30Dias(email)
    ])
        .then(function (resultados) {
            var leveModerado = resultados[0];
            var cheio = resultados[1];

            // Garante os três estados no retorno, mesmo quando algum não tem registros
            var minutosPorEstado = { leve: 0, moderado: 0, cheio: 0 };

            // 1 região ocupada = leve, 2 regiões ocupadas = moderado
            for (var i = 0; i < leveModerado.length; i++) {
                var regioes = Number(leveModerado[i].regioesOcupadas);
                if (regioes === 1) {
                    minutosPorEstado.leve = Number(leveModerado[i].minutos);
                } else if (regioes === 2) {
                    minutosPorEstado.moderado = Number(leveModerado[i].minutos);
                }
            }

            // O cheio vem dos alertas (mesma fonte do progresso diário)
            if (cheio.length > 0) {
                minutosPorEstado.cheio = Number(cheio[0].minutos) || 0;
            }

            var totalMinutos = minutosPorEstado.leve + minutosPorEstado.moderado + minutosPorEstado.cheio;

            // Percentual de cada estado sobre o tempo total acumulado no período
            var percentualPorEstado = { leve: 0, moderado: 0, cheio: 0 };
            if (totalMinutos > 0) {
                percentualPorEstado.leve = arredondar((minutosPorEstado.leve / totalMinutos) * 100);
                percentualPorEstado.moderado = arredondar((minutosPorEstado.moderado / totalMinutos) * 100);
                percentualPorEstado.cheio = arredondar((minutosPorEstado.cheio / totalMinutos) * 100);
            }

            return res.json({
                periodo: "ultimos_30_dias",
                minutosPorEstado: minutosPorEstado,
                percentualPorEstado: percentualPorEstado,
                totalMinutos: totalMinutos
            });
        })
        .catch(function (erro) {
            console.error("Erro ao buscar tempo por estado (visão geral):", erro);
            return res.status(500).json({ mensagem: "Não foi possível carregar o tempo por estado." });
        });
}

module.exports = {
    buscarProgressoDiario: buscarProgressoDiario,
    buscarTempoPorEstado: buscarTempoPorEstado
};