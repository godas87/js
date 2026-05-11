class toogleUl{

    constructor( target = 'toogle' ){ 
        this.target = target;
        this.toogle;
        this.itens;
        this.init();
    }
    
    init(){

        let target = this.target;
        this.toogle = document.getElementById( target );
        if( this.toogle ) {
            

            this.itens = this.toogle.getElementsByTagName('li');        
            for( let x = 0; x < this.itens.length; x++ ){   
                                
                //click event
                let self = this;
                self.itens[x].querySelector('.toogleLink').addEventListener('click', function( e ){
                    e.preventDefault();                    
                    self.itens[x].querySelector('.question').classList.toggle('active');
                    self.itens[x].querySelector('i').classList.toggle('active');
                });

            };
        } 
    }
}