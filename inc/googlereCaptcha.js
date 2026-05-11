(function($) {
    var BAZAR = window.BAZAR || {};
    BAZAR.googlereCaptcha = () => {
        
        const commentForm = document.getElementById('commentform'); 
        if( commentForm ) { commentForm.removeAttribute('novalidate'); }

        if( jQuery('form').length > 0 ) {
            jQuery('form').submit(function(event) {
                event.preventDefault();                
        
                let form = jQuery(this); // Obtenha o formulário atual que está sendo enviado
                // Desative o botão de envio
                let submitButton = form.find('button[type="submit"], input[type="submit"], input[type="image"]');
                submitButton.prop('disabled', true);
        
                let hasActionInput = ( form.find('input[name="action"]').length && form.find( 'input[name="action"]' ).val().length );        
        
                let actionValue = ( hasActionInput )
                    ? form.find('input[name="action"]').val()
                    : 'submit_form';
        
                if( !hasActionInput ) {
                    form.prepend('<input type="hidden" name="action" value="'+actionValue+'">');            
                }                
        
                grecaptcha.ready(function() {
                    grecaptcha.execute('XXXXXX', { action: actionValue }).then(function(token) {
                        form.prepend('<input type="hidden" name="g-recaptcha-response" value="' + token + '">');
                        submitButton.prop('disabled', false); // Reative o botão de envio após a conclusão do processo
                        form.unbind('submit').submit();
                        //form.submit();
                    });
                });
            });
        }

    };
    window.BAZAR = BAZAR;
})(jQuery);