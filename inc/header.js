(function($) {
    var BAZAR = window.BAZAR || {};
    BAZAR.header = function() {


        //ESCONDE MENU MOBILE		
        (window.__BAZAR_checkView = function() {
            jQuery(".menu_user").hide();
            let mobile_view = jQuery(document).width() < 560;
            let nav_header = jQuery(".container-head ul");
            let state_menu = (mobile_view) 
                ? nav_header.addClass('menu-mobile').hide() 
                : nav_header.removeClass('menu-mobile').show();

        })();
        window.addEventListener("resize", (event) => {
            __BAZAR_checkView();
            new bazarExit();
        });
        __BAZAR_checkView();


        // EXIBIR MENU MOBILE
        /*jQuery('.bt-menu').on('click', function(e) {
            e.preventDefault();
            jQuery(this).toggleClass("open");
            jQuery(".menu-mobile").toggle();
            jQuery(".menu-user").hide();
        });*/


        //EXIBIR MENU USER
        jQuery('.bt-menu-user').on('click', function(e) {
            e.preventDefault();
            e.stopPropagation(); // Prevenir que o clique no botão feche o menu
            jQuery(".menu-user").toggle();
            //jQuery(".bt-menu").removeClass('open');
            //jQuery(".menu-mobile").hide();
        });

        // FECHAR MENU USER AO CLICAR FORA
        jQuery(document).on('click', function(e) {
            // Verificar se o clique foi fora do menu e do botão
            if( !jQuery(e.target).closest('.menu-user').length && 
                !jQuery(e.target).closest('.bt-menu-user').length ) {
                // Fechar menu se estiver aberto
                jQuery(".menu-user").hide();
            }
        });


        /*
         * Scroll Navigation
         *
         * @param {attr:href|string} item
         */
        jQuery('.nav_slide').on("click", function(event) {
            event.preventDefault();
            var href = jQuery(this).attr('href');
            new ScrollNav(href);
            new bazarExit();
        });


    };
    window.BAZAR = BAZAR;
})(jQuery);