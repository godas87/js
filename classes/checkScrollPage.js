class checkScrollPage {
    constructor() {

        var btBusca = jQuery('#bt-busca-bottom');
        if ( btBusca.length ) {
                        
            function checkScrol() {

                var footer = jQuery('#footer');
                var scrollOffSet = 90;
               
                var checkPos = (window.pageYOffset > scrollOffSet);
                var activeBt = (checkPos) ?
                    btBusca.addClass('active') :
                    btBusca.removeClass('active');

                var activeFooter = (checkPos) ?
                    footer.addClass('suspend') :
                    footer.removeClass('suspend');

                return activeBt, activeFooter;
            }

            window.addEventListener('scroll', checkScrol);
            checkScrol();
        }

    }
}