(function(jQuery) {

    var BAZAR = window.BAZAR || {};
    BAZAR.vender = function() {


      if( typeof toogleUl !== 'undefined' ){
        const faq = new toogleUl('faq-toogle');
      }

      BAZAR.slideDestaques();

    };

    window.BAZAR = BAZAR;
})(jQuery);