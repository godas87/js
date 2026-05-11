(function(jQuery) {
    var BAZAR = window.BAZAR || {};
    BAZAR.anuncioEditar = function() {
        try {
            //JSON OBJECTS - js/classes/bazarListaCategorias.js
            let jsonSrc = (location.hostname === "localhost" || location.hostname === "127.0.0.1") ?
                'http://XXXXXX' :
                'https://XXXXXX';

            let servicoMarcas = null;
            if (typeof listaCategorias !== 'undefined') {
                try {
                    servicoMarcas = new listaCategorias(
                        'marcas_modelos',
                        jsonSrc + '/api/marcas-modelos.json'
                    );
                    if( servicoMarcas ){ servicoMarcas.init(); }
                } catch(e) {
                    console.error('Erro ao inicializar listaCategorias:', e);
                }
            }

            // Controle de formulário - js/classes/bazarFormProcess.js
            if (typeof bazarFormProcess !== 'undefined') {
                new bazarFormProcess('form-anuncio-editar');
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
                const comp = new bazarComponentesMarcasModelos();
                if (comp && typeof comp.clearStorageComponentes === 'function') {
                    comp.clearStorageComponentes();
                }                
            }

            // add NEW MODELO - js/classes/bazarStringModelos.js
            if (typeof bazarStringModelos !== 'undefined' && servicoMarcas) {
                new bazarStringModelos( servicoMarcas );
            }

            // Sistema de Tabs - js/classes/bazarTabs.js
            if (typeof bazarTabs !== 'undefined') {
                new bazarTabs('#tab-edit', '.tab-content');        
            }

            // ORDER DRAG DROP ITENS - js/classes/bazarDragDropElements.js
            if (typeof bazarDragDropElements !== 'undefined') {
                try {
                    // Verificar se o elemento existe antes de inicializar
                    const editGaleria = document.querySelector('.edit-galeria');
                    if (editGaleria) {
                        new bazarDragDropElements('edit-galeria');
                    }
                    // Verificar se o elemento de componentes existe
                    const componentesEl = document.querySelector('.componentes');
                    if (componentesEl) {
                        new bazarDragDropElements('componentes');
                    }
                } catch(e) {
                    console.error('Erro ao inicializar bazarDragDropElements:', e);
                }
            }

            // Preview de arquivos - js/classes/bazarPreviewFiles.js
            if (typeof bazarPreviewFiles !== 'undefined') {
                new bazarPreviewFiles();
            }

            // Componentes opcionais (Bicicleta) - js/classes/bazarComponentesOptional.js
            if (typeof bazarComponentesOptional === 'function') {
                bazarComponentesOptional();
            }

            //check input acept termos - js/classes/bazarFormLegalTerms.js
            if (typeof bazarFormLegalTerms !== 'undefined') {
                new bazarFormLegalTerms();            
            }

            // Medidas - js/classes/bazarMedidas.js
            if (typeof bazarMedidas !== 'undefined') {
                new bazarMedidas();
            }

            // Excluir imagens - js/classes/bazarAnuncioExcluirImagm.js
            BAZAR.anuncioExcluirImagm();
            

        } catch(e) {
            console.error('Erro geral em BAZAR.anuncioEditar:', e);
        }
    };

    window.BAZAR = BAZAR;
})(jQuery);