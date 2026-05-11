/**
 * Função comum para bloquear/desbloquear usuário
 * Reutilizável tanto no frontend quanto no admin
 * 
 * @package XXXXXX
 * @version 1.0.0
 */

(function(jQuery) {
    // Garantir que window.BAZAR exista
    if (typeof window.BAZAR === 'undefined') {
        window.BAZAR = {};
    }
    var BAZAR = window.BAZAR;
    
    /**
     * Inicializa o bloqueio de usuário
     * @param {string|Object} selectorOrOptions - Seletor do botão (string) ou objeto de opções (opcional)
     */
    BAZAR.initUserBlock = function(selectorOrOptions) {
        // Detectar contexto (admin ou frontend)
        var isAdmin = typeof ajaxurl !== 'undefined';
        
        // Normalizar parâmetros
        var options = {};
        if (typeof selectorOrOptions === 'string') {
            options.selector = selectorOrOptions;
        } else if (typeof selectorOrOptions === 'object' && selectorOrOptions !== null) {
            options = selectorOrOptions;
        }
        
        // Detectar seletor padrão se não foi informado
        if (!options.selector) {
            if (jQuery('#bazar-block-user').length > 0) {
                options.selector = '#bazar-block-user';
            } else if (jQuery('.bazar-block-user-btn').length > 0) {
                options.selector = '.bazar-block-user-btn';
            } else {
                options.selector = '#bazar-block-user';
            }
        }
        
        // Configurações padrão baseadas no contexto
        var defaults = {
            selector: options.selector,
            getUserId: function($btn) {
                return $btn.data('user-id');
            },
            getIsBlocked: function($btn) {
                if (isAdmin) {
                    return $btn.data('blocked') === '1' || $btn.data('blocked') === 1;
                } else {
                    return $btn.hasClass('blocked');
                }
            },
            getNonce: function($btn) {
                if (typeof ajax_object !== 'undefined' && ajax_object.nonce_block_user) {
                    return ajax_object.nonce_block_user;
                }
                return $btn.data('nonce');
            },
            onSuccess: function(response, $btn, modalUnico) {
                if (isAdmin) {
                    location.reload();
                } else {
                    if (response.blocked) {
                        $btn.addClass('blocked');
                        if ($btn.find('.block-text').length) {
                            $btn.find('.block-text').text('Desbloquear usuário');
                        }
                        $btn.attr('title', 'Desbloquear usuário');
                    } else {
                        $btn.removeClass('blocked');
                        if ($btn.find('.block-text').length) {
                            $btn.find('.block-text').text('Bloquear usuário');
                        }
                        $btn.attr('title', 'Bloquear usuário');
                    }
                    
                    if (modalUnico && modalUnico.modal) {
                        modalUnico.abrirFeedback(
                            response.blocked ? 'Usuário Bloqueado' : 'Usuário Desbloqueado',
                            response.message,
                            true,
                            function() {
                                modalUnico.fechar();
                            }
                        );
                    }
                }
            },
            onError: function(error, $btn, modalUnico, originalText) {
                var errorMsg = error.message || 'Erro ao processar solicitação. Tente novamente.';
                
                if (modalUnico && modalUnico.modal) {
                    modalUnico.abrirFeedback(
                        'Erro',
                        errorMsg,
                        false,
                        function() {
                            modalUnico.fechar();
                            if (originalText) {
                                if ($btn.find('.block-text').length) {
                                    $btn.find('.block-text').text(originalText);
                                } else {
                                    $btn.text(originalText);
                                }
                            }
                            $btn.prop('disabled', false);
                        }
                    );
                } else {
                    alert('Erro: ' + errorMsg);
                    if (originalText) {
                        if ($btn.find('.block-text').length) {
                            $btn.find('.block-text').text(originalText);
                        } else {
                            $btn.text(originalText);
                        }
                    }
                    $btn.prop('disabled', false);
                }
            },
            ajaxUrl: isAdmin ? (typeof ajaxurl !== 'undefined' ? ajaxurl : (typeof ajax_object !== 'undefined' ? ajax_object.ajaxurl : null)) : (typeof ajax_object !== 'undefined' ? ajax_object.ajaxurl : null)
        };
        
        // Mesclar opções fornecidas com defaults
        var config = jQuery.extend(true, {}, defaults, options);
        
        if (!config.ajaxUrl) {
            return;
        }
        
        // Verificar se o botão existe
        var $buttons = jQuery(config.selector);
        if ($buttons.length === 0) {
            // Tentar encontrar qualquer botão com a classe
            $buttons = jQuery('.bazar-block-user-btn');
            if ($buttons.length === 0) {
                return;
            }
            // Atualizar seletor se encontrou botões
            config.selector = '.bazar-block-user-btn';
        }
        
        // Modal de confirmação
        var modalUnico = {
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
            
            abrirConfirmacao: function(titulo, mensagem, callback) {
                if (!this.modal || !this.title || !this.message) {
                    var msg = mensagem ? mensagem.replace(/<br>/g, '\n') : titulo;
                    if (confirm(msg || titulo)) {
                        if (callback) callback(true);
                    } else {
                        if (callback) callback(false);
                    }
                    return;
                }
                
                this.title.textContent = titulo || 'Confirmar Ação';
                this.message.innerHTML = mensagem || 'Tem certeza que deseja realizar esta ação?';
                this.callback = callback;
                
                this.title.style.color = '';
                
                if (this.buttonsConfirm) this.buttonsConfirm.style.display = 'flex';
                if (this.buttonsFeedback) this.buttonsFeedback.style.display = 'none';
                
                this.modal.style.display = 'block';
                this.body.classList.add('block-scroll');
                
                var self = this;
                var confirmar = function() {
                    self.fechar();
                    if (self.callback) self.callback(true);
                };
                
                var cancelar = function() {
                    self.fechar();
                    if (self.callback) self.callback(false);
                };
                
                if (this.btnConfirmar) {
                    this.btnConfirmar.onclick = confirmar;
                }
                
                if (this.btnCancelar) {
                    this.btnCancelar.onclick = cancelar;
                }
                
                if (this.overlay) {
                    this.overlay.onclick = function(e) {
                        if (e.target === self.overlay) {
                            cancelar();
                        }
                    };
                }
                
                var escHandler = function(e) {
                    if (e.key === 'Escape' && self.modal.style.display === 'block') {
                        cancelar();
                        document.removeEventListener('keydown', escHandler);
                    }
                };
                document.addEventListener('keydown', escHandler);
            },
            
            abrirFeedback: function(titulo, mensagem, isSuccess, callback) {
                if (!this.modal || !this.title || !this.message) {
                    alert(titulo + ': ' + mensagem);
                    if (callback) callback();
                    return;
                }
                
                var self = this;
                this.title.textContent = titulo || 'Aviso';
                this.message.textContent = mensagem || '';
                
                if (isSuccess) {
                    this.title.style.color = '#28a745';
                    if (this.btnFechar) {
                        this.btnFechar.className = 'button green regular medium';
                    }
                } else {
                    this.title.style.color = '#dc3545';
                    if (this.btnFechar) {
                        this.btnFechar.className = 'button red regular medium';
                    }
                }
                
                if (this.buttonsConfirm) this.buttonsConfirm.style.display = 'none';
                if (this.buttonsFeedback) this.buttonsFeedback.style.display = 'flex';
                
                if (this.btnFechar) {
                    this.btnFechar.onclick = function() {
                        self.fechar();
                        if (callback) callback();
                    };
                }
                
                if (this.overlay) {
                    this.overlay.onclick = function(e) {
                        if (e.target === self.overlay) {
                            self.fechar();
                            if (callback) callback();
                        }
                    };
                }
                
                this.modal.style.display = 'block';
                this.body.classList.add('block-scroll');
                
                var escHandler = function(e) {
                    if (e.key === 'Escape' && self.modal.style.display === 'block') {
                        self.fechar();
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
                }
                if (this.btnConfirmar) this.btnConfirmar.onclick = null;
                if (this.btnCancelar) this.btnCancelar.onclick = null;
                if (this.btnFechar) this.btnFechar.onclick = null;
                if (this.overlay) this.overlay.onclick = null;
            }
        };
        
        // Handler do clique - usar delegação direta no document para garantir captura
        jQuery(document).off('click', config.selector).on('click', config.selector, function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            var $btn = jQuery(this);
            
            // Verificar se é realmente o botão correto
            if (!$btn.hasClass('bazar-block-user-btn')) {
                return;
            }
            
            // Teste: alert simples para verificar se o clique está sendo capturado
            // Remover após confirmar que funciona
            // alert('Clique capturado!');
            
            var userId = config.getUserId($btn);
            var isBlocked = config.getIsBlocked($btn);
            var nonce = config.getNonce($btn);
            
            if (!userId || !nonce) {
                alert('Erro: Dados do usuário não encontrados.\nUser ID: ' + userId + '\nNonce: ' + (nonce ? 'presente' : 'ausente'));
                return;
            }
            
            var titulo = isBlocked ? 'Desbloquear Usuário' : 'Bloquear Usuário';
            var mensagem = isBlocked 
                ? 'Tem certeza que deseja desbloquear este usuário?'
                : 'Tem certeza que deseja bloquear este usuário?';
            
            modalUnico.abrirConfirmacao(titulo, mensagem, function(confirmed) {
                if (!confirmed) {
                    return;
                }
                
                $btn.prop('disabled', true);
                var originalText = $btn.find('.block-text').length ? $btn.find('.block-text').text() : $btn.text();
                if ($btn.find('.block-text').length) {
                    $btn.find('.block-text').text('Processando...');
                } else {
                    $btn.text('Processando...');
                }
                
                jQuery.ajax({
                    url: config.ajaxUrl,
                    type: 'POST',
                    dataType: 'json',
                    data: {
                        action: 'bazar_block_user',
                        user_id: userId,
                        nonce_block_user: nonce
                    },
                    success: function(response) {
                        if (typeof response === 'string') {
                            try {
                                response = JSON.parse(response);
                            } catch (e) {
                                if (config.onError) {
                                    config.onError({
                                        message: 'Erro ao processar resposta do servidor.'
                                    }, $btn, modalUnico, originalText);
                                }
                                return;
                            }
                        }
                        
                        if (response && response.success === true) {
                            if (config.onSuccess) {
                                config.onSuccess(response, $btn, modalUnico);
                            }
                        } else if (response && response.submit === false) {
                            var errorMsg = response.msg || response.message || 'Não foi possível processar a solicitação.';
                            if (config.onError) {
                                config.onError({
                                    message: errorMsg
                                }, $btn, modalUnico, originalText);
                            }
                        } else {
                            var errorMsg = (response && response.message) ? response.message : (response && response.msg) ? response.msg : 'Não foi possível processar a solicitação.';
                            if (config.onError) {
                                config.onError({
                                    message: errorMsg
                                }, $btn, modalUnico, originalText);
                            }
                        }
                    },
                    error: function(xhr, status, errorMsg) {
                        var errorMessage = 'Erro ao processar solicitação. Tente novamente.';
                        if (xhr.responseText) {
                            try {
                                var errorResponse = JSON.parse(xhr.responseText);
                                if (errorResponse.msg) {
                                    errorMessage = errorResponse.msg;
                                } else if (errorResponse.message) {
                                    errorMessage = errorResponse.message;
                                }
                            } catch (e) {
                                // Manter mensagem padrão
                            }
                        }
                        
                        if (config.onError) {
                            config.onError({
                                message: errorMessage
                            }, $btn, modalUnico, originalText);
                        }
                    }
                });
            });
        });
    };
    
    // Expor BAZAR globalmente
    window.BAZAR = BAZAR;
    
})(jQuery);
