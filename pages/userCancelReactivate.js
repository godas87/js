/**
 * JavaScript para reativação de conta cancelada
 * Segue o mesmo padrão de anuncioMarcarVendido.js e anuncioExcluir.js
 * Usa AJAX direto ao invés de bazarFormProcess
 * 
 * @package XXXXXX
 */

(function(jQuery) {
    var BAZAR = window.BAZAR || {};
    
    /**
     * Exibe modal de reativação quando conta está cancelada
     * Chamado pelo bazarFormProcess quando detecta conta cancelada
     * @param {Object} data Dados da resposta do servidor
     */
    BAZAR.showReactivateModal = function(data) {
        
        // Buscar modal existente (criado via PHP)
        const modal = document.getElementById('modal-reativar-conta');
        
        if( !modal ) {
            console.error('Modal de reativação não encontrado no DOM');
            return;
        }
        
        // Preencher email no campo hidden
        const emailInput = modal.querySelector('#reactivate-user-email');
        if( emailInput && data.user_email ) {
            emailInput.value = data.user_email;
        }
        
        // Garantir que o handler AJAX está inicializado
        if( typeof BAZAR.userCancelReactivate === 'function' ) {
            BAZAR.userCancelReactivate();
        }
        
        // Abrir modal usando a lógica padrão do modal.js (mesmo padrão do modal de impulsionar)
        modal.classList.add('open');
        document.body.classList.add('block-scroll');
    };
    
    /**
     * Inicializa o handler AJAX para reativação de conta
     */
    BAZAR.userCancelReactivate = function() {
        
        // Verificar se o modal existe
        const modal = document.getElementById('modal-reativar-conta');
        if (!modal) {
            return; // Modal não existe nesta página
        }
        
        const form = document.getElementById('form-reativar-conta');
        const btnSubmit = form ? form.querySelector('button[type="submit"]') : null;
        const alertDiv = document.getElementById('alert');
        
        if (!form || !btnSubmit) {
            return;
        }
        
        // Interceptar submit do formulário
        jQuery(form).on('submit', function(event) {
            event.preventDefault();
            
            // Obter email do formulário
            const userEmail = document.getElementById('reactivate-user-email');
            if (!userEmail || !userEmail.value) {
                if (alertDiv) {
                    alertDiv.innerHTML = '<div class="alert alert-error">Email não encontrado.</div>';
                }
                return;
            }
            
            // Preparar dados
            const formData = new FormData();
            formData.append('action', 'bazar_reativar_conta');
            formData.append('user_email', userEmail.value);
            formData.append('nonce_reativar_conta', form.querySelector('[name="nonce_reativar_conta"]').value);
            
            // Desabilitar botão durante requisição
            btnSubmit.disabled = true;
            const originalText = btnSubmit.innerHTML;
            btnSubmit.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Processando...';
            
            // Limpar alert anterior
            if (alertDiv) {
                alertDiv.innerHTML = '';
            }
            
            // Fazer requisição AJAX
            jQuery.ajax({
                type: "POST",
                url: ajax_object.ajaxurl,
                data: formData,
                contentType: false,
                processData: false,
                cache: false,
                dataType: 'json',
                success: function(response) {
                    // Restaurar botão
                    btnSubmit.disabled = false;
                    btnSubmit.innerHTML = originalText;
                    
                    if (response && response.success) {
                        // Mostrar mensagem de sucesso
                        if (alertDiv) {
                            alertDiv.innerHTML = '<div class="alert alert-success">' + 
                                (response.msg || 'Email de reativação enviado com sucesso!') + 
                                '</div>';
                        }
                        
                        // Fechar modal após 3 segundos (dar tempo para ler a mensagem)
                        setTimeout(function() {
                            // Fechar usando a lógica padrão do modal.js
                            jQuery('#modal-reativar-conta').removeClass('open');
                            jQuery('body').removeClass('block-scroll');
                        }, 3000);
                    } else {
                        // Mostrar mensagem de erro
                        const errorMsg = (response && response.msg) ? response.msg : 'Erro ao processar reativação. Tente novamente.';
                        if (alertDiv) {
                            alertDiv.innerHTML = '<div class="alert alert-error">' + errorMsg + '</div>';
                        }
                    }
                },
                error: function(jqXHR, textStatus, errorThrown) {
                    // Restaurar botão
                    btnSubmit.disabled = false;
                    btnSubmit.innerHTML = originalText;
                    
                    // Mostrar mensagem de erro
                    let errorMessage = 'Erro ao processar reativação. Tente novamente.';
                    try {
                        const response = JSON.parse(jqXHR.responseText);
                        if (response && response.msg) {
                            errorMessage = response.msg;
                        }
                    } catch(e) {
                        // Usar mensagem padrão
                    }
                    
                    if (alertDiv) {
                        alertDiv.innerHTML = '<div class="alert alert-error">' + errorMessage + '</div>';
                    }
                }
            });
        });
    };
    
    window.BAZAR = BAZAR;
    
})(jQuery);
