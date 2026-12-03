function limparSessao() {
    sessionStorage.clear();
    window.location = "./login.html";
}

function checkLogin(){
    if (sessionStorage.ID_USUARIO && sessionStorage.EMAIL_USUARIO && sessionStorage.ID_USUARIO) {
      window.location.replace("dashboardCaixa.html");
    }
}