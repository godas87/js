/**
 * Checkout simplificado do Stripe usando Payment Links
 * Versão rápida para validação da ideia
 *
 * @package XXXXXX
 */
(function () {
  var BAZAR = window.BAZAR || {};

  /**
   * Retorna a porcentagem de desconto newsletter para labels (do PHP ou do botão, default 10).
   */
  function getDescontoPercent() {
    var btn = document.getElementById("btn-assinar-newsletter");
    if (btn && btn.getAttribute("data-desconto-percent")) {
      return btn.getAttribute("data-desconto-percent");
    }
    return typeof ajax_object !== "undefined" && ajax_object.bazar_desconto_percent != null
      ? String(ajax_object.bazar_desconto_percent)
      : "10";
  }

  /**
   * Obtém URL completa de login
   * @param {string} redirectTo - URL para redirecionar após login (opcional)
   * @return {string} URL completa de login
   */
  function getLoginUrl(redirectTo) {
    // Usar home_url do ajax_object se disponível, senão usar window.location.origin
    const homeUrl =
      typeof ajax_object !== "undefined" && ajax_object.home_url
        ? ajax_object.home_url
        : window.location.origin + "/";

    const loginUrl = homeUrl + "entrar/";

    if (redirectTo) {
      return loginUrl + "?redirect_to=" + encodeURIComponent(redirectTo);
    }

    return loginUrl;
  }

  /**
   * Delegação de clique para checkout (modal na single ou bloco #bazar-plano-checkout na página de sucesso).
   */
  function createCheckoutRootHandler(root, isLoggedIn) {
    return function (e) {
      const btn = e.target.closest("[data-checkout-tipo]");
      if (!btn || !root.contains(btn)) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      const rawTipo = (btn.getAttribute("data-checkout-tipo") || "simples").trim();
      const allowedTipos = ["simples", "newsletter", "promo"];
      const checkoutTipo = allowedTipos.indexOf(rawTipo) !== -1 ? rawTipo : "simples";
      const anuncioId = btn.getAttribute("data-anuncio-id");
      const requiresLogin = btn.getAttribute("data-requires-login") === "1";

      if (!isLoggedIn || requiresLogin) {
        sessionStorage.setItem("bazar_checkout_tipo", checkoutTipo);

        let loginRedirect = btn.getAttribute("data-login-redirect");
        if (!loginRedirect || loginRedirect === "") {
          const currentUrl = window.location.href.split("?")[0];
          loginRedirect =
            currentUrl +
            (currentUrl.indexOf("?") === -1 ? "?" : "&") +
            "impulsionar=1";
        }

        window.location.href = getLoginUrl(loginRedirect);
        return;
      }

      if (!anuncioId || anuncioId === "0") {
        console.error("Erro: ID do anúncio não encontrado. btn:", btn);
        alert("Erro: ID do anúncio não encontrado.");
        return;
      }

      processarCheckout(anuncioId, checkoutTipo, btn);
    };
  }

  function bindCheckoutRoot(element, isLoggedIn) {
    if (!element) {
      return;
    }
    if (element._bazar_checkout_handler) {
      element.removeEventListener("click", element._bazar_checkout_handler);
    }
    const handler = createCheckoutRootHandler(element, isLoggedIn);
    element.addEventListener("click", handler);
    element._bazar_checkout_handler = handler;
  }

  BAZAR.checkoutStripe = function () {
    const isLoggedIn =
      typeof ajax_object !== "undefined" && ajax_object.ajaxurl;

    bindCheckoutRoot(document.getElementById("modal-impulsionar"), isLoggedIn);
    bindCheckoutRoot(document.getElementById("bazar-plano-checkout"), isLoggedIn);
  };

  /**
   * Processa o checkout
   */
  function processarCheckout(anuncioId, tipo, clickedBtn) {
    // Verificar se usuário está logado antes de processar
    if (typeof ajax_object === "undefined" || !ajax_object.ajaxurl) {
      // Não está logado, redirecionar para login
      const currentUrl = window.location.href;
      window.location.href = getLoginUrl(currentUrl);
      return;
    }

    let btn = clickedBtn || null;
    if (!btn) {
      const safeTipo = ["simples", "newsletter", "promo"].indexOf(tipo) !== -1 ? tipo : "simples";
      btn = document.querySelector(
        '#modal-impulsionar [data-checkout-tipo="' +
          safeTipo +
          '"], #bazar-plano-checkout [data-checkout-tipo="' +
          safeTipo +
          '"]',
      );
    }

    // Desabilitar botão durante processamento
    if (btn) {
      const originalText = btn.innerHTML;
      btn.setAttribute("data-original-text", originalText);
      btn.disabled = true;
      btn.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Processando...';

      // Restaurar após 5 segundos (fallback)
      setTimeout(function () {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = originalText;
        }
      }, 5000);
    }

    // Preparar dados
    const formData = new FormData();
    formData.append("action", "bazar_checkout_stripe");
    formData.append("post_id", anuncioId);
    formData.append("tipo", tipo);
    formData.append("nonce", ajax_object.nonce_stripe_checkout || "");

    // Fazer requisição AJAX
    fetch(ajax_object.ajaxurl, {
      method: "POST",
      body: formData,
    })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP error! status: " + response.status);
        }
        return response.json();
      })
      .then(function (response) {
        // Restaurar botão
        if (btn) {
          btn.disabled = false;
          const originalText = btn.getAttribute("data-original-text");
          if (originalText) {
            btn.innerHTML = originalText;
          }
        }

        if (
          response &&
          response.success &&
          response.data &&
          response.data.checkout_url
        ) {
          // Fechar modal antes de redirecionar
          const modal = document.getElementById("modal-impulsionar");
          if (modal) {
            modal.classList.remove("open");
            document.body.classList.remove("block-scroll");
          }

          // Redirecionar para Payment Link do Stripe
          window.location.href = response.data.checkout_url;
        } else {
          // Mostrar erro
          const errorMsg =
            response && response.data && response.data.message
              ? response.data.message
              : "Erro ao criar checkout. Tente novamente.";
          alert(errorMsg);
        }
      })
      .catch(function (error) {
        // Restaurar botão
        if (btn) {
          btn.disabled = false;
          const originalText = btn.getAttribute("data-original-text");
          if (originalText) {
            btn.innerHTML = originalText;
          }
        }

        console.error("Erro AJAX:", error);
        alert("Erro ao processar solicitação. Tente novamente.");
      });
  }

  /**
   * Valida se o usuário pode usar o desconto de newsletter
   * @param {Function} callback - Função a ser chamada após validação (recebe can_use como parâmetro)
   */
  function validarDescontoNewsletter(callback) {
    if (typeof ajax_object === "undefined" || !ajax_object.ajaxurl) {
      if (callback) callback(false);
      return;
    }

    const formData = new FormData();
    formData.append("action", "bazar_validate_newsletter_discount");

    fetch(ajax_object.ajaxurl, {
      method: "POST",
      body: formData,
    })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP error! status: " + response.status);
        }
        return response.json();
      })
      .then(function (response) {
        const can_use =
          response &&
          response.success &&
          response.data &&
          response.data.can_use_discount === true;
        if (callback) callback(can_use);
      })
      .catch(function (error) {
        console.error("Erro ao validar desconto:", error);
        if (callback) callback(false);
      });
  }

  /**
   * Processa checkout automaticamente após login (modal ?impulsionar=1 ou página de sucesso com #bazar-plano-checkout).
   */
  function processarCheckoutAposLogin() {
    if (typeof ajax_object === "undefined" || !ajax_object.ajaxurl) {
      return;
    }

    setTimeout(function () {
      const tipoSalvo = sessionStorage.getItem("bazar_checkout_tipo");
      if (!tipoSalvo) {
        return;
      }

      const urlParams = new URLSearchParams(window.location.search);
      const impulsionar = urlParams.get("impulsionar");
      const modal = document.getElementById("modal-impulsionar");
      const plano = document.getElementById("bazar-plano-checkout");

      let anuncioId = null;
      if (plano) {
        const b = plano.querySelector("[data-anuncio-id]");
        if (b) {
          anuncioId = b.getAttribute("data-anuncio-id");
        }
      }
      if (!anuncioId || anuncioId === "0") {
        const btnImpulsionar = document.querySelector(
          ".btn-impulsionar-single, .btn-impulsionar, [data-anuncio-id]",
        );
        if (btnImpulsionar) {
          anuncioId = btnImpulsionar.getAttribute("data-anuncio-id");
        }
      }
      if (
        (!anuncioId || anuncioId === "0") &&
        typeof __BAZAR_PostId !== "undefined" &&
        __BAZAR_PostId
      ) {
        anuncioId = __BAZAR_PostId.toString();
      }
      if (!anuncioId || anuncioId === "0") {
        anuncioId = urlParams.get("p");
      }

      if (!anuncioId || anuncioId === "0") {
        return;
      }

      const usePlano = !!plano;
      const useModal =
        impulsionar === "1" && modal && modal.classList.contains("open");
      if (!usePlano && !useModal) {
        return;
      }

      sessionStorage.removeItem("bazar_checkout_tipo");

      if (tipoSalvo === "newsletter") {
        validarDescontoNewsletter(function (can_use) {
          const tipoFinal = can_use ? "newsletter" : "simples";
          setTimeout(function () {
            processarCheckout(anuncioId, tipoFinal);
          }, 300);
        });
      } else {
        setTimeout(function () {
          processarCheckout(anuncioId, tipoSalvo);
        }, 300);
      }
    }, 500);
  }

  // Executar ao carregar página
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", processarCheckoutAposLogin);
  } else {
    processarCheckoutAposLogin();
  }

  // Inicializar quando DOM estiver pronto
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      BAZAR.checkoutStripe();
    });
  } else {
    BAZAR.checkoutStripe();
  }

  window.BAZAR = BAZAR;
})();
