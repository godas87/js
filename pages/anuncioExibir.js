(function(jQuery) {
    var BAZAR = window.BAZAR || {};
    BAZAR.anuncioExibir = function() {
        
      new bazarScreenshot();

      BAZAR.checkoutStripe();      
      BAZAR.anuncioExcluir();
      // Inicializar marcar como vendido se disponível
      if( typeof BAZAR.anuncioMarcarVendido !== 'undefined' ){
          BAZAR.anuncioMarcarVendido();
      }

    };
    window.BAZAR = BAZAR;
})(jQuery);