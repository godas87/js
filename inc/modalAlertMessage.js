/**
 * Modal de Aviso - Envio de Mensagem
 * 
 * Modal genérico e desacoplado que retorna true/false via callback
 * Pode ser usado para formulário, WhatsApp ou qualquer outra ação
 * 
 * @package XXXXXX
 * @version 1.0.0
 */

class bazarModalAlertMessage {

    constructor() {
        this.modal = document.getElementById('modal-alert-message');
        this.btnConfirmar = document.getElementById('bt-confirmar-alert-message');
        this.btnCancelar = document.getElementById('bt-cancelar-alert-message');
        this.overlay = document.querySelector('.modal-alert-message-overlay');
        this.body = document.body;
        
        // Callback que será chamado quando usuário confirmar ou cancelar
        this.onConfirmCallback = null;
        
        if (this.modal) {
            this.events();
        }
    }

    events() {
        // Confirmar
        if (this.btnConfirmar) {
            this.btnConfirmar.addEventListener('click', (event) => {
                event.preventDefault();
                this.confirmar();
            });
        }

        // Cancelar
        if (this.btnCancelar) {
            this.btnCancelar.addEventListener('click', (event) => {
                event.preventDefault();
                this.cancelar();
            });
        }

        // Fechar modal ao clicar no overlay
        if (this.overlay) {
            this.overlay.addEventListener('click', (event) => {
                if (event.target === this.overlay) {
                    this.cancelar();
                }
            });
        }

        // Fechar modal com a tecla ESC
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && this.modal && this.modal.style.display === 'block') {
                this.cancelar();
            }
        });
    }

    /**
     * Abre o modal e retorna Promise que resolve com true/false
     * @param {Function} callback - Função callback que recebe true (confirmado) ou false (cancelado)
     * @returns {Promise<boolean>} Promise que resolve com true se confirmado, false se cancelado
     */
    abrirModal( callback ) {
        return new Promise((resolve) => {
            if (!this.modal) {
                resolve(false);
                return;
            }

            // Armazenar callback e resolver
            this.onConfirmCallback = (confirmed) => {
                this.fecharModal();
                if (callback) callback(confirmed);
                resolve(confirmed);
            };

            // Mostrar modal
            this.modal.style.display = 'block';
            this.body.classList.add('block-scroll');
        });
    }

    /**
     * Fecha o modal
     */
    fecharModal() {
        if (this.modal) {
            this.modal.style.display = 'none';
            this.body.classList.remove('block-scroll');
        }
    }

    /**
     * Confirma a ação (retorna true)
     */
    confirmar() {
        if (this.onConfirmCallback) {
            this.onConfirmCallback(true);
            this.onConfirmCallback = null;
        }
    }

    /**
     * Cancela a ação (retorna false)
     */
    cancelar() {
        if (this.onConfirmCallback) {
            this.onConfirmCallback(false);
            this.onConfirmCallback = null;
        }
    }

}

