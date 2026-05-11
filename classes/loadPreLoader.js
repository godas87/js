class loadPreLoader {

    constructor() {
        this.preloader = document.getElementById('preloader');
        if( this.preloader ) {
            setTimeout(function() {
                this.preloader.classList.remove("active");
            }, 250);
        }
    }

}