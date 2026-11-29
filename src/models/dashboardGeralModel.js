var database = require("../database/config");

// Monta a lista de dias do período (CTE recursiva).
// Com dias = 30, gera de hoje-29 até hoje. Usada pelas consultas diárias.
var CTE_DIAS = `
        WITH RECURSIVE dias AS (
            SELECT CAST(DATE(NOW()) AS DATETIME) - INTERVAL (? - 1) DAY AS dia
            UNION ALL
            SELECT dia + INTERVAL 1 DAY
            FROM dias
            WHERE dia + INTERVAL 1 DAY <= NOW()
        )
`;

function buscarProgressoDiario(email, dias) {
    // Para cada dia do período, retorna os minutos em estado "cheio" somados
    // de todos os caixas do usuário e os minutos disponíveis naquele dia
    // (número de caixas x minutos já decorridos do dia, no máximo 1440).
    var instrucaoSql = CTE_DIAS + `,
        caixasDoUsuario AS (
            SELECT caixa.idCaixa
            FROM usuario
            JOIN mercado ON mercado.fk_idUsuario = usuario.idUsuario
            JOIN caixa ON caixa.fk_idMercado = mercado.idMercado
            WHERE usuario.email = ?
        ),
        totalCaixas AS (
            SELECT COUNT(*) AS numeroCaixas FROM caixasDoUsuario
        )
        SELECT
            dias.dia,
            totalCaixas.numeroCaixas,
            totalCaixas.numeroCaixas * LEAST(1440, TIMESTAMPDIFF(MINUTE, dias.dia, NOW())) AS minutosDisponiveis,
            CAST(COALESCE(SUM(CASE
                WHEN estadoFila.nivel = 'cheio' THEN TIMESTAMPDIFF(
                    MINUTE,
                    GREATEST(estadoFila.inicio, dias.dia),
                    LEAST(COALESCE(estadoFila.fim, NOW()), dias.dia + INTERVAL 1 DAY, NOW())
                )
            END), 0) AS UNSIGNED) AS minutosCheio
        FROM dias
        CROSS JOIN totalCaixas
        LEFT JOIN estadoFila
            ON estadoFila.idCaixa IN (SELECT idCaixa FROM caixasDoUsuario)
           AND estadoFila.inicio < dias.dia + INTERVAL 1 DAY
           AND COALESCE(estadoFila.fim, NOW()) > dias.dia
        GROUP BY dias.dia, totalCaixas.numeroCaixas
        ORDER BY dias.dia;
    `;

    return database.executar(instrucaoSql, [dias, email]);
}

function buscarTempoPorEstado(email, dias) {
    // Soma, por nível (vazio, leve, moderado, cheio), os minutos do período
    // em todos os caixas do usuário. Os intervalos são recortados na janela.
    var instrucaoSql = `
        SELECT
            estadoFila.nivel,
            CAST(SUM(TIMESTAMPDIFF(
                MINUTE,
                GREATEST(estadoFila.inicio, NOW() - INTERVAL ? DAY),
                LEAST(COALESCE(estadoFila.fim, NOW()), NOW())
            )) AS UNSIGNED) AS minutos
        FROM usuario
        JOIN mercado ON mercado.fk_idUsuario = usuario.idUsuario
        JOIN caixa ON caixa.fk_idMercado = mercado.idMercado
        JOIN estadoFila ON estadoFila.idCaixa = caixa.idCaixa
        WHERE usuario.email = ?
            AND estadoFila.inicio < NOW()
            AND COALESCE(estadoFila.fim, NOW()) > NOW() - INTERVAL ? DAY
        GROUP BY estadoFila.nivel;
    `;

    return database.executar(instrucaoSql, [dias, email, dias]);
}

function buscarMinutosCheioPorCaixa(email, dias) {
    // Minutos em estado "cheio" por caixa no período, do maior para o menor
    var instrucaoSql = `
        SELECT
            caixa.idCaixa,
            caixa.identificacao,
            CAST(SUM(TIMESTAMPDIFF(
                MINUTE,
                GREATEST(estadoFila.inicio, NOW() - INTERVAL ? DAY),
                LEAST(COALESCE(estadoFila.fim, NOW()), NOW())
            )) AS UNSIGNED) AS minutosEmCheio
        FROM usuario
        JOIN mercado ON mercado.fk_idUsuario = usuario.idUsuario
        JOIN caixa ON caixa.fk_idMercado = mercado.idMercado
        JOIN estadoFila ON estadoFila.idCaixa = caixa.idCaixa
        WHERE usuario.email = ?
            AND estadoFila.nivel = 'cheio'
            AND estadoFila.inicio < NOW()
            AND COALESCE(estadoFila.fim, NOW()) > NOW() - INTERVAL ? DAY
        GROUP BY caixa.idCaixa, caixa.identificacao
        ORDER BY minutosEmCheio DESC;
    `;

    return database.executar(instrucaoSql, [dias, email, dias]);
}

function buscarDiasComCheioPorCaixa(email, dias) {
    // Quantos dias diferentes do período tiveram algum registro de "cheio" por caixa
    var instrucaoSql = CTE_DIAS + `
        SELECT
            caixa.idCaixa,
            COUNT(DISTINCT dias.dia) AS diasComRegistro
        FROM dias
        JOIN estadoFila
            ON estadoFila.nivel = 'cheio'
           AND estadoFila.inicio < dias.dia + INTERVAL 1 DAY
           AND COALESCE(estadoFila.fim, NOW()) > dias.dia
        JOIN caixa ON caixa.idCaixa = estadoFila.idCaixa
        JOIN mercado ON mercado.idMercado = caixa.fk_idMercado
        JOIN usuario ON usuario.idUsuario = mercado.fk_idUsuario
        WHERE usuario.email = ?
        GROUP BY caixa.idCaixa;
    `;

    return database.executar(instrucaoSql, [dias, email]);
}

module.exports = {
    buscarProgressoDiario,
    buscarTempoPorEstado,
    buscarMinutosCheioPorCaixa,
    buscarDiasComCheioPorCaixa
};