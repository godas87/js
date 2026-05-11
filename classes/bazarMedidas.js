class bazarMedidas {
    
    constructor() {
        // Seletores CSS como constantes (não elementos HTML)
        this.selectors = {
            buttonAdd: '#btn-nova-medida, #btn-nova-medida-acessorio',
            buttonRemove: '.btn-remover-medida',
            rowMedida: '.medidas-item-row'
        };
        
        this.init();
    }
    
    init() {
        // Aguardar DOM estar pronto
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.attachEvents());
        } else {
            this.attachEvents();
        }
    }
    
    attachEvents() {
        // Usar delegação de eventos para funcionar com ambos os botões
        document.addEventListener('click', (e) => {
            // Botão "Nova Medida" - funciona para peças e acessórios
            const btn = e.target.closest( this.selectors.buttonAdd );
            if( btn ){
                e.preventDefault();
                e.stopPropagation();
                this.handleAddMedida( btn );
            }
            
            // Botão remover medida
            if( e.target.closest( this.selectors.buttonRemove ) ){
                e.preventDefault();
                e.stopPropagation();
                const row = e.target.closest( this.selectors.rowMedida );
                if( row ){
                    this.removeMedida( row );
                }
            }
        });
    }
    
    getContainer( button ) {
        // Encontrar o container pai (add-peca, add-acessorio, edit-peca ou edit-acessorio)
        return button.closest('#add-peca, #add-acessorio, #edit-peca, #edit-acessorio');
    }
    
    getContainerElements( container ){
        
        if (!container) return null;
        
        const dynamicContainer = container.querySelector('.medidas-dynamic-container');
        
        // Detectar se é acessório baseado no ID do container
        const isAcessorio = container.id === 'add-acessorio' || container.id === 'edit-acessorio';
        
        // Determinar os nomes dos campos baseado na categoria
        const medidasField = isAcessorio ? 'medidas_acessorio[0]' : 'medidas[0]';
        const medidasChildField = isAcessorio ? 'medidas_acessorio_child[0]' : 'medidas_child[0]';
        
        const firstSelect = container.querySelector(`select[name="${medidasField}"]`);
        const firstChildSelect = container.querySelector(`select[name="${medidasChildField}"]`);
        
        if( !dynamicContainer || !firstSelect || !firstChildSelect ){
            console.warn('bazarMedidas: Elementos não encontrados no container', {
                dynamicContainer: !!dynamicContainer,
                firstSelect: !!firstSelect,
                firstChildSelect: !!firstChildSelect,
                containerId: container.id,
                isAcessorio: isAcessorio
            });
            return null;
        }
        
        return { dynamicContainer, firstSelect, firstChildSelect, isAcessorio };
    }
    
    getNextIndex( container ) {
        
        if( !container ) return 0;
        
        // Detectar se é acessório baseado no ID do container
        const isAcessorio = container.id === 'add-acessorio' || container.id === 'edit-acessorio';
        
        // Buscar todos os selects de medidas existentes (incluindo dinâmicos)
        const prefix = isAcessorio ? 'medidas_acessorio[' : 'medidas[';
        const existingSelects = container.querySelectorAll(`select[name^="${prefix}"]`);
        if( !existingSelects ) return 0;
        
        return existingSelects.length;
    }
    
    handleAddMedida( button ) {

        const container = this.getContainer( button );
        if( !container ){
            console.error('bazarMedidas: Container não encontrado');
            return;
        }
        
        const elements = this.getContainerElements( container );
        if( !elements ){
            console.error('bazarMedidas: Elementos não encontrados no container');
            return;
        }
        
        const newIndex = this.getNextIndex( container );
        
        // Criar nova linha de medida
        const { dynamicContainer, firstSelect, firstChildSelect, isAcessorio } = elements;
        const newRow = this.createMedidaRow( 
            firstSelect, 
            firstChildSelect, 
            newIndex,
            isAcessorio
        );
        
        // Adicionar ao container dinâmico
        dynamicContainer.appendChild( newRow );
        
        this.animateIn( newRow );        
    }

    animateIn( newRow ){
        if( !newRow ) return;
        // Animação de entrada
        setTimeout(() => {
            newRow.style.opacity = '1';
            newRow.style.transform = 'translateY(0)';
        }, 10);
    }

    animateOut( rowElement ){
        if( !rowElement ) return;
        // Animação de saída
        rowElement.style.opacity = '0';
        rowElement.style.transform = 'translateX(-20px)';        
        setTimeout(() => {
            rowElement.remove();
        }, 300);
    }
    
    // HTML EXEMPLO:
    /*
    // <div class="row medidas-item-row" style="opacity: 1; transform: translateY(0px); transition: 0.3s;">
    //  <div class="s-12 m-6 col">
    //   <label>Medida:</label>
    //   <select 
    //   name="medidas[index]" 
    //   id="medidas_index" 
    //   class="list-sub-item" 
    //   data-categ="medidas" 
    //   data-label="Medida" 
    //   data-child="medidas_child_index" 
    //   data-allitens="true"
    //   >
    //       <option value="">Selecione</option>    
    //   </select>
    // </div>
    // <div class="s-12 m-6 col">
    //  <label>Especificação:</label>
    //  <select id="medidas_child_index" name="medidas_child[index]">
    //      <option value="">Selecione</option>    
    //  </select>
    // </div>    
    // <button type="button" class="button btn-remover-medida" title="Remover medida">
    //  <i class="fa fa-times"></i>
    // </button>
    // </div>
    */
    createMedidaRow( firstSelect, firstChildSelect, index, isAcessorio = false ){
        // Criar container da linha
        const newRow = document.createElement('div');
        newRow.className = 'row medidas-item-row';
        newRow.style.opacity = '0';
        newRow.style.transform = 'translateY(-10px)';
        newRow.style.transition = 'all 0.3s ease';
        
        // Determinar prefixos dos campos baseado na categoria
        const medidasPrefix = isAcessorio ? 'medidas_acessorio' : 'medidas';
        const medidasChildPrefix = isAcessorio ? 'medidas_acessorio_child' : 'medidas_child';
        const medidasIdSuffix = isAcessorio ? '_acessorio' : '';
        
        // Coluna do select de medida
        const colSelect = document.createElement('div');
        colSelect.className = 's-12 m-6 col';
        
        const labelMedida = document.createElement('label');
        labelMedida.textContent = 'Medida:';
        colSelect.appendChild(labelMedida);
        
        // Clonar e configurar select de medida
        const newSelect = firstSelect.cloneNode(true);
        newSelect.id = 'medidas_' + index + medidasIdSuffix;
        newSelect.name = medidasPrefix + '[' + index + ']';
        newSelect.setAttribute('data-child', 'medidas_child_' + index + medidasIdSuffix);
        newSelect.setAttribute('data-categ', 'medidas');
        newSelect.setAttribute('data-label', 'Medida');
        newSelect.setAttribute('data-allitens', 'true');
        newSelect.classList.add('list-sub-item');
        // Medidas são opcionais - adicionar classe not_required
        newSelect.classList.add('not_required');
        newSelect.value = '';
        
        colSelect.appendChild(newSelect);
        newRow.appendChild(colSelect);
        
        // Coluna do select de especificação
        const colChild = document.createElement('div');
        colChild.className = 's-12 m-6 col';
        
        const labelEspecificacao = document.createElement('label');
        labelEspecificacao.textContent = 'Especificação:';
        colChild.appendChild(labelEspecificacao);
        
        // Clonar e configurar select de especificação
        const newChildSelect = firstChildSelect.cloneNode( true );
        newChildSelect.id = 'medidas_child_' + index + medidasIdSuffix;
        newChildSelect.name = medidasChildPrefix + '[' + index + ']';
        // Medidas são opcionais - adicionar classe not_required
        newChildSelect.classList.add('not_required');
        newChildSelect.value = '';
        
        colChild.appendChild( newChildSelect );
        newRow.appendChild( colChild );
        
        // Botão remover
        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'button btn-remover-medida';
        removeBtn.title = 'Remover medida';
        removeBtn.innerHTML = '<i class="fa fa-times"></i>';
        
        newRow.appendChild( removeBtn );
        
        return newRow;
    }
    
    removeMedida( rowElement ) {
        if (!rowElement) return;
        this.animateOut( rowElement );
    }
        
}

