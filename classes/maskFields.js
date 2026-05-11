//https://github.com/igorescobar/jQuery-Mask-Plugin
class jQueryMaskFields {

    constructor() {
        this.jqueryMaskFieldsDefault();
        this.formatInputText();
    }

    jqueryMaskFieldsDefault(){

        //window.onload = function() {
        jQuery(".mask_cnpj input").mask("99.999.999/9999-99");
        jQuery("input.mask_cnpj").mask("99.999.999/9999-99");

        jQuery(".mask_number input").mask("999999999");
        jQuery("input.mask_number").mask("999999999");        
        
        var foneBehavior = function (val) {
            // console.log('foneBehavior', val);
            return val.replace(/\D/g, '').length === 11 ? '(00) 0.0000-0000' : '(00) 0000-00009';
        };
        var foneOptions = {
            onKeyPress: function(val, e, field, options) {
                field.mask( foneBehavior.apply( {}, arguments ), options );
            }
        };
        jQuery(".mask_phone_").mask(foneBehavior);
        jQuery(".mask_phone input").mask(foneBehavior, foneOptions);
        jQuery("input.mask_phone").mask(foneBehavior, foneOptions);

        jQuery(".mask_phone_cell input").mask('(99) 9.9999-9999');
        jQuery("input.mask_phone_cell").mask('(99) 9.9999-9999');

        jQuery(".mask_money input").mask('000.000,00', { reverse: true });
        jQuery("input.mask_money").mask('000.000,00', { reverse: true });

        jQuery(".mask_cpf input").mask('999.999.999-99');
        jQuery("input.mask_cpf").mask('999.999.999-99');

        jQuery(".mask_cep input").mask('99.999-999');
        jQuery("input.mask_cep").mask('99.999-999');

        jQuery(".mask_date input").mask('00/00/0000');
        jQuery("input.mask_date").mask('00/00/0000');

    }

    convertedToBrazilianName( nome = null ) {
        if( !nome ) return '';
        const preposicoes = ['de', 'da', 'do', 'dos', 'das'];
        const abreviacoes = {
            'dr.': 'Doutor',
            'dr': 'Doutor',
            'dra.': 'Doutora',
            'dra': 'Doutora',
            'sr.': 'Senhor',
            'sr': 'Senhor',
            'sra.': 'Senhora',
            'sra': 'Senhora'
        };
        const partesDoNome = nome.split(' ');
        return partesDoNome.map(part => {
            const palavra = part.toLowerCase();
            if (abreviacoes[palavra]) {
                return abreviacoes[palavra];
            } else if (preposicoes.includes(palavra)) {
                return palavra;
            } else {
                return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
            }
        }).join(' ');
    }

    formatInputText(){
        // Detectar quando o campo de texto é alterado e aplicar title case
        const capitalizeInputs = document.querySelectorAll('.format-text');
        if( capitalizeInputs.length > 0 ){
            const self = this;
            capitalizeInputs.forEach(input => {
                input.addEventListener('keyup', function(event) {
                    // Verificar se o campo tem classe lowercase - se tiver, não aplicar conversão
                    if( event.target.classList.contains('lowercase') || event.target.classList.contains('lower') ){
                        return; // Não aplicar conversão para campos lowercase
                    }
                    event.target.value = self.convertedToBrazilianName( event.target.value );
                });
            });
        }
    }
};