/**
 * JavaScript para controle do modal de cancelamento de conta
 * Segue o mesmo padrão de anuncioMarcarVendido.js e anuncioExcluir.js
 * 
 * @package XXXXXX
 */

(function(jQuery) {
    var BAZAR = window.BAZAR || {};
    
    BAZAR.userCancelAccount = function() {
        
        // Verificar se o botão existe
        const btnCancelar = document.querySelector('[data-modal="cancelar-conta"]');
        if (!btnCancelar) {
            return;
        }
        
        // Modal único (confirmação + feedback) - mesmo padrão do modal-confirm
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

        // AJAX CANCELAR CONTA
        jQuery(document).on('click', '[data-modal="cancelar-conta"]', function(event) {
            event.preventDefault();

            // Variável para armazenar o elemento de loading
            let loadingElement = null;

            // Função para mostrar loading no modal
            const mostrarLoading = () => {
                // Desabilitar botões
                if (modalUnico.btnConfirmar) {
                    modalUnico.btnConfirmar.disabled = true;
                    modalUnico.btnConfirmar.style.opacity = '0.6';
                    modalUnico.btnConfirmar.style.cursor = 'not-allowed';
                    modalUnico.btnConfirmar.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Processando...';
                }
                if (modalUnico.btnCancelar) {
                    modalUnico.btnCancelar.disabled = true;
                    modalUnico.btnCancelar.style.opacity = '0.6';
                    modalUnico.btnCancelar.style.cursor = 'not-allowed';
                }
                
                // Adicionar indicador de loading na mensagem (se ainda não foi adicionado)
                if (modalUnico.message && !loadingElement) {
                    // Criar elemento de loading
                    loadingElement = document.createElement('div');
                    loadingElement.id = 'modal-loading-indicator';
                    loadingElement.style.cssText = 'text-align: center; margin-top: 1rem;';
                    loadingElement.innerHTML = '<i class="fa fa-spinner fa-spin" style="font-size: 1.5rem; color: #17a2b8;"></i><br><small style="display: block; margin-top: 0.5rem;">Processando...</small>';
                    
                    // Adicionar ao final da mensagem
                    modalUnico.message.appendChild(loadingElement);
                }
            };

            // Função para esconder loading no modal
            const esconderLoading = () => {
                // Reabilitar botões
                if (modalUnico.btnConfirmar) {
                    modalUnico.btnConfirmar.disabled = false;
                    modalUnico.btnConfirmar.style.opacity = '1';
                    modalUnico.btnConfirmar.style.cursor = 'pointer';
                    modalUnico.btnConfirmar.innerHTML = 'Confirmar';
                }
                if (modalUnico.btnCancelar) {
                    modalUnico.btnCancelar.disabled = false;
                    modalUnico.btnCancelar.style.opacity = '1';
                    modalUnico.btnCancelar.style.cursor = 'pointer';
                }
                
                // Remover indicador de loading da mensagem
                if (loadingElement && loadingElement.parentNode) {
                    loadingElement.parentNode.removeChild(loadingElement);
                    loadingElement = null;
                }
            };

            // Função para executar a ação
            const executarAcao = () => {
                const form = document.getElementById('form-cancelar-conta');
                if (!form) {
                    modalUnico.abrirFeedback('Erro', 'Formulário não encontrado.', false);
                    return;
                }

                // Mostrar loading
                mostrarLoading();

                // Submeter formulário via bazarFormProcess se disponível
                if (typeof bazarFormProcess !== 'undefined') {
                    // Verificar se já foi inicializado
                    if (!form.dataset.initialized) {
                        const formProcess = new bazarFormProcess('form-cancelar-conta');
                        form.dataset.initialized = 'true';
                        
                        // Interceptar métodos de loading do bazarFormProcess
                        const originalShowLoadForm = formProcess.showLoadForm;
                        const originalHideLoadForm = formProcess.hideLoadForm;
                        
                        // Sobrescrever para aplicar loading no modal
                        formProcess.showLoadForm = function() {
                            mostrarLoading();
                            // Chamar método original (caso tenha box-content)
                            if (originalShowLoadForm) {
                                originalShowLoadForm.call(this);
                            }
                        };
                        
                        formProcess.hideLoadForm = function() {
                            esconderLoading();
                            // Chamar método original (caso tenha box-content)
                            if (originalHideLoadForm) {
                                originalHideLoadForm.call(this);
                            }
                        };
                        
                        // Interceptar resposta para mostrar feedback no modal
                        const originalProcessResponse = formProcess.processResponseAjax;
                        
                        formProcess.processResponseAjax = function(data) {
                            // Esconder loading
                            esconderLoading();
                            
                            // Se sucesso, mostrar feedback e redirecionar
                            if (data.success === true) {
                                modalUnico.abrirFeedback(
                                    data.title || 'Conta Cancelada',
                                    data.msg || 'Sua conta foi cancelada com sucesso.',
                                    true,
                                    function() {
                                        // Redirecionar após fechar modal
                                        if (data.redirect) {
                                            window.location.href = data.redirect;
                                        } else {
                                            window.location.href = '/';
                                        }
                                    }
                                );
                            } else {
                                // Se erro, chamar método original
                                originalProcessResponse.call(this, data);
                            }
                        };
                    }
                    
                    // Disparar submit do formulário
                    const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
                    form.dispatchEvent(submitEvent);
                } else {
                    // Fallback: submit direto
                    form.submit();
                }
            };

            modalUnico.abrirConfirmacao(
                'Cancelar Conta',
                '<strong>Atenção!</strong> Esta ação é irreversível.<br><br>' +
                '<ul style="margin: 10px 0; padding-left: 20px; text-align: left;">' +
                '<li>Todos os seus anúncios serão removidos</li>' +
                '<li>As imagens dos anúncios serão removidas (exceto a imagem de capa)</li>' +
                '<li>Você não poderá fazer login após o cancelamento</li>' +                
                '</ul><br>' +
                'Tem certeza que deseja cancelar sua conta? ' +
                'Se você mudar de ideia, poderá reativar sua conta posteriormente.',
                (confirmed) => {
                    if (confirmed) {
                        executarAcao();
                    }
                }
            );

        });

    };
    
    window.BAZAR = BAZAR;
    
})(jQuery);
