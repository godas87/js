class bazarViewPassword {
  
  constructor() {
      this.viewPasswordInput = document.getElementById('showPpass');                  
      this.viewPasswordConfirmarInput = document.getElementById('showPpassConfirm');    
      this.events();
  };

  events(){
    
    if( this.viewPasswordInput != undefined ){
      
      // CLICK
      this.viewPasswordInput.onclick = (event) => {
        if( 
          event.target.previousElementSibling 
          && event.target.previousElementSibling.value != '' 
        ){
          this.showPasswordInput( event );
        }
      }

      // HOVER
      this.viewPasswordInput.onmouseover = (event) => {
        if( 
          event.target.previousElementSibling 
          && event.target.previousElementSibling.value != '' 
        ){
          event.target.classList.toggle('cursor-pointer');
        }
      }      

    }

    if( this.viewPasswordConfirmarInput != undefined ){
      // CLICK
      this.viewPasswordConfirmarInput.onclick = (event) => {
        if( 
          event.target.previousElementSibling 
          && event.target.previousElementSibling.value != '' 
        ){
          event.target.classList.toggle('cursor-pointer');
          this.showPasswordInput( event );
        }
      }
      // HOVER
      this.viewPasswordConfirmarInput.onmouseover = (event) => {
        if( 
          event.target.previousElementSibling 
          && event.target.previousElementSibling.value != '' 
        ){
          event.target.classList.toggle('cursor-pointer');
        }
      }
    }
   
  }

  showPasswordInput( eventTarget ){
     
     if( !eventTarget ) return;

     // Buscar o input que está ao lado do span clicado
     const passwordInput = eventTarget.target.previousElementSibling;
     if( !passwordInput || passwordInput.tagName !== 'INPUT' ){
       console.warn('Input de senha não encontrado');
       return;
     }

     // Alternar entre password e text
     const currentType = passwordInput.getAttribute('type');
     if( currentType === 'password' ){
       passwordInput.setAttribute('type', 'text');
       eventTarget.target.classList.add('fa-eye-slash');
       eventTarget.target.classList.remove('fa-eye');
     } else {
       passwordInput.setAttribute('type', 'password');       
       eventTarget.target.classList.add('fa-eye');
       eventTarget.target.classList.remove('fa-eye-slash');
     }
   }

};