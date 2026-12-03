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
    SELECT * FROM vw_kpi_impacto_estimado
    WHERE email = ?;
    `;

    return database.executar(instrucaoSql, [email]);
}

module.exports = {
    consultarQtdCaixaCheio,
    consultarImpactoEstimado
};
