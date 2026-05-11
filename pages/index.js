(function($) {
    var BAZAR = window.BAZAR || {};
    BAZAR.index = function() {

        const faq = new toogleUl();

        if (typeof bazarToggleDescription !== 'undefined') {
            new bazarToggleDescription();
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