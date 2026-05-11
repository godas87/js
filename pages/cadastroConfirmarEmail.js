(function(jQuery) {
  var BAZAR = window.BAZAR || {};    
  BAZAR.cadastroConfirmarEmail = function() {
      // Controle de formulário - js/classes/bazarFormProcess.js
      if (typeof bazarFormProcess !== 'undefined') {
        new bazarFormProcess( 'form-cadastro-confirmar-email' );
      }
  };
  window.BAZAR = BAZAR;
})(jQuery);