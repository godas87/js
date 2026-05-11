(function (jQuery) {
  var BAZAR = window.BAZAR || {};
  BAZAR.cadastroEditar = function () {
    //reset values
    // let inputs = ['[name="new_senha1"]', '[name="new_senha2"]'];
    // inputs.forEach((input) => {
    //   if (typeof document.querySelectorAll(input) !== "undefined") {
    //     document.querySelectorAll(input).forEach((input) => (input.value = ""));
    //   }
    // });
    // Nome e sobrenome: cada campo aceita apenas 1 palavra
    if (typeof BAZAR.cadastroNomeSobrenome === "function") {
      BAZAR.cadastroNomeSobrenome();
    }
    // Configurar date picker - js/classes/datePickerConfig.js
    if (typeof datePickerConfig !== "undefined") {
      new datePickerConfig();
    }
    // Configurar mask fields - js/classes/jQueryMaskFields.js
    if (typeof jQueryMaskFields !== "undefined") {
      new jQueryMaskFields();
    }
    //check input acept termos - js/classes/bazarFormLegalTerms.js
    if (typeof bazarFormLegalTerms !== "undefined") {
      new bazarFormLegalTerms();
    }
    // Inicializar visualização de senha - js/classes/bazarViewPassword.js
    if (typeof bazarViewPassword !== "undefined") {
      new bazarViewPassword();
    }
    // Processamento de formulário - js/classes/bazarFormProcess.js
    if (typeof bazarFormProcess !== "undefined") {
      new bazarFormProcess("form-cadastro-editar");
    }
    // Inicializar modal de cancelamento de conta
    if (
      typeof BAZAR !== "undefined" &&
      typeof BAZAR.userCancelAccount === "function"
    ) {
      BAZAR.userCancelAccount();
    }
  };
  window.BAZAR = BAZAR;
})(jQuery);
