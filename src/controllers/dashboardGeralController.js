var dashboardGeralModel = require("../models/dashboardGeralModel");

var NIVEIS = ["vazio", "leve", "moderado", "cheio"];
var DIAS_PADRAO = 30;
var DIAS_MAXIMO = 90;

// Lê o email da URL (?email=...), remove espaços e deixa em minúsculo
function lerEmail(req) {
    var email = req.query.email ? String(req.query.email).trim().toLowerCase() : "";
    var emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    return emailValido ? email : null;
}

// Lê ?dias=... (padrão 30), aceitando somente inteiros entre 1 e 90
function lerDias(req) {
    var dias = req.query.dias === undefined ? DIAS_PADRAO : parseInt(req.query.dias, 10);
    if (!Number.isInteger(dias) || dias < 1 || dias > DIAS_MAXIMO) {
        return null;
    }
    return dias;
}

// Arredonda para 1 casa decimal (ex.: 16.666 vira 16.7)
function arredondar(valor) {
    return Math.round(valor * 10) / 10;
}

// GET /dashboard/geral/progresso-diario?email=...&dias=30
// Alimenta o gráfico de linha e o KPI "Média diária de ocupação crítica"
function buscarProgressoDiario(req, res) {
    var email = lerEmail(req);
    var dias = lerDias(req);

    if (!email) {
        return res.status(400).json({ mensagem: "Informe um email válido." });
    }
    if (!dias) {
        return res.status(400).json({ mensagem: "Informe dias entre 1 e 90." });
    }

    return dashboardGeralModel.buscarProgressoDiario(email, dias)
        .then(function (linhas) {
            var serie = [];
            var somaPercentuais = 0;
            var numeroCaixas = 0;

            for (var i = 0; i < linhas.length; i++) {
                var linha = linhas[i];
                var percentualBruto = 0;
                if (linha.minutosDisponiveis > 0) {
                    percentualBruto = (linha.minutosCheio / linha.minutosDisponiveis) * 100;
                }

                somaPercentuais += percentualBruto;
                numeroCaixas = linha.numeroCaixas;
                serie.push({
                    dia: linha.dia,
                    minutosCheio: linha.minutosCheio,
                    percentual: arredondar(percentualBruto)
                });
            }

            var mediaPercentualDiario = 0;
            if (linhas.length > 0) {
                mediaPercentualDiario = arredondar(somaPercentuais / linhas.length);
            }

            return res.json({
                dias: dias,
                numeroCaixas: numeroCaixas,
                mediaPercentualDiario: mediaPercentualDiario,
                serie: serie
            });
        })
        .catch(function (erro) {
            console.error("Erro ao buscar progresso diário no nível cheio:", erro);
            return res.status(500).json({ mensagem: "Não foi possível carregar o progresso diário." });
        });
}

// GET /dashboard/geral/tempo-por-estado?email=...&dias=30
// Alimenta o gráfico de pizza e o KPI "Tempo em estado cheio"
function buscarTempoPorEstado(req, res) {
    var email = lerEmail(req);
    var dias = lerDias(req);

    if (!email) {
        return res.status(400).json({ mensagem: "Informe um email válido." });
    }
    if (!dias) {
        return res.status(400).json({ mensagem: "Informe dias entre 1 e 90." });
    }

    return dashboardGeralModel.buscarTempoPorEstado(email, dias)
        .then(function (linhas) {
            // Garante os quatro níveis no retorno, mesmo quando algum não tem registros
            var minutosPorEstado = { vazio: 0, leve: 0, moderado: 0, cheio: 0 };
            for (var i = 0; i < linhas.length; i++) {
                if (NIVEIS.indexOf(linhas[i].nivel) !== -1) {
                    minutosPorEstado[linhas[i].nivel] = Number(linhas[i].minutos) || 0;
                }
            }

            var totalMinutos = 0;
            for (var j = 0; j < NIVEIS.length; j++) {
                totalMinutos += minutosPorEstado[NIVEIS[j]];
            }

            // Percentual de cada nível sobre o tempo total registrado no período
            var percentualPorEstado = { vazio: 0, leve: 0, moderado: 0, cheio: 0 };
            if (totalMinutos > 0) {
                for (var k = 0; k < NIVEIS.length; k++) {
                    var nivel = NIVEIS[k];
                    percentualPorEstado[nivel] = arredondar((minutosPorEstado[nivel] / totalMinutos) * 100);
                }
            }

            return res.json({
                dias: dias,
                minutosPorEstado: minutosPorEstado,
                percentualPorEstado: percentualPorEstado,
                totalMinutos: totalMinutos,
                mediaCheioPorDiaMinutos: arredondar(minutosPorEstado.cheio / dias)
            });
        })
        .catch(function (erro) {
            console.error("Erro ao buscar tempo por estado (visão geral):", erro);
            return res.status(500).json({ mensagem: "Não foi possível carregar o tempo por estado." });
        });
}

// GET /dashboard/geral/caixa-mais-cheio?email=...&dias=30
// Alimenta o KPI "Caixa mais cheio". Retorna null se não houver registros de cheio.
function buscarCaixaMaisCheio(req, res) {
    var email = lerEmail(req);
    var dias = lerDias(req);

    if (!email) {
        return res.status(400).json({ mensagem: "Informe um email válido." });
    }
    if (!dias) {
        return res.status(400).json({ mensagem: "Informe dias entre 1 e 90." });
    }

    return Promise.all([
        dashboardGeralModel.buscarMinutosCheioPorCaixa(email, dias),
        dashboardGeralModel.buscarDiasComCheioPorCaixa(email, dias)
    ])
        .then(function (resultados) {
            var ranking = resultados[0];
            var diasPorCaixa = resultados[1];

            if (ranking.length === 0) {
                return res.json(null);
            }

            var topo = ranking[0];
            var diasComRegistro = 0;
            for (var i = 0; i < diasPorCaixa.length; i++) {
                if (diasPorCaixa[i].idCaixa === topo.idCaixa) {
                    diasComRegistro = Number(diasPorCaixa[i].diasComRegistro) || 0;
                }
            }

            return res.json({
                identificacao: topo.identificacao,
                minutosEmCheio: topo.minutosEmCheio,
                diasComRegistro: diasComRegistro
            });
        })
        .catch(function (erro) {
            console.error("Erro ao buscar caixa mais cheio:", erro);
            return res.status(500).json({ mensagem: "Não foi possível carregar o caixa mais cheio." });
        });
}

module.exports = {
    buscarProgressoDiario,
    buscarTempoPorEstado,
    buscarCaixaMaisCheio
};