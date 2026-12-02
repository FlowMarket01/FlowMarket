var database = require("../database/config");

function consultarQtdCaixaCheio(email) {

    var instrucaoSql = `
    SELECT * FROM vw_kpi_caixa_cheio
    WHERE u.email = ?;
    `;

    return database.executar(instrucaoSql, [email]);
}

function consultarImpactoEstimado(email) {
    var instrucaoSql = `
    SELECT * FROM vw_kpi_impactto_estimado
    WHERE u.email = ?;
    `;

    return database.executar(instrucaoSql, [email]);
}

module.exports = {
    consultarQtdCaixaCheio,
    consultarImpactoEstimado
};
