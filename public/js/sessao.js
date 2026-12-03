function preencherDadosContato(formulario) {
    formulario.elements.nome.value = sessionStorage.getItem("NOME_USUARIO") || "";
    formulario.elements.email.value = sessionStorage.getItem("EMAIL_USUARIO") || "";
}

function limparSessao() {
    sessionStorage.clear();
    window.location = "./login.html";
}

function checkLogin(){
    if (sessionStorage.ID_USUARIO && sessionStorage.EMAIL_USUARIO && sessionStorage.ID_USUARIO) {
      window.location.replace("dashboardCaixa.html");
    }
}