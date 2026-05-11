/**
 * BazarCEP - Classe para busca automática de CEP
 * 
 * Integra com BazarBikes_GeoAPI para preenchimento automático de formulários
 * 
 * @package XXXXXX
 * @version 1.0.0
 */

// ENUM de contextos
const CEP_CONTEXT = {
    MODAL: 'modal',
    FORMULARIO: 'formulario',
};

// Mapeamento de contextos para campos (sem logradouro, numero, complemento)
const CAMPOS_POR_CONTEXTO = {
    [CEP_CONTEXT.MODAL]: [
        '[name="cidade_modal"]',
        '[name="estado_modal"]',
        '[name="bairro_modal"]'
    ],
    [CEP_CONTEXT.FORMULARIO]: [
        '[name="bairro"]',
        '[name="cidade"]',
        '[name="estado"]',
        '[name="estado_sigla"]'
    ]
};

class BazarCEP {
    
    constructor() {
        this.isLoading = false;
        this.contextoAtual = CEP_CONTEXT.FORMULARIO;  
        this.ajaxUrl = '';
        this.nonce = '';
        // Configurar URL e nonce com fallbacks
        this.configureAjaxSettings();
        // Inicializar eventos
        this.initEvents();
    }
    
    /**
     * Configurar configurações AJAX com fallbacks
     */
    configureAjaxSettings() {
        // URL AJAX com fallback
        this.ajaxUrl = (typeof ajax_object !== 'undefined' && ajax_object.ajaxurl) 
            ? ajax_object.ajaxurl
            : window.location.origin + '/wp-admin/admin-ajax.php';
        
        // Nonce com fallback
        if (typeof ajax_object !== 'undefined' && ajax_object.bazar_geo_nonce) {
            this.nonce = ajax_object.bazar_geo_nonce;
        } else {
            // Fallback: buscar nonce do DOM
            const nonceMeta = document.querySelector('meta[name="bazarbikes_geo_nonce"]');
            this.nonce = nonceMeta ? nonceMeta.content : 'fallback_nonce';
        }        
        // Garantir que a URL seja absoluta
        if (this.ajaxUrl && this.ajaxUrl.startsWith('/')) {
            this.ajaxUrl = window.location.origin + this.ajaxUrl;            
        }
    }       
    
    /**
     * Inicializar eventos
     */
    initEvents() {
        // Buscar CEP quando campo perder foco
        const inputCep = document.getElementsByClassName('mask_cep');
        if( inputCep && inputCep.length > 0 ){
            for( let i = 0; i < inputCep.length; i++ ){

                // Casso o CEP ja esteja preenchido, habilia os inputs de endereço
                // if( inputCep[i].value !== '' ){
                //     this.disabledInputFields( false );
                // }

                inputCep[i].addEventListener('blur', (e) => {
                    if( e.target.value === '' ) {
                        this.clearLocationInputFields();
                        this.disabledInputFields( true );
                        return;
                    };
                    if ( this.validarCEP(e.target.value) ){
                        const contexto = this.detectarContexto( e.target );
                        this.processarCEP( e.target.value, contexto );
                    }
                }, true);

                inputCep[i].addEventListener('input', (e) => {
                    if ( this.validarCEP(e.target.value) ) {
                        // console.log('BazarCEP()->initEvents()->input(): CEP válido:', e.target.value);
                        const contexto = this.detectarContexto( e.target );
                        this.processarCEP( e.target.value, contexto );
                    }
                }, true);
            }
        }
    }
    
    /**
     * Detectar contexto baseado no campo CEP
     */
    detectarContexto( field ){

        let contexto = ( field.dataset.cepContext) 
            ? field.dataset.cepContext.toLowerCase() 
            : '';

        if( contexto && contexto === 'modal' ){
            return CEP_CONTEXT.MODAL;
        }
        else if( contexto && contexto === 'formulario' ){
            return CEP_CONTEXT.FORMULARIO;
        }
        // Contexto genérico como fallback
        return CEP_CONTEXT.GENERICO;
    }
    
