var database = require("../database/config");

function buscarQtdCaixaCheio(email)  {

    var instrucaoSql = `
    SELECT * FROM vw_kpi_caixa_cheio
    WHERE c.fk_mercado = ?;
    `;

    return database.executar(instrucaoSql, [email]);
}

function buscarTempoTotalCheio(email) {

    var instrucaoSql = `
    SELECT * FROM vw_kpi_tempo_total_cheio
    WHERE c.fk_mercado = ?;
    `;

    return database.executar(instrucaoSql, [email]);
}

module.exports = {
    buscarQtdCaixaCheio,
    buscarTempoTotalCheio
};