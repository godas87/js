class BazarCountClick {
    
    constructor() {
        this.init();
        // console.log('BazarCountClick');
    }

    countClick( event ){
        this.event = event;        
        this.post_id = jQuery( event.target ).closest('a').attr('data-post-id');
        this.nonce = jQuery( event.target ).closest('a').attr('data-nonce');
        this.meta_key = jQuery( event.target ).closest('a').attr('data-meta-key') || '_count_click_amazon';
        this.link = jQuery( this.event.target ).attr('href');
        if( this.post_id && this.nonce ) {
            this.incrementarContador( this.post_id, this.nonce, this.meta_key, null, null );
        }
    }

    /**
     * @param {string} post_id
     * @param {string} nonce
     * @param {string} meta_key
     * @param {function(object)|null} onSuccess — após resposta success
     * @param {function(*)|null} onError — em falha de rede / erro AJAX (ex.: abrir WhatsApp mesmo assim)
     */
    incrementarContador( post_id, nonce, meta_key = '_count_click_amazon', onSuccess = null, onError = null ) {

        if( !post_id ) return;
        
        jQuery.ajax({
            url: ajax_object.ajaxurl,
            method: 'POST',
            data: {
                action: 'bazar_count_click',
                post_id: post_id,
                meta_key: meta_key,
                _wpnonce: nonce,
            },
            success: ( response ) => {
                if ( response.success ) {
                    if ( typeof onSuccess === 'function' ) {
                        try {
                            onSuccess( response );
                        } catch ( e ) {}
                    }
                    // Redireciona apenas se houver link definido (uso via handleClick)
                    if( this.link ) this.redirecionar( this.link );

                } else {
                    console.log( 'Erro ao registrar o clique.', response );
                    if ( typeof onError === 'function' ) {
                        try {
                            onError( response );
                        } catch ( e ) {}
                    }
                }
            },
            error: ( xhr ) => {
                console.log( xhr );
                if ( typeof onError === 'function' ) {
                    try {
                        onError( xhr );
                    } catch ( e ) {}
                }
            }
        });
    }

    redirecionar( link ) {
        // Cria um novo elemento <a> para redirecionar em uma nova aba
        if( !link ) return;
        window.open( link, '_blank' );
    }

    init(){ 
        const obj = this;
        document.body.addEventListener('click', function(e) {
            if( e.target.classList.contains('handleClick') ){
                e.preventDefault();
                // console.log('handleClick');
                obj.countClick( e );
            }
        });
    }
}
new BazarCountClick();