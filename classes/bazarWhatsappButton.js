/**
 * Classe para gerenciar botão WhatsApp
 * 
 * Encapsula a lógica de modal, contagem de cliques e abertura do WhatsApp
 * Exceção: botão WhatsApp precisa de modal de confirmação antes de abrir
 * 
 * @package XXXXXX
 * @version 1.0.0
 */
class bazarWhatsappButton {
    
    constructor( selector = '.btn-whatsapp' ) {
        this.button = document.querySelector(selector);
        this.modal = null;
        this.countClickInstance = null;
        
        if( this.button ) {
            this.init();
        }
    }

    /**
     * Inicializa a classe
     */
    init() {
        // Inicializar modal e contador de cliques
        this.modal = new bazarModalAlertMessage();
        this.countClickInstance = new BazarCountClick();
        // Adicionar listener de clique
        this.button.addEventListener('click', (event) => {
            this.handleClick(event);
        });
    }

    /**
     * Obtém os dados do botão (data attributes)
     * @returns {Object} Objeto com postId, nonce, metaKey e whatsappUrl
     */
    getButtonData() {
        return {
            postId: this.button.getAttribute('data-post-id'),
            nonce: this.button.getAttribute('data-nonce'),
            metaKey: this.button.getAttribute('data-meta-key') || '_count_contact_whatsapp',
            whatsappUrl: this.button.getAttribute('href')
        };
    }

    /**
     * Contabiliza o clique no WhatsApp
     * @param {string} postId - ID do post
     * @param {string} nonce - Nonce de segurança
     * @param {string} metaKey - Meta key para contagem
     */
    contabilizarClique( postId, nonce, metaKey, whatsappUrl ) {
        if( !postId || !nonce || !this.countClickInstance ) {
            return;
        }
        const url = whatsappUrl || '';
        this.countClickInstance.incrementarContador(
            postId,
            nonce,
            metaKey,
            () => {
                if ( typeof window.bazarTrackMetaBuyerLead === 'function' ) {
                    window.bazarTrackMetaBuyerLead( postId, 'whatsapp' );
                }
                this.abrirWhatsapp( url );
            },
            () => {
                this.abrirWhatsapp( url );
            }
        );
    }

    /**
     * Abre o WhatsApp em nova aba
     * @param {string} url - URL do WhatsApp
     */
    abrirWhatsapp( url ) {
        if( url ) {
            window.open( url, '_blank' );
        }
    }

    /**
     * Manipula o clique no botão
     * @param {Event} event - Evento de clique
     */
    handleClick( event ) {
        event.preventDefault();
        // Obter dados do botão
        const { postId, nonce, metaKey, whatsappUrl } = this.getButtonData();
        // Mostrar modal e aguardar confirmação
        this.modal.abrirModal((confirmed) => {
            if( confirmed === true ) {
                this.contabilizarClique( postId, nonce, metaKey, whatsappUrl );
            }
        });
    }
}

