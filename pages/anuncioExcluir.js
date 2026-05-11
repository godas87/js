(function(jQuery) {
    var BAZAR = window.BAZAR || {};
    BAZAR.anuncioExcluir = function() {

        // Modal único (confirmação + feedback)
        const modalUnico = {
            modal: document.getElementById('modal-confirm'),
            title: document.getElementById('modal-confirm-title'),
            message: document.getElementById('modal-confirm-message'),
            btnConfirmar: document.getElementById('bt-confirmar-confirm'),
            btnCancelar: document.getElementById('bt-cancelar-confirm'),
            btnFechar: document.getElementById('bt-fechar-confirm'),
            buttonsConfirm: document.getElementById('modal-confirm-buttons-confirm'),
            buttonsFeedback: document.getElementById('modal-confirm-buttons-feedback'),
            overlay: document.querySelector('#modal-confirm .modal-alert-message-overlay'),
            body: document.body,
            callback: null,
            modo: 'confirm', // 'confirm' ou 'feedback'

            // Abrir em modo confirmação
            abrirConfirmacao: function(titulo, mensagem, callback) {
                if (!this.modal) {
                    const msg = mensagem ? mensagem.replace(/<br>/g, '\n') : titulo;
                    if (confirm(msg || titulo)) {
                        if (callback) callback(true);
                    } else {
                        if (callback) callback(false);
                    }
                    return;
                }
                
                if (!this.title || !this.message) {
                    const msg = mensagem ? mensagem.replace(/<br>/g, '\n') : titulo;
                    if (confirm(msg || titulo)) {
                        if (callback) callback(true);
                    } else {
                        if (callback) callback(false);
                    }
                    return;
                }

                // Configurar modo confirmação
                this.modo = 'confirm';
                this.title.textContent = titulo || 'Confirmar Ação';
                this.message.innerHTML = mensagem || 'Tem certeza que deseja realizar esta ação?';
                this.callback = callback;

                // Mostrar botões de confirmação, esconder botão de feedback
                if (this.buttonsConfirm) this.buttonsConfirm.style.display = 'flex';
                if (this.buttonsFeedback) this.buttonsFeedback.style.display = 'none';

                // Abrir modal
                this.modal.style.display = 'block';
                this.body.classList.add('block-scroll');

                // Configurar eventos
                const confirmar = () => {
                    if (this.callback) this.callback(true);
                };

                const cancelar = () => {
                    this.fechar();
                    if (this.callback) this.callback(false);
                };

                if (this.btnConfirmar) {
                    this.btnConfirmar.onclick = confirmar;
                }

                if (this.btnCancelar) {
                    this.btnCancelar.onclick = cancelar;
                }

                if (this.overlay) {
                    this.overlay.onclick = (e) => {
                        if (e.target === this.overlay) {
                            cancelar();
                        }
                    };
                }

                // Fechar com ESC
                const escHandler = (e) => {
                    if (e.key === 'Escape' && this.modal.style.display === 'block') {
                        cancelar();
                        document.removeEventListener('keydown', escHandler);
                    }
                };
                document.addEventListener('keydown', escHandler);
            },

            // Abrir em modo feedback (resultado)
            abrirFeedback: function(titulo, mensagem, isSuccess, callback) {
                // Fallback para alert() se modal não existir
                if (!this.modal) {
                    alert(titulo + ': ' + mensagem);
                    if (callback) callback();
                    return;
                }
                
                if (!this.title || !this.message) {
                    alert(titulo + ': ' + mensagem);
                    if (callback) callback();
                    return;
                }

                // Configurar modo feedback
                this.modo = 'feedback';
                this.title.textContent = titulo || 'Aviso';
                this.message.textContent = mensagem || '';

                // Mudar estilo conforme resultado (sucesso ou erro)
                if (isSuccess) {
                    // Sucesso: título verde, botão verde
                    this.title.style.color = '#28a745';
                    if (this.btnFechar) {
                        this.btnFechar.className = 'button green regular medium';
                    }
                } else {
                    // Erro: título vermelho, botão vermelho
                    this.title.style.color = '#dc3545';
                    if (this.btnFechar) {
                        this.btnFechar.className = 'button red regular medium';
                    }
                }

                // Mostrar botão de feedback, esconder botões de confirmação
                if (this.buttonsConfirm) this.buttonsConfirm.style.display = 'none';
                if (this.buttonsFeedback) this.buttonsFeedback.style.display = 'flex';

                // Configurar evento do botão OK
                if (this.btnFechar) {
                    this.btnFechar.onclick = () => {
                        this.fechar();
                        if (callback) callback();
                    };
                }

                if (this.overlay) {
                    this.overlay.onclick = (e) => {
                        if (e.target === this.overlay) {
                            this.fechar();
                            if (callback) callback();
                        }
                    };
                }

                // Abrir modal
                this.modal.style.display = 'block';
                this.body.classList.add('block-scroll');

                // Fechar com ESC
                const escHandler = (e) => {
                    if (e.key === 'Escape' && this.modal.style.display === 'block') {
                        this.fechar();
                        if (callback) callback();
                        document.removeEventListener('keydown', escHandler);
                    }
                };
                document.addEventListener('keydown', escHandler);
            },

            fechar: function() {
                if (this.modal) {
                    this.modal.style.display = 'none';
                    this.body.classList.remove('block-scroll');
                    this.callback = null;
                    this.modo = 'confirm'; // Resetar para modo padrão
                }
            }
        };

        //AJAX EXCLUIR ANÚNCIO
        jQuery('.exclude_post').on('click', function(event) {
            event.preventDefault();

            let post_id = jQuery(this).attr("data-id");
            // Meus anúncios: card é .col dentro de .row.grid (sem .obj nem #grid legado)
            let targetElement = jQuery(this).closest('.obj');
            if (!targetElement.length) {
                targetElement = jQuery(this).closest('.edit-menu').parent();
            }
            if (!targetElement.length) {
                console.error('Excluir anúncio: não foi possível localizar o card na lista.');
                return;
            }

            // Função para executar a exclusão
            const executarExclusao = () => {
                const formData = new FormData();
                formData.append('action', 'bazar_anuncio_delete');
                formData.append('post_id', post_id);

                // Adicionar classe de loading
                targetElement.addClass('load-form');

                jQuery.ajax({
                    type: "POST",
                    url: ajax_object.ajaxurl,
                    data: formData,
                    contentType: false,
                    processData: false,
                    cache: false,
                    dataType: 'json',
                    success: function(response) {
                        if (!response || !response.success) {
                            targetElement.removeClass('load-form');
                            const msg = (response && response.data && response.data.message)
                                ? response.data.message
                                : 'Erro ao excluir anúncio. Tente mais tarde.';
                            modalUnico.abrirFeedback('Erro', msg, false, function() {
                                modalUnico.fechar();
                            });
                            return;
                        }

                        targetElement.remove();

                        let gallery = jQuery('.row.grid > .col');
                        if (!gallery.length) {
                            gallery = jQuery('#grid .obj');
                        }
                        if (gallery.length < 1) {
                            document.location.reload(true);
                        } else {
                            jQuery('#count_post').html(gallery.length);
                            if (typeof ScrollNav !== 'undefined' && jQuery('#grid').length) {
                                new ScrollNav('#grid');
                            }
                        }

                        const okMsg = (response.data && response.data.message)
                            ? response.data.message
                            : 'Anúncio excluído com sucesso.';
                        modalUnico.abrirFeedback('Sucesso!', okMsg, true, function() {
                            modalUnico.fechar();
                        });
                    },
                    error: function(jqXHR, textStatus, errorThrown) {
                        targetElement.removeClass('load-form');

                        let errorMessage = 'Erro ao excluir anúncio. Tente mais tarde.';
                        try {
                            const response = JSON.parse(jqXHR.responseText);
                            if (response && response.data && response.data.message) {
                                errorMessage = response.data.message;
                            } else if (response && response.message) {
                                errorMessage = response.message;
                            }
                        } catch(e) {
                            // Usar mensagem padrão
                        }
                        
                        modalUnico.abrirFeedback(
                            'Erro',
                            errorMessage,
                            false,
                            function() {
                                modalUnico.fechar();
                            }
                        );
                        
                        console.log("jqXHR: " + jqXHR.status);
                        console.log("textStatus: " + textStatus);
                        console.log("errorThrown: " + errorThrown);
                    },
                });
            };

            // Abrir modal de confirmação
            modalUnico.abrirConfirmacao(
                'Confirmar Exclusão',
                'Tem certeza que deseja excluir este anúncio?<br><br><strong>Esta ação é irreversível.</strong>',
                (confirmed) => {
                    if (confirmed) {
                        executarExclusao();
                    }
                }
            );

        });

    };
    window.BAZAR = BAZAR;
})(jQuery);