(function (jQuery) {
  var BAZAR = window.BAZAR || {};
  BAZAR.alterarSenha = function () {
    // Inicializar visualização de senha
    new bazarViewPassword();
    // Inicializar processamento de formulário
    if (typeof bazarFormProcess !== "undefined") {
      new bazarFormProcess("form-alterar-senha");
    }
  };
  window.BAZAR = BAZAR;
})(jQuery);
