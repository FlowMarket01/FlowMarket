var mysql = require("mysql2");

// CONEXÃO DO BANCO MYSQL SERVER
var mySqlConfig = {
    host: "localhost",
    database: "flowmarket", // confirme o nome exato do seu banco
    user: "flowmarket_api", // troque de 'root' para 'flowmarket_api'
    password: "1408Tech!",
    port: 3306
};

function executar(instrucao, valores) {

    if (process.env.AMBIENTE_PROCESSO !== "producao" && process.env.AMBIENTE_PROCESSO !== "desenvolvimento") {
        console.log("\nO AMBIENTE (produção OU desenvolvimento) NÃO FOI DEFINIDO EM .env OU dev.env OU app.js\n");
        return Promise.reject("AMBIENTE NÃO CONFIGURADO EM .env");
    }

    return new Promise(function (resolve, reject) {
        var conexao = mysql.createConnection(mySqlConfig);
        conexao.query(instrucao, valores || [], function (erro, resultados) {
            conexao.end(function (erroAoFechar) {
                if (erroAoFechar) {
                    console.error("Erro ao encerrar conexão com o MySQL:", erroAoFechar);
                }
            });
            if (erro) {
                reject(erro);
                return;
            }
            resolve(resultados);
        });
    });
}

module.exports = {
    executar
};