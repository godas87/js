(function () {
  var BAZAR = window.BAZAR || {};
  BAZAR.cadastroInserir = function () {
    // Nome e sobrenome: cada campo aceita apenas 1 palavra
    if (typeof BAZAR.cadastroNomeSobrenome === "function") {
      BAZAR.cadastroNomeSobrenome();
    }

    // //reset values
    // let inputs = [
    //     '[name="senha"]',
    //     '[name="confirmar_senha"]'
    // ];
    // if( inputs.length > 0 ){
    //     inputs.forEach( input => {
    //         if( typeof document.querySelectorAll(input) !== 'undefined' ){
    //             document.querySelectorAll(input).forEach(input => input.value = '');
    //         }
    //     });
    // }

    // Processamento de formulário - js/classes/bazarFormProcess.js
    if (typeof bazarFormProcess !== "undefined") {
      new bazarFormProcess("form-cadastro-inserir");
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

    // Inicializar funcionalidade de reativação de conta
    if (
      typeof BAZAR !== "undefined" &&
      typeof BAZAR.userCancelReactivate === "function"
    ) {
      BAZAR.userCancelReactivate();
    }
  };
  window.BAZAR = BAZAR;
})();
