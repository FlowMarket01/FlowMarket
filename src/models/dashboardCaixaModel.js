var database = require("../database/config"); 

// Minutos em estado cheio de cada caixa do usuário (gráfico de barras).
// A tabela alerta guarda a data (DATE) e a duração em minutos de cada alerta de fila cheia,
// então a janela de 24 horas é aproximada por "hoje e ontem" (DATEDIFF entre 0 e 1 dia).
// O LEFT JOIN mantém na lista os caixas sem nenhum alerta (0 minutos).
function listarMinutosCheio24h(usuarioId) {
    var instrucaoSql = `
        SELECT
            caixa.id_caixa AS idCaixa,
            caixa.descricao AS identificacao,
            mercado.nome_fantasia AS mercado,
            IFNULL(SUM(alerta.duracao), 0) AS minutosFilaCheia
        FROM mercado
            JOIN caixa
                ON caixa.fk_mercado = mercado.id_mercado
            LEFT JOIN alerta
                ON alerta.fk_caixa = caixa.id_caixa
                AND alerta.fk_mercado = caixa.fk_mercado
                AND DATEDIFF(CURDATE(), alerta.data_alerta) BETWEEN 0 AND 1
        WHERE mercado.fk_usuario = ?
        GROUP BY caixa.id_caixa, caixa.descricao, mercado.nome_fantasia
        ORDER BY minutosFilaCheia DESC, caixa.id_caixa;
    `;

    return database.executar(instrucaoSql, [usuarioId]);
}

// Histórico de leituras nas últimas 24 horas a partir da view (gráfico de linhas)
function listarHistorico24h(usuarioId) {
    var instrucaoSql = `
        SELECT
            id_caixa AS idCaixa,
            fk_mercado AS idMercado,
            identificacao,
            inicio,
            nivel
        FROM vw_pico_ocupacao_caixa
        WHERE fk_usuario = ?
            AND inicio >= DATE_SUB(NOW(), INTERVAL 1 DAY)
            AND inicio <= NOW()
        ORDER BY inicio ASC;
    `;

    return database.executar(instrucaoSql, [usuarioId]);
}

module.exports = {
    listarMinutosCheio24h: listarMinutosCheio24h,
    listarHistorico24h: listarHistorico24h
};
