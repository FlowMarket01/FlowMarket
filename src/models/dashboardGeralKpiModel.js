var database = require("../database/config");

// Os SELECTs pesados (JOINs, janela de 30 dias, somas) moram nas VIEWS do banco
// (veja views_kpis.sql). Aqui o model só consulta a view, filtrando pelo email.

// KPI 1 e KPI 3: devolve UMA linha com minutosAtual (0 a 29 dias atrás)
// e minutosAnterior (30 a 59 dias atrás), somando todos os caixas do usuário.
function buscarMinutosCheioPorPeriodo(email) {
    var instrucaoSql = `
        SELECT * FROM vw_kpi_minutos_cheio
        WHERE email = ?;
    `;

    return database.executar(instrucaoSql, [email]);
}

// KPI 2: caixa com mais minutos em estado cheio nos últimos 30 dias.
// A view traz um registro por caixa; aqui escolhemos o primeiro do ranking.
// Em empate de minutos, vence o menor idCaixa. Vazio quando o usuário não tem alertas.
function buscarCaixaMaisCheio30Dias(email) {
    var instrucaoSql = `
        SELECT * FROM vw_kpi_minutos_por_caixa
        WHERE email = ?
        ORDER BY minutos DESC, idCaixa
        LIMIT 1;
    `;

    return database.executar(instrucaoSql, [email]);
}

module.exports = {
    buscarMinutosCheioPorPeriodo: buscarMinutosCheioPorPeriodo,
    buscarCaixaMaisCheio30Dias: buscarCaixaMaisCheio30Dias
};