    /**
     * Processar CEP com preenchimento automático
     * 
     * @param {string} cep CEP no formato XXXXX-XXX
     * @param {string} contexto Contexto da busca (modal, formulario, generico)
     */
    async processarCEP( cep, contexto = CEP_CONTEXT.FORMULARIO ){

        // Validar e tratar erro de CEP
        const validCep = this.validarCEP(cep);
        if( !validCep ){
            this.processErrorResultCEP( 'CEP inválido. Verifique o valor digitado.' );
            return null;
        }        

        try {            
            this.initActinos( contexto );
            // Buscar CEP   
            let cepLimpo = this.limparCEP(cep);            
            const dataCEP = await this.buscarCEP( cepLimpo );
            if( dataCEP ){
                await this.processSuccessResultCEP( dataCEP, contexto );
            } 
            else {
                this.processErrorResultCEP();
                return null;
            }            
        } 
        catch( error ){
            this.processErrorResultCEP( 'Erro ao buscar CEP' );            
            return null;
        } 
        finally {
            this.isLoading = false;
        }    
    }


    /**
     * Buscar CEP (método genérico)
     * 
     * @param {string} cep CEP no formato XXXXX-XXX
     * @returns {Promise<object|null>} Dados do CEP ou null se erro
     */
    async buscarCEP( cep ){

        if( !cep || typeof cep !== 'string' ) return null;
        
        // Remover bloqueio de isLoading para permitir múltiplas consultas
        // if( this.isLoading ){
        //     console.log('BazarCEP()->buscarCEP(): Busca de CEP em andamento, ignorando nova requisição');
        //     return null;
        // }                
        
        this.isLoading = true;
        
        try {
            const response = await new Promise((resolve, reject) => {
                jQuery.ajax({
                    url: this.ajaxUrl,
                    type: 'POST',
                    data: {
                        action: 'bazar_buscar_cep',
                        cep: cep,
                        nonce: this.nonce
                    },
                    success: function(data) {
                        resolve( data );
                    },
                    error: function(xhr, status, error) {
                        console.error('BazarCEP()->buscarCEP()->ajax().error(): Erro AJAX:', status, error, xhr.responseText);
                        reject(new Error(`Erro AJAX: ${status} - ${error}`));
                    }
                });
            });
            return this.processAjaxResponse( response );
        }
        catch( error ){
            return null;
        } 
        finally {
            this.isLoading = false;
        }    
    };

    processAjaxResponse( response ){
        // Verificar se o CEP foi encontrado (response.success === true)
        if( 
            response.success 
            && response.data 
            && response.data.localizacao 
            && response.data.localizacao.cep != '' 
        ){
            return response.data;
        }

        return null;
    }

    initActinos( contexto ){
        this.contextoAtual = contexto;        
        this.limparMensagem();
        this.showLoading();
        // Não desabilitar campos durante a busca - apenas mostrar loading
        this.disabledInputFields( true );
        this.clearLocationInputFields();
    }

    // loop through the fields and set the value to empty
    clearLocationInputFields(){
        for( let campo of CAMPOS_POR_CONTEXTO[ this.contextoAtual ] ){
            const inputField = document.querySelector( campo );
            if( inputField ){ inputField.value = ''; }
        }
    }

    async processSuccessResultCEP( dados, contexto ) {

        // console.log('BazarCEP()->processSuccessResultCEP(): dados:', dados);

        if( !dados || !contexto ){ return; }
        // Preencher campos (pode ser async se for modal)
        await this.preencherCampos( dados, contexto );
        this.hideLoading();
        this.disabledInputFields( false );
        this.setFocusFieldAfterProcess();
        this.showSuccess();
        // Localização global
        // this.salvarLocalizacaoGlobal( dados );        
        // this.dispatchEventCepPreenchido( dados );        
    }
    
