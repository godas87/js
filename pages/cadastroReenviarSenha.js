(function(jQuery) {
  var BAZAR = window.BAZAR || {};    
  BAZAR.cadastroReenviarSenha = function() {
      // Inicializar processamento de formulário
      if (typeof bazarFormProcess !== 'undefined') {
        new bazarFormProcess( 'form-reenvio-senha' );
      }
  };
  window.BAZAR = BAZAR;
})(jQuery);