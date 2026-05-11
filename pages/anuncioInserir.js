(function(jQuery) {

    var BAZAR = window.BAZAR || {};
    BAZAR.anuncioInserir = function() {

        //JSON OBJECTS - js/classes/bazarListaCategorias.js
        let jsonSrc = (location.hostname === "localhost" || location.hostname === "127.0.0.1") ?
            'http://XXXXXX' :
            'https://XXXXXX';


        const servicoMarcas = new listaCategorias(
            'marcas_modelos',
            jsonSrc + '/api/marcas-modelos.json'
        );
        if( servicoMarcas ){ servicoMarcas.init(); }
    

        // Controle de formulário - js/classes/bazarFormProcess.js
        if (typeof bazarFormProcess !== 'undefined') {
            new bazarFormProcess( 'form-anuncio-inserir' );
        }

        //check max lenght textarea input - js/classes/textAreaCount.js
        if (typeof textAreaCount !== 'undefined') {
            new textAreaCount('txt-descricao');
        }

        // MASK INPUT PESO - js/classes/bazarMaskPeso.js
        if (typeof bazarMaskPeso !== 'undefined') {
            new bazarMaskPeso();
        }

        // COMPONENTES ADD - js/classes/bazarComponentes.js
        if (typeof bazarComponentesMarcasModelos !== 'undefined') {
            new bazarComponentesMarcasModelos();
        }

        // add NEW MODELO - js/classes/bazarStringModelos.js
        if (typeof bazarStringModelos !== 'undefined' && servicoMarcas) {
            new bazarStringModelos( servicoMarcas );
        }        

        // Sistema de Tabs - js/classes/bazarTabs.js
        if (typeof bazarTabs !== 'undefined') {
            new bazarTabs('#tab-add', '.tab-content');
        }

        // Medidas - js/classes/bazarMedidas.js
        if (typeof bazarMedidas !== 'undefined') {
            new bazarMedidas();
        }

        // Preview de arquivos - js/classes/bazarPreviewFiles.js
        if (typeof bazarPreviewFiles !== 'undefined') {
            new bazarPreviewFiles();
        }

        // Componentes opcionais (Bicicleta) - js/classes/bazarComponentesOptional.js
        if (typeof bazarComponentesOptional === 'function') {
            bazarComponentesOptional();
        }

    };

    window.BAZAR = BAZAR;
})(jQuery);