    processErrorResultCEP( msg = 'CEP não encontrado. Verifique o valor digitado.' ) {
        
        // Garantir que msg seja sempre uma string
        let errorMessage = ( typeof msg === 'object' )
            ? 'CEP não encontrado. Verifique o valor digitado.'
            : msg;

        this.hideLoading();
        // Não desabilitar campos em caso de erro - apenas mostrar mensagem
        // this.disabledInputFields( true );
        this.showError( errorMessage );
    }
    
    /**
     * Preencher campos do formulário automaticamente
     * 
     * @param {object} dados Dados retornados pela API
     * @param {string} contexto Contexto da busca (modal, formulario, generico)
     */
    async preencherCampos( dados, contexto = CEP_CONTEXT.GENERICO ){
        // Preencher campos baseado no contexto        
        if( contexto === CEP_CONTEXT.FORMULARIO ){
            this.preencherCamposFormulario( dados );
        } 
        else{
            this.preencherCamposGenerico( dados );
        }
    }   


    /**
     * Preencher campos do formulário principal
     */
    preencherCamposFormulario( dados ) {
        
        if( !dados ){
            console.warn('BazarCEP()->preencherCamposFormulario(): Dados inválidos:', dados);
            return;
        }
        // Tratar nó localizacao se existir
        const localizacao = dados.localizacao || dados;
        
        // Loop nos campos do contexto atual
        for( let campo of CAMPOS_POR_CONTEXTO[ this.contextoAtual ] ){
            
            let fieldName = campo.replace('[name="', '')
                .replace('"]', '')
                .toLowerCase() || '';

            let fieldValue = '';

            if( fieldName === 'estado_sigla' ){
                // Para estado_sigla, usar a sigla da API ou converter do nome do estado
                fieldValue = ( localizacao.estado_sigla && localizacao.estado_sigla !== '' ) 
                    ? localizacao.estado_sigla 
                    : this.converterEstadoParaSigla( localizacao.estado );
            } else {
                // Para outros campos, usar o valor normal
                fieldValue = localizacao[ fieldName ] || '';
            }

            this.preencherCampo( campo, fieldValue );
        }
    }

    /**
     * Preencher campos genéricos
     */
    preencherCamposGenerico( dados ){
        this.preencherCamposFormulario( dados );
    }    

    /**
     * Preencher um campo específico
     */
    preencherCampo( seletor, valor ){
        const campo = document.querySelector(seletor);        
        if( campo && valor ){
            campo.value = valor;
        }
    }


    /*/// AUXILIARES //////////////////////////////////////////////////////*/
    /**
     * Mostrar indicador de carregamento
     */
    showLoading() {
        const cepField = document.querySelector('.mask_cep');
        if (cepField) {
            cepField.classList.add('cep-loading');
        }
    }
    
    /**
     * Esconder indicador de carregamento
     */
    hideLoading() {
        const cepField = document.querySelector('.mask_cep');
        if( cepField ){
            cepField.classList.remove('cep-loading');
            cepField.style.animation = '';
        }
    }

    /**
     * Habilitar/desabilitar campos de endereço baseado no contexto
     * Usa classe CSS ao invés de readonly para melhor UX
     */
    disabledInputFields( disabledState = false ) {
        
        // console.log('BazarCEP()->disabledInputFields(): disabledState:', disabledState);
        
        const campos = CAMPOS_POR_CONTEXTO[ this.contextoAtual ];        
        campos.forEach( seletor => {
            const campo = document.querySelector( seletor );
            if( campo ){
                // console.log('BazarCEP()->disabledInputFields(): Campo:', campo');
                // Usar classe CSS ao invés de readonly para melhor UX
                if( disabledState ){                    
                    campo.classList.add('cep-loading-field');
                    campo.value = '';
                } else {
                    // Verificar se o campo NÃO é cidade nem estado
                    let isCidadeOuEstado = campo.name === 'cidade' || campo.name === 'estado';
                    if( !isCidadeOuEstado ){
                        campo.classList.remove('cep-loading-field');
                    }
                }
            } 
            else {
                console.warn('BazarCEP()->disabledInputFields(): Campo não encontrado:', seletor);
            }
        });
    }

