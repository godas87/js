(function(jQuery) {
  var BAZAR = window.BAZAR || {};
  BAZAR.headerScroll = function() {

    jQuery(document).ready(function($) {
      const header = $('.form-header');
      let lastScroll = 0;
      const scrollThreshold = bazarHeader.threshold;
  
      $(window).on('scroll', function() {
          const currentScroll = $(this).scrollTop();
          
          // Adiciona classe fixed quando rolar além do threshold
          if (currentScroll > scrollThreshold) {
              header.addClass('fixed');
          } else {
              header.removeClass('fixed hidden');
              return;
          }
  
          // Esconde o header ao rolar para baixo
          if (currentScroll > lastScroll) {
              header.addClass('hidden');
          } 
          // Mostra o header ao rolar para cima
          else {
              header.removeClass('hidden');
          }
  
          lastScroll = currentScroll;
      });
    }); 

  }
})(jQuery);