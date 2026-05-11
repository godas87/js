class bazarExit {
    constructor() {

        jQuery(".menu-mobile").hide();
        jQuery(".menu-user").hide();
        jQuery('.bt-menu').removeClass("open");

        this.init();

        // Scape Event
        document.onkeydown = (evt) => {
            evt = evt || window.event;
            var isEscape = false;
            if ("key" in evt) {
                isEscape = (evt.key === "Escape" || evt.key === "Esc");
            } else {
                isEscape = (evt.keyCode === 27);
            }
            if (isEscape) {
                new bazarExit();
            }
        };

    };

    init() {
        return true;
    };
};

class exitModal extends bazarExit {

    init() {
        let modal = localStorage.getItem('currentModal');
        
        if( typeof modal != "undefined" && modal != '' ) {
            jQuery('#'+modal).removeClass('d-flex');
            jQuery('#'+modal).addClass('d-none');
        }

        jQuery('.header').toggleClass('up');
        jQuery('body').toggleClass('block-scroll');
        localStorage.setItem('currentModal', '');
    };

};