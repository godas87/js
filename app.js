/* COMBINE JS FILES WHITE KOLA */
// @koala-prepend "lib/jquery.min.js"
// @koala-prepend "lib/jquery.mask.js"
// @koala-prepend "lib/jquery.swipebox.min.js"
// @koala-prepend "lib/splide.min.js"
// @koala-prepend "lib/datepicker.min.js"

//@koala-prepend "classes/anuncioMarcarVendido.js"
//@koala-prepend "classes/exit.js"
//@koala-prepend "classes/loadPreLoader.js"
//@koala-prepend "classes/maskFields.js"
//@koala-prepend "classes/validations.js"
//@koala-prepend "classes/scrollNav.js"
//@koala-prepend "classes/bazarFormLegalTerms.js"
//@koala-prepend "classes/bazarFormValidator.js"
//@koala-prepend "classes/bazarAnuncioTitleGenerator.js"
//@koala-prepend "classes/bazarFormProcess.js"
//@koala-prepend "classes/bazarFormSendMail.js"
//@koala-prepend "classes/bazarListSubItem.js"
//@koala-prepend "classes/bazarListaCategorias.js"
//@koala-prepend "classes/bazarComponentes.js"
//@koala-prepend "classes/bazarComponentesOptional.js"
//@koala-prepend "classes/bazarPreviewFiles.js"
//@koala-prepend "classes/bazarDragDropElements.js"
//@koala-prepend "classes/bazarStringModelos.js"
//@koala-prepend "classes/bazarMaskPeso.js"
//@koala-prepend "classes/bazarRating.js"
//@koala-prepend "classes/bazarCountClick.js"
//@koala-prepend "classes/bazarWhatsappButton.js"
//@koala-prepend "classes/bazarScreenshot.js"
//@koala-prepend "classes/BazarCEP.js"
//@koala-prepend "classes/bazarViewPassword.js"
//@koala-prepend "classes/bazarFormProcess.js"
//@koala-prepend "classes/bazarTabs.js"
//@koala-prepend "classes/bazarMedidas.js"
//@koala-prepend "classes/bazarAnuncioAprovarReprovar.js"
//@koala-prepend "classes/toggle.js"
//@koala-prepend "classes/textAreaCount.js"
//@koala-prepend "classes/bazarToggleDescription.js"

//@koala-prepend "inc/header.js"
//@koala-prepend "inc/googlereCaptcha.js"
//@koala-prepend "inc/slideImages.js"
//@koala-prepend "inc/slideHomeTaxonomy.js"
//@koala-prepend "inc/slideRelated.js"
//@koala-prepend "inc/slideRelatedBlog.js"
//@koala-prepend "inc/slideDestaques.js"
//@koala-prepend "inc/headerScroll.js"
//@koala-prepend "inc/datePickerConfig.js"
//@koala-prepend "inc/modal.js"
//@koala-prepend "inc/modalAlertMessage.js"
//@koala-prepend "inc/userBlockCommon.js"
//@koala-prepend "inc/cadastroNomeSobrenome.js"
//@koala-prepend "inc/utmCapture.js"
//@koala-prepend "inc/bazarMetaBuyerLead.js"

//@koala-prepend "pages/login.js"
//@koala-prepend "pages/cadastroInserir.js"
//@koala-prepend "pages/cadastroEditar.js"
//@koala-prepend "pages/cadastroConfirmarEmail.js"
//@koala-prepend "pages/cadastroReenviarSenha.js"
//@koala-prepend "pages/alterarSenha.js"
//@koala-prepend "pages/userCancelReactivate.js"
//@koala-prepend "pages/userCancelAccount.js"
//@koala-prepend "pages/anuncioInserir.js"
//@koala-prepend "pages/anuncioEditar.js"
//@koala-prepend "pages/anuncioExibir.js"
//@koala-prepend "pages/anuncioExcluir.js"
//@koala-prepend "pages/anuncioExcluirImagm.js"
//@koala-prepend "pages/feedBackForm.js"
//@koala-prepend "pages/busca.js"
//@koala-prepend "pages/single.js"
//@koala-prepend "pages/index.js"
//@koala-prepend "pages/contato.js"
//@koala-prepend "pages/blog.js"
//@koala-prepend "pages/home.js"
//@koala-prepend "pages/vender.js"
//@koala-prepend "pages/checkoutStripe.js"
//@koala-prepend "pages/landing.js"

(function () {
  function initPages() {
    BAZAR.header();
    BAZAR.busca();
    BAZAR.contato();
    BAZAR.modal();

    // classes
    if (typeof listSubItem !== "undefined") {
      new listSubItem();
    }

    if (typeof bazarExit !== "undefined") {
      new bazarExit();
    }

    if (typeof BazarCEP !== "undefined") {
      new BazarCEP();
    }
    if (typeof bazarUtmCapture !== "undefined") {
      new bazarUtmCapture();
    }

    if (typeof __BAZAR_Page !== "undefined") {
      switch (__BAZAR_Page) {
        case "single":
          BAZAR.single();
          break;

        case "index":
          BAZAR.index();
          break;

        case "home":
          BAZAR.home();
          break;

        case "login":
          BAZAR.login();
          break;

        case "cadastro-inserir":
          BAZAR.cadastroInserir();
          break;

        case "cadastro-editar":
          BAZAR.cadastroEditar();
          break;

        case "cadastro-confirmar-email":
          BAZAR.cadastroConfirmarEmail();
          break;

        case "cadastro-reenviar-senha":
          BAZAR.cadastroReenviarSenha();
          break;

        case "alterar-senha":
          BAZAR.alterarSenha();
          break;

        case "anuncio-inserir":
          BAZAR.anuncioInserir();
          break;

        case "anuncio-editar":
          BAZAR.anuncioEditar();
          break;

        case "anuncio-exibir":
          BAZAR.anuncioExibir();
          break;

        case "blog":
          BAZAR.blog();
          break;

        case "vender":
          BAZAR.vender();
          break;

        case "landing":
          BAZAR.landing();
          break;

        case "feedback-form":
          BAZAR.feedBackForm();
          break;
      }
    }
  }

  // Pages functions
  setTimeout(() => {
    initPages();
  }, 50);
})();
