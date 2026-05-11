(function($) {
  var BAZAR = window.BAZAR || {};
  BAZAR.landing = function() {

      const faq = new toogleUl();

      // Show Content
      const content = document.getElementById('desc');
      const btnShowContent = document.getElementById('btn-show-content');
      if( btnShowContent && content ){
          btnShowContent.addEventListener('click', function( e ){
              e.preventDefault();
              content.classList.toggle('truncated-text');
              this.innerHTML = ( content.classList.contains( 'truncated-text' ) ) ? 'Exibir texto' : 'Esconder texto';
          });
      }

      if( typeof toogleUl !== 'undefined' ){
          const faq = new toogleUl('faq-toogle');
      }

      BAZAR.slideRelated();        
      BAZAR.slideRelatedBlog();
      BAZAR.slideDestaques();

  };
  window.BAZAR = BAZAR;
})(jQuery);