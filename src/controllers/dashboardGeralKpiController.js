var dashboardGeralKpiModel = require("../models/dashboardGeralKpiModel");

var DIAS_PERIODO = 30;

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

// Lê uma coluna de minutos da primeira linha. O SUM pode chegar como texto, por isso o Number().
function lerMinutos(linhas, coluna) {
    if (linhas.length === 0) {
        return 0;
    }
    return Number(linhas[0][coluna]) || 0;
}

// Transforma a descrição do caixa em um rótulo curto: "caixa-3 self-checkout" vira "Caixa 3".
// Se a descrição não seguir o padrão "caixa-N", devolve a descrição inteira.
// O número vem da descrição (e não do id_caixa) porque o id é global: no mercado 2, o id 8 é o "caixa-3".
function montarNomeCaixa(descricao) {
    var texto = String(descricao || "").trim();
    var partes = /^caixa[-\s]*(\d+)/i.exec(texto);
    if (partes) {
        return "Caixa " + partes[1];
    }
    return texto;
}

// GET /dashboard/geral/kpis?email=...
// Alimenta os 3 KPIs da visão geral (últimos 30 dias):
//   KPI 1 - média diária de tempo no nível cheio  -> mediaCheioPorDiaMinutos
//   KPI 2 - caixa mais cheio                      -> caixaMaisCheio (null se não houver alertas)
//   KPI 3 - tempo em estado cheio + comparação    -> tempoCheio (variacaoPercentual null se o período anterior for 0)
function buscarKpis(req, res) {
    var email = lerEmail(req);

    if (!email) {
        return res.status(400).json({ mensagem: "Informe um email válido." });
    }

    return Promise.all([
        dashboardGeralKpiModel.buscarMinutosCheioPorPeriodo(email),
        dashboardGeralKpiModel.buscarCaixaMaisCheio30Dias(email)
    ])
        .then(function (resultados) {
            var minutosAtual = lerMinutos(resultados[0], "minutosAtual");
            var minutosAnterior = lerMinutos(resultados[0], "minutosAnterior");
            var linhasCaixa = resultados[1];

            // KPI 1: total do período dividido pelos dias, arredondado para minutos inteiros
            var mediaCheioPorDiaMinutos = Math.round(minutosAtual / DIAS_PERIODO);

            // KPI 3: variação sobre o período anterior. Sem base de comparação (anterior = 0), fica null.
            var variacaoPercentual = null;
            if (minutosAnterior > 0) {
                variacaoPercentual = arredondar(((minutosAtual - minutosAnterior) / minutosAnterior) * 100);
            }

            // KPI 2: null quando não há nenhum alerta no período
            var caixaMaisCheio = null;
            if (linhasCaixa.length > 0) {
                caixaMaisCheio = {
                    idCaixa: linhasCaixa[0].idCaixa,
                    nome: montarNomeCaixa(linhasCaixa[0].caixa),
                    descricao: linhasCaixa[0].caixa,
                    minutos: Number(linhasCaixa[0].minutos) || 0,
                    diasComRegistro: Number(linhasCaixa[0].diasComRegistro) || 0
                };
            }

            return res.json({
                periodo: "ultimos_30_dias",
                mediaCheioPorDiaMinutos: mediaCheioPorDiaMinutos,
                tempoCheio: {
                    minutosAtual: minutosAtual,
                    minutosAnterior: minutosAnterior,
                    variacaoPercentual: variacaoPercentual
                },
                caixaMaisCheio: caixaMaisCheio
            });
        })
        .catch(function (erro) {
            console.error("Erro ao buscar os KPIs da visão geral:", erro);
            return res.status(500).json({ mensagem: "Não foi possível carregar os KPIs." });
        });
}

module.exports = {
    buscarKpis: buscarKpis
};