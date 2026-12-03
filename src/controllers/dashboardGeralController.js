var dashboardGeralModel = require("../models/dashboardGeralModel");
//importa os modulos ou as funções de select do models para serem executadas

function lerEmail(req) {
    var email = req.query.email ? String(req.query.email).trim().toLowerCase() : "";
    // lê o parametro de email e faz a conversão para string e retira seus espaços com .trim e converte tudo para minúsculo e vê se o email usa "";
    var emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    //faz uma verificação usando o .test para ver se o email tem o formato esperado(ex:nome@dominio.extensao)
    return emailValido ? email : null;
    // retorna se o emial está normalizado 
}


function arredondar(valor) {
    return Math.round(valor * 10) / 10;
}// deixa os percentuais da dashboar com apenas uma casa decimal para melhorar o entendimento e aoresentação dos dados no gráfico.


function buscarProgressoDiario(req, res) {
    var email = lerEmail(req);
    // lê o parametro de email recebido pela requisição

    if (!email) {
        return res.status(400).json({ mensagem: "Informe um email válido." });
    }// faz a primeira tratativa de http, verificando se o email é válido 

    return dashboardGeralModel.listarProgressoDiarioCheio(email)
    // faz a consulta usando as ferramentas importados na linha 1 para fazer a busca dos registros de fila cheia dos últimos 30 dias.
        .then(function (linhas) {
        // o then roda a consulta do sql é feita com sucesso, linhas e a lista de resultados da consulta que ainda precisa ser tratada para ser implementada nos gráficos
            var registros = [];
            // váriavel responsável por armazenar posteriormente as infromações que vai ser tratadas da consulta do sql em models.
            for (var i = 0; i < linhas.length; i++) {
                registros.push({
                    dia: linhas[i].dia,
                    idCaixa: linhas[i].idCaixa,
                    caixa: linhas[i].caixa,
                    mercado: linhas[i].mercado,
                    minutosCheio: Number(linhas[i].minutosCheio)
                });// usando um laço de repeticação para fazer a veredura dos dias e separar as infromações.
            }

            return res.json({
                periodo: "ultimos_30_dias",
                registros: registros
            });// faz o envio das informações tratadas para que o front end possa implementar nos gráficos
        })
        .catch(function (erro) {
            console.error("Erro ao buscar progresso diário no nível cheio:", erro);
            return res.status(500).json({ mensagem: "Não foi possível carregar o progresso diário." });
        });// tratamento de algum erro inesperado
}


function buscarTempoPorEstado(req, res) {
    // lê o email enviado na requisição para buscar os dados do usuário certo
    var email = lerEmail(req);

    if (!email) {
        // se o email não for válido, responde com erro 400 e encerra a função
        return res.status(400).json({ mensagem: "Informe um email válido." });
    }

    // executa as duas consultas ao mesmo tempo: uma busca os estados leve e moderado, e a outra busca o estado cheio
    return Promise.all([
        dashboardGeralModel.listarMinutosLeveModerado30Dias(email),
        dashboardGeralModel.somarMinutosCheio30Dias(email)
    ])
        .then(function (resultados) {
            // separa os resultados na mesma ordem em que as consultas foram chamadas
            var leveModerado = resultados[0];
            var cheio = resultados[1];

            // Garante os três estados no retorno, mesmo quando algum não tem registros
            var minutosPorEstado = { leve: 0, moderado: 0, cheio: 0 };

            // 1 região ocupada = leve, 2 regiões ocupadas = moderado
            for (var i = 0; i < leveModerado.length; i++) {
                var regioes = Number(leveModerado[i].regioesOcupadas);
                if (regioes === 1) {
                    minutosPorEstado.leve = Number(leveModerado[i].minutos);
                } else if (regioes === 2) {
                    minutosPorEstado.moderado = Number(leveModerado[i].minutos);
                }
            }

            // O cheio vem dos alertas (mesma fonte do progresso diário)
            if (cheio.length > 0) {
                minutosPorEstado.cheio = Number(cheio[0].minutos) || 0;
            }

            // soma os minutos dos três estados para usar no cálculo dos percentuais
            var totalMinutos = minutosPorEstado.leve + minutosPorEstado.moderado + minutosPorEstado.cheio;

            // Percentual de cada estado sobre o tempo total acumulado no período
            var percentualPorEstado = { leve: 0, moderado: 0, cheio: 0 };
            if (totalMinutos > 0) {
                // só calcula os percentuais quando existe tempo acumulado, evitando divisão por zero
                percentualPorEstado.leve = arredondar((minutosPorEstado.leve / totalMinutos) * 100);
                percentualPorEstado.moderado = arredondar((minutosPorEstado.moderado / totalMinutos) * 100);
                percentualPorEstado.cheio = arredondar((minutosPorEstado.cheio / totalMinutos) * 100);
            }

            // envia para o front-end os minutos e percentuais de cada estado e o total do período
            return res.json({
                periodo: "ultimos_30_dias",
                minutosPorEstado: minutosPorEstado,
                percentualPorEstado: percentualPorEstado,
                totalMinutos: totalMinutos
            });
        })
        .catch(function (erro) {
            // registra o erro no servidor e responde com erro 500 caso alguma consulta falhe
            console.error("Erro ao buscar tempo por estado (visão geral):", erro);
            return res.status(500).json({ mensagem: "Não foi possível carregar o tempo por estado." });
        });
}

// disponibiliza as funções para que o arquivo de rotas possa chamá-las
module.exports = {
    buscarProgressoDiario: buscarProgressoDiario,
    buscarTempoPorEstado: buscarTempoPorEstado
};