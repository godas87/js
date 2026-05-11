(function($) {
    var BAZAR = window.BAZAR || {};
    BAZAR.single = function() {
    
        // Verificar se o formulário existe 
        // Apenas anúncios publicados têm formulário
        const formSendMail = document.getElementById('form-anuncio-send-mail');
        if( formSendMail ){
            
            // processa o formulário de envio de mensagem (com modal de confirmação)            
            if( typeof bazarFormSendMail !== 'undefined' ){
                new bazarFormSendMail('form-anuncio-send-mail');
            }
                                    
            // usa a sugestão de mensagem
            const suggestionMsg = document.getElementById('set-suggestion-msg');
            if( suggestionMsg ){
                suggestionMsg.addEventListener('click', function(event) {
                    event.preventDefault();
                    const userMsg = document.getElementById('userMsg');
                    if( userMsg ){
                        userMsg.value = userMsg.attributes.placeholder.value;
                    }
                });
            }
            
            // autocompleta o nome e e-mail do usuário logado
            let userNome = ajax_object.userNome;
            let userEmail = ajax_object.userEmail;
            if( userNome && userEmail ){
                const userNomeEl = document.getElementById('userNome');
                const userEmailEl = document.getElementById('userEmail');
                if( userNomeEl ) userNomeEl.value = userNome;
                if( userEmailEl ) userEmailEl.value = userEmail;
            }

            // mostra/esconde o telefone do vendedor
            const targetPhone = document.getElementById('show_phone');
            if( targetPhone ){
                window.showPhone = function() {
                    targetPhone.classList.toggle('d-none');
                };
            }
            
            // Gerencia botão WhatsApp ( modal, contagem e abertura )
            if( typeof bazarWhatsappButton !== 'undefined' ){
                new bazarWhatsappButton();
            }
            
        }

        // indice de avaliação
        if( typeof bazarRating !== 'undefined' ){
            new bazarRating();
        }        

        // Gerencia screenshot do anúncio para usuários logados
        if( typeof bazarScreenshot !== 'undefined' ){
            new bazarScreenshot();
        }

        // Gerencia botão marcar como vendido
        if( typeof BAZAR.anuncioMarcarVendido !== 'undefined' ){
            BAZAR.anuncioMarcarVendido();
        }

        // Gerencia botão bloquear usuário
        if( typeof BAZAR !== 'undefined' && typeof BAZAR.initUserBlock === 'function' ){
            BAZAR.initUserBlock('#bazar-block-user');
        }

        BAZAR.slideImages();
        BAZAR.slideRelated();
        BAZAR.slideRelatedBlog();
        BAZAR.slideDestaques();

        BAZAR.checkoutStripe();

    };
    window.BAZAR = BAZAR;
})(jQuery);