    setFocusFieldAfterProcess( field = 'bairro' ){        
        const inputNumero = document.querySelector('input[name="' + field + '"]');
        if( inputNumero ){
            inputNumero.focus();
            inputNumero.select();
        }
    }

    /**
     * Mostrar mensagem na div endereco-msg
     */
    mostrarMensagem( mensagem, tipo = 'info' ){
        const msgDiv = document.getElementById('endereco-msg');
        if( msgDiv ){            
            msgDiv.innerHTML = '<div class="alert alert-small alert-' + tipo + ' bold">' + mensagem + '</div>';
            msgDiv.style.display = 'block';
        } else {
            console.warn('BazarCEP()->mostrarMensagem(): Div endereco-msg não encontrada');
        }
        // Limpar mensagem após 7 segundos
        setTimeout(() => { this.limparMensagem(); }, 7000);
    }
    
    /**
     * Limpar mensagem da div endereco-msg
     */
    limparMensagem() {
        const msgDiv = document.getElementById('endereco-msg');
        if (msgDiv) {
            msgDiv.style.display = 'none';
            msgDiv.textContent = '';
            msgDiv.className = '';            
        } else {
            console.warn('BazarCEP()->limparMensagem(): Div endereco-msg não encontrada para limpeza');
        }
    }
    
    /**
     * Mostrar mensagem de sucesso
     * 
     * @param {string} message Mensagem a ser exibida
     */
    showSuccess( message = 'CEP encontrado com sucesso!' ){
        this.mostrarMensagem( message, 'success' );
    }
    
    /**
     * Mostrar mensagem de erro
     * 
     * @param {string} message Mensagem a ser exibida
     */
    showError( message ) {
        this.mostrarMensagem(message, 'error');
    }
    
    
    /*/// LOCALIZACAO GLOBAL //////////////////////////////////////////////////////*/

    /**
     * Obter localização global do usuário
     * PADRÃO UNIFICADO: Sempre retorna o mesmo formato
     * 
     * @returns {object|null} Objeto de localização ou null se não definida
     */
    obterLocalizacaoGlobal() {
        const saved = this.carregarLocalStorage();
        if( saved ){
            return JSON.parse( saved );
        }
        return null;
    }
        
    
    /**
     * Salvar localização global de forma unificada
     * PADRÃO UNIFICADO: Sempre usa o mesmo formato
     * 
     * @param {object} dados Dados do CEP padronizados
     */
    salvarLocalizacaoGlobal(dados) {
        if (!dados) { return; }
        // Salvar no localStorage
        this.salvarLocalStorage(dados);       
    }        
    

    /**
     * Carregar localização do servidor
     * 
     * @returns {Promise<object|null>} Dados de localização ou null
     */
    async carregarLocalStorage() {
        try {
            const saved = localStorage.getItem('bazar_user_location');
            if( saved ){
                return JSON.parse( saved );
            }
        } 
        catch( error ){
            console.warn('BazarCEP->carregarLocalStorage()', error);
        }
        return null;
    }

    /**
     * Salvar localização no servidor
     * 
     * @param {object} dados Dados de localização
     * @returns {Promise<boolean>} True se salvo com sucesso
     */
    async salvarLocalStorage( dados ) {
        this.limparLocalizacaoGlobal();
        try {
            localStorage.setItem(
                'bazar_user_location', 
                JSON.stringify(dados)
            );
        } 
        catch( error ){
            console.warn('BazarCEP->salvarLocalStorage()', error);
        }        
    }

    /**
     * Limpar localização global
     */
    limparLocalizacaoGlobal() {
        // Limpar localStorage
        localStorage.removeItem('bazar_user_location');
    }    
    
    /**
     * Disparar evento personalizado
     * 
     * @param {string} eventName Nome do evento
     * @param {object} data Dados do evento
     */
    dispatchEvent(eventName, data) {
        const event = new CustomEvent(`bazarCEP:${eventName}`, {
            detail: data
        });
        document.dispatchEvent(event);
    }

