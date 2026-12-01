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
            SUM(alerta.duracao) AS minutosCheio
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
            IFNULL(SUM(alerta.duracao), 0) AS minutos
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

// Minutos acumulados nos últimos 30 dias com a fila leve (1 região ocupada) e moderada (2 regiões ocupadas).
// Usa a view vw_estado_fila_caixa (veja o script SQL de apoio), que conta quantas regiões
// de cada caixa estavam ocupadas em cada minuto de leitura.
function listarMinutosLeveModerado30Dias(email) {
    var instrucaoSql = `
        SELECT
            vw_estado_fila_caixa.regioes_ocupadas AS regioesOcupadas,
            COUNT(*) * ? AS minutos
        FROM usuario
            JOIN mercado
                ON mercado.fk_usuario = usuario.id_usuario
            JOIN vw_estado_fila_caixa
                ON vw_estado_fila_caixa.fk_mercado = mercado.id_mercado
        WHERE usuario.email = ?
            AND DATEDIFF(CURDATE(), vw_estado_fila_caixa.dia_leitura) BETWEEN 0 AND 29
            AND vw_estado_fila_caixa.regioes_ocupadas IN (1, 2)
        GROUP BY vw_estado_fila_caixa.regioes_ocupadas;
    `;

    return database.executar(instrucaoSql, [INTERVALO_LEITURA_MINUTOS, email]);
}

module.exports = {
    listarProgressoDiarioCheio: listarProgressoDiarioCheio,
    somarMinutosCheio30Dias: somarMinutosCheio30Dias,
    listarMinutosLeveModerado30Dias: listarMinutosLeveModerado30Dias
};