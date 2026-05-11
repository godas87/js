(function(jQuery) {
  var BAZAR = window.BAZAR || {};    
  BAZAR.login = function() {
      // Inicializar visualização de senha
      new bazarViewPassword();
      // Inicializar processamento de formulário
      new bazarFormProcess( 'form-login' );
      // Inicializar funcionalidade de reativação de conta
      if (typeof BAZAR !== 'undefined' && typeof BAZAR.userCancelReactivate === 'function') {
        BAZAR.userCancelReactivate();
      }
  };
  window.BAZAR = BAZAR;
})(jQuery);