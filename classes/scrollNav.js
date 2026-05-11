class ScrollNav {
    constructor( targetId, offset = 250 ){

        const element = jQuery(targetId);
        
        // Verificar se o elemento existe
        if (element.length === 0) {
            console.warn('Elemento não encontrado para ScrollNav:', targetId);
            return;
        }
        
        var x = element.offset();
        
        // Verificar se o offset foi calculado corretamente
        if (!x || typeof x.top === 'undefined') {
            console.warn('Não foi possível calcular a posição do elemento:', targetId);
            return;
        }
        
        jQuery('html, body').animate({
            scrollTop: x.top - offset
        }, 120);

    }
};