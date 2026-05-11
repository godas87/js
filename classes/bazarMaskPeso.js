class bazarMaskPeso {

    constructor( targetId = 'peso_mask' ) {
        
        this.input_mask = document.getElementById(targetId);
        if( !this.input_mask ){ return; }

        const inputElement = this.input_mask;
        
        // Evento de input para filtrar caracteres inválidos em tempo real
        inputElement.addEventListener('input', function(e) {
            let value = this.value;
            let newValue = '';
            let hasComma = false;
            let digitsAfterComma = 0;
            
            // Percorre cada caractere e mantém apenas números e uma vírgula
            for (let i = 0; i < value.length; i++) {
                let char = value[i];
                
                // Se for número
                if (char >= '0' && char <= '9') {
                    // Se já tem vírgula, conta os dígitos após ela
                    if (hasComma) {
                        // Limita a 3 casas decimais após a vírgula
                        if (digitsAfterComma < 3) {
                            newValue += char;
                            digitsAfterComma++;
                        }
                        // Ignora se já tiver 3 dígitos após a vírgula
                    } else {
                        // Antes da vírgula, adiciona todos os números
                        newValue += char;
                    }
                }
                // Se for vírgula e ainda não tiver vírgula, adiciona
                else if (char === ',' && !hasComma) {
                    newValue += char;
                    hasComma = true;
                }
                // Ignora qualquer outro caractere
            }
            
            // Atualiza o valor apenas se mudou
            if (this.value !== newValue) {
                this.value = newValue;
            }
        });

        // Previne que caracteres inválidos sejam digitados
        inputElement.addEventListener('keypress', function(e) {
            let key = e.key || String.fromCharCode(e.which || e.keyCode);
            let value = this.value;
            
            // Permite teclas de controle (backspace, delete, tab, etc)
            if (e.ctrlKey || e.metaKey || 
                key === 'Backspace' || key === 'Delete' || 
                key === 'Tab' || key === 'Enter' || 
                key === 'ArrowLeft' || key === 'ArrowRight' ||
                key === 'Home' || key === 'End') {
                return true;
            }
            
            // Se for número
            if (key >= '0' && key <= '9') {
                // Verifica se já tem vírgula e quantos dígitos após ela
                let commaIndex = value.indexOf(',');
                if (commaIndex !== -1) {
                    // Conta quantos dígitos já existem após a vírgula
                    let digitsAfterComma = value.length - commaIndex - 1;
                    // Se já tiver 3 dígitos após a vírgula, bloqueia
                    if (digitsAfterComma >= 3) {
                        e.preventDefault();
                        return false;
                    }
                }
                return true;
            }
            
            // Se for vírgula e ainda não tiver vírgula no valor, permite
            if (key === ',' && value.indexOf(',') === -1) {
                return true;
            }
            
            // Bloqueia qualquer outro caractere
            e.preventDefault();
            return false;
        });

    }
}