    dispatchEventCepPreenchido( data ) {
        const event = this.dispatchEvent( 'cepPreenchido', data );        
    }
    

    /*/// VALIDAÇÃO //////////////////////////////////////////////////////*/

    /**
     * Validar CEP
     * 
     * @param {string} cep CEP a ser validado
     * @return {boolean} True se válido
     */
    validarCEP( cep ) {
        
        if (!cep || typeof cep !== 'string') {
            return false;
        }

        const cepLimpo = this.limparCEP(cep);        
        // Deve ter exatamente 8 dígitos
        if (cepLimpo.length !== 8) {
            return false;
        }        
        // Não pode ser todos os dígitos iguais (ex: 00000000, 11111111)
        if (/^(\d)\1+$/.test(cepLimpo)) {
            return false;
        }
        
        return true;
    }
    
    /**
     * Limpar CEP
     * 
     * @param {string} cep CEP a ser limpo
     * @return {string} CEP limpo
     */
    limparCEP(cep) {
        return cep.replace(/\D/g, '');
    }
    
    /**
     * Formatar CEP
     * 
     * @param {string} cep CEP a ser formatado
     * @return {string} CEP formatado
     */
    formatarCEP(cep) {
        const cepLimpo = this.limparCEP(cep);
        if (cepLimpo.length === 8) {
            return cepLimpo.replace(/(\d{5})(\d{3})/, '$1-$2');
        }
        return cep;
    }
    
    /**
     * Converter nome do estado para sigla
     * 
     * @param {string} nomeEstado Nome completo do estado
     * @return {string} Sigla do estado
     */
    converterEstadoParaSigla(nomeEstado) {
        const estados = {
            'Acre': 'AC', 'Alagoas': 'AL', 'Amapá': 'AP', 'Amazonas': 'AM',
            'Bahia': 'BA', 'Ceará': 'CE', 'Distrito Federal': 'DF', 'Espírito Santo': 'ES',
            'Goiás': 'GO', 'Maranhão': 'MA', 'Mato Grosso': 'MT', 'Mato Grosso do Sul': 'MS',
            'Minas Gerais': 'MG', 'Pará': 'PA', 'Paraíba': 'PB', 'Paraná': 'PR',
            'Pernambuco': 'PE', 'Piauí': 'PI', 'Rio de Janeiro': 'RJ', 'Rio Grande do Norte': 'RN',
            'Rio Grande do Sul': 'RS', 'Rondônia': 'RO', 'Roraima': 'RR', 'Santa Catarina': 'SC',
            'São Paulo': 'SP', 'Sergipe': 'SE', 'Tocantins': 'TO'
        };
        // Verificar se o nome do estado é uma sigla caso contrário retorna o valor recebido
        return estados[nomeEstado] || nomeEstado;
    }
    
    /**
     * Testar conectividade da API
     * 
     * @return {Promise<boolean>} True se a API estiver funcionando
     */
    async testarConectividade() {
        try {
            // 22640071
            const dados = await this.buscarCEP('01001000');
            if( dados ){
                console.log('BazarCEP()->testarConectividade(): Teste de conectividade - Dados recebidos:', dados);
                return true;
            } else {
                console.error('BazarCEP: Teste de conectividade falhou - Nenhum dado retornado');
                return dados;
            }
            
        } catch (error) {
            console.error('BazarCEP: Erro no teste de conectividade:', error);
            return false;
        }
    }
}

// Inicializar automaticamente quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', function() {
    // Aguardar ajax_object estar disponível
    const waitForAjaxObject = () => {
        if (typeof ajax_object !== 'undefined') {        
            // Testar conectividade após inicialização
            setTimeout(async () => {
                window.BazarCEP = new BazarCEP();
                const conectividade = await window.BazarCEP.testarConectividade();
            }, 1000);
        } else {
            console.log('BazarCEP: ajax_object ainda não disponível, aguardando...');
            setTimeout(waitForAjaxObject, 100);
        }
    };    
    // Iniciar verificação
    // waitForAjaxObject();
});
