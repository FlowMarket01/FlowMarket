var database = require("../database/config");

// Intervalo, em minutos, entre uma leitura e a próxima dos sensores.
// Cada "foto" da fila vale esse tempo ao acumular minutos de leve e moderado.
var INTERVALO_LEITURA_MINUTOS = 5;

// Minutos em estado cheio por dia e por caixa nos últimos 30 dias (hoje e os 29 dias anteriores).
// Só aparecem os dias em que houve alerta de fila cheia.
function listarProgressoDiarioCheio(email) {
    var instrucaoSql = `
        SELECT
            DATE_FORMAT(alerta.data_alerta, '%Y-%m-%d') AS dia,
            caixa.id_caixa AS idCaixa,
            caixa.descricao AS caixa,
            mercado.nome_fantasia AS mercado,
            SUM(alerta.duracao) / 60 AS minutosCheio
        FROM usuario
            JOIN mercado
                ON mercado.fk_usuario = usuario.id_usuario
            JOIN caixa
                ON caixa.fk_mercado = mercado.id_mercado
            JOIN alerta
                ON alerta.fk_caixa = caixa.id_caixa
                AND alerta.fk_mercado = caixa.fk_mercado
        WHERE usuario.email = ?
            AND DATEDIFF(CURDATE(), alerta.data_alerta) BETWEEN 0 AND 29
        GROUP BY alerta.data_alerta, caixa.id_caixa, caixa.descricao, mercado.nome_fantasia
        ORDER BY alerta.data_alerta, caixa.id_caixa;
    `;

    return database.executar(instrucaoSql, [email]);
}

// Total de minutos em estado cheio nos últimos 30 dias, somando os alertas de todos os caixas do usuário.
function somarMinutosCheio30Dias(email) {
    var instrucaoSql = `
        SELECT
            IFNULL(SUM(alerta.duracao), 0) / 60 AS minutos
        FROM usuario
            JOIN mercado
                ON mercado.fk_usuario = usuario.id_usuario
            JOIN alerta
                ON alerta.fk_mercado = mercado.id_mercado
        WHERE usuario.email = ?
            AND DATEDIFF(CURDATE(), alerta.data_alerta) BETWEEN 0 AND 29;
    `;

    return database.executar(instrucaoSql, [email]);
}

// Minutos acumulados nos últimos 30 dias em estados leve e moderado.
// Para cada instante, considera a leitura mais recente de cada sensor do caixa.
function listarMinutosLeveModerado30Dias(email) {
    var instrucaoSql = `
        SELECT
            estados.regioesOcupadas AS regioesOcupadas,
            COUNT(*) * ? AS minutos
        FROM (
            SELECT
                snapshots.fk_mercado,
                snapshots.fk_caixa,
                snapshots.data_leitura,
                COUNT(DISTINCT CASE
                    WHEN leitura_atual.valor_leitura = 1 THEN sensor_atual.fk_regiao_fila
                END) AS regioesOcupadas
            FROM (
                SELECT DISTINCT
                    sensor.fk_mercado,
                    sensor.fk_caixa,
                    leitura.data_leitura
                FROM sensor
                    JOIN leitura
                        ON leitura.fk_sensor = sensor.id_sensor
                WHERE DATEDIFF(CURDATE(), DATE(leitura.data_leitura)) BETWEEN 0 AND 29
            ) AS snapshots
                JOIN sensor AS sensor_atual
                    ON sensor_atual.fk_mercado = snapshots.fk_mercado
                    AND sensor_atual.fk_caixa = snapshots.fk_caixa
                JOIN leitura AS leitura_atual
                    ON leitura_atual.id_leitura = (
                        SELECT leitura_anterior.id_leitura
                        FROM leitura AS leitura_anterior
                        WHERE leitura_anterior.fk_sensor = sensor_atual.id_sensor
                            AND leitura_anterior.data_leitura <= snapshots.data_leitura
                        ORDER BY leitura_anterior.data_leitura DESC, leitura_anterior.id_leitura DESC
                        LIMIT 1
                    )
            GROUP BY
                snapshots.fk_mercado,
                snapshots.fk_caixa,
                snapshots.data_leitura
        ) AS estados
            JOIN mercado
                ON mercado.id_mercado = estados.fk_mercado
            JOIN usuario
                ON usuario.id_usuario = mercado.fk_usuario
        WHERE usuario.email = ?
            AND estados.regioesOcupadas IN (1, 2)
        GROUP BY estados.regioesOcupadas;
    `;

    return database.executar(instrucaoSql, [INTERVALO_LEITURA_MINUTOS, email]);
}

module.exports = {
    listarProgressoDiarioCheio: listarProgressoDiarioCheio,
    somarMinutosCheio30Dias: somarMinutosCheio30Dias,
    listarMinutosLeveModerado30Dias: listarMinutosLeveModerado30Dias
};