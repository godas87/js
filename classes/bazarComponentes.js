class bazarComponentesMarcasModelos {

    constructor() {        
        this.componentes = document.querySelectorAll('.componente');
        this.jsonSrc = this.initJsonObjects();

        setTimeout(() => {
            this.loadJsonData();
        }, 100);
    }

    initJsonObjects() {
        return (
            location.hostname === "localhost" 
            || location.hostname === "127.0.0.1"
        ) 
            ? 'http://XXXXXX' 
            : 'https://XXXXXX';        
    }

    loadJsonData() {
        this.componentes.forEach(componente => {
            
            const key = componente.getAttribute('data-key');
            let marcaSelect = document.getElementById(`marca_${key}`); 
            if( marcaSelect ){
                let servicoMarcas = new listaCategorias( 
                    marcaSelect.id, 
                    this.jsonSrc + '/api/marcas-modelos.json'
                );
                servicoMarcas.init();
            }            
            
        });
    }    
    
}