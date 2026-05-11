/**
 *
 * Controla a abertura e fechamento dos modais
 *
 * @package XXXXXX
 * @version 2.0.0
 */

(function ($) {
  var BAZAR = window.BAZAR || {};

  /**
   * Utilitários para manipulação de DOM
   */
  const DOMUtils = {
    toggleClass: function (element, className) {
      if (element) {
        element.classList.toggle(className);
      }
    },

    addClass: function (element, className) {
      if (element) {
        element.classList.add(className);
      }
    },

    removeClass: function (element, className) {
      if (element) {
        element.classList.remove(className);
      }
    },

    query: function (selector) {
      return document.querySelector(selector);
    },

    queryAll: function (selector) {
      return document.querySelectorAll(selector);
    },

    getData: function (element, key) {
      return element ? element.getAttribute("data-" + key) : null;
    },

    setAttr: function (element, attr, value) {
      if (element) {
        element.setAttribute(attr, value);
      }
    },
  };

  /**
   * Inicializa modal de impulsionar quando aberto automaticamente
   * @param {HTMLElement} modalElement - Elemento do modal
   */
  function inicializarModalImpulsionarAuto(modalElement) {
    if (!modalElement || !modalElement.classList.contains("open")) {
      return;
    }

    DOMUtils.addClass(document.body, "block-scroll");

    // Verificar se é guest CTA (modal aberto para não logados com ?impulsionar=1)
    const isGuestCta =
      modalElement.getAttribute("data-impulsionar-guest-cta") === "1";

    if (isGuestCta) {
      // Para guest CTA: não chamar AJAX, apenas mostrar botões e inicializar checkout handlers
      const modalContent = modalElement.querySelector(".modal-content");
      if (modalContent) modalContent.classList.remove("is-loading");

      // Mostrar botões (já estão no HTML com data-requires-login e data-login-redirect)
      const buttonsContainer = modalElement.querySelector(
        ".impulsionar-buttons",
      );
      if (buttonsContainer) {
        buttonsContainer.style.display = "flex";
      }

      // Inicializar handlers de checkout (para redirect para login)
      if (
        typeof BAZAR !== "undefined" &&
        typeof BAZAR.checkoutStripe === "function"
      ) {
        BAZAR.checkoutStripe();
      }

      return; // Não continuar com o fluxo de AJAX
    }

    // Fluxo normal (usuário logado): carregar dados do anúncio via AJAX
    const modalContent = modalElement.querySelector(".modal-content");
    if (modalContent) modalContent.classList.add("is-loading");

    // Tentar obter ID do anúncio para carregar dados
    let anuncioId = null;

    // 1. Tentar via botão na página (prioridade)
    const btnimpulsionar = DOMUtils.query(
      ".btn-impulsionar-single, .btn-impulsionar, [data-anuncio-id]",
    );
    if (btnimpulsionar) {
      const dataId = DOMUtils.getData(btnimpulsionar, "anuncio-id");
      if (dataId && dataId !== "0") {
        anuncioId = dataId;
      }
    }

    // 2. Se não encontrou, tentar via botões dentro do modal
    if (!anuncioId || anuncioId === "0") {
      const btnCheckout = modalElement.querySelector("#btn-checkout-stripe");
      if (btnCheckout) {
        const dataId = DOMUtils.getData(btnCheckout, "anuncio-id");
        if (dataId && dataId !== "0") {
          anuncioId = dataId;
        }
      }
    }

    // 3. Se estiver na single, tentar usar __BAZAR_PostId
    if (
      (!anuncioId || anuncioId === "0") &&
      typeof __BAZAR_PostId !== "undefined" &&
      __BAZAR_PostId
    ) {
      anuncioId = __BAZAR_PostId.toString();
    }

    // 4. Se ainda não encontrou, tentar via URL (single.php?p=123)
    if (!anuncioId || anuncioId === "0") {
      const urlParams = new URLSearchParams(window.location.search);
      const urlId = urlParams.get("p");
      if (urlId && urlId !== "0") {
        anuncioId = urlId;
      }
    }

    // Carregar dados do anúncio se encontrou ID válido
    // IMPORTANTE: A validação de autor será feita no backend (bazar_get_product_data_impulsionar)
    // Se o usuário não for o autor, o backend retornará erro e o modal será fechado
    if (anuncioId && anuncioId !== "0") {
      // Garantir que o handler de checkout do Stripe está inicializado
      if (
        typeof BAZAR !== "undefined" &&
        typeof BAZAR.checkoutStripe === "function"
      ) {
        BAZAR.checkoutStripe();
      }

      // Aguardar um pouco para garantir que o DOM está totalmente carregado
      setTimeout(function () {
        ModalImpulsionar.loadAnuncioData(anuncioId, modalElement);
      }, 100);
    } else {
      setTimeout(function () {
        ModalImpulsionar.removeLoading(modalElement);
        modalElement.classList.remove("open");
        document.body.classList.remove("block-scroll");
      }, 100);
    }
  }

  BAZAR.modal = function () {
    // Verificar se modal de impulsionar deve abrir automaticamente
    const modalimpulsionar = DOMUtils.query("#modal-impulsionar");
    if (modalimpulsionar) {
      inicializarModalImpulsionarAuto(modalimpulsionar);
    }

    // Modal de contato (estado = #contato)
    // Regra: abrir/fechar via interface deve refletir no histórico (pushState),
    // para o botão "Voltar" navegar entre estados do modal.
    const isContatoHash = function (hash) {
      const normalized = (hash || "").toLowerCase();
      return normalized === "#contato" || normalized === "contato";
    };

    const setContatoModalState = function (shouldOpen, updateHistory) {
      const modal = DOMUtils.query("#modal-contato");
      const body = document.body;
      if (!modal) {
        return;
      }

      // 1) UI
      if (shouldOpen) {
        DOMUtils.addClass(modal, "open");
        if (body) {
          DOMUtils.addClass(body, "block-scroll");
        }
      } else {
        DOMUtils.removeClass(modal, "open");
        if (body) {
          DOMUtils.removeClass(body, "block-scroll");
        }
      }

      // 2) URL/Histórico (apenas quando acionado por clique/ação do usuário)
      if (!updateHistory) {
        return;
      }

      if (!window.history || typeof window.history.pushState !== "function") {
        // Fallback simples sem histórico fino
        window.location.hash = shouldOpen ? "#contato" : "";
        return;
      }

      const currentIsContato = isContatoHash(window.location.hash);
      const baseUrl = window.location.pathname + window.location.search;

      if (shouldOpen && !currentIsContato) {
        window.history.pushState(null, "", baseUrl + "#contato");
      } else if (!shouldOpen && currentIsContato) {
        // Não sobrescreve a entrada anterior: cria uma nova entrada para o Back reabrir.
        window.history.pushState(null, "", baseUrl);
      }
    };

    const syncContatoModalFromUrl = function () {
      setContatoModalState(isContatoHash(window.location.hash), false);
    };

    // Modal de contato
    const openContatoBtns = DOMUtils.queryAll(".open-contato");
    openContatoBtns.forEach(function (btn) {
      btn.addEventListener("click", function (event) {
        event.preventDefault();
        // Clique deve refletir o estado na URL (#contato) e no histórico.
        setContatoModalState(true, true);
      });
    });

    // Abrir/fechar automaticamente conforme a URL
    syncContatoModalFromUrl();
    // Ao clicar links ou usar "voltar" dentro da mesma página
    window.addEventListener("hashchange", syncContatoModalFromUrl);
    window.addEventListener("popstate", syncContatoModalFromUrl);

    // Modal genérico (incluindo localização)
    const btModalBtns = DOMUtils.queryAll(".bt-modal");

    btModalBtns.forEach(function (btn) {
      btn.addEventListener("click", function (event) {
        event.preventDefault();
        const modalName = DOMUtils.getData(this, "modal");
        const modal = DOMUtils.query("#modal-" + modalName);

        if (!modal) {
          return;
        }

        // Se for modal de impulsionar, mostrar loading só quando for carregar dados
        if (modalName === "impulsionar" || modalName === "inpulsionar") {
          const anuncioId = DOMUtils.getData(this, "anuncio-id");
          if (anuncioId) {
            const modalContent = modal.querySelector(".modal-content");
            if (modalContent) modalContent.classList.add("is-loading");
            ModalImpulsionar.loadAnuncioData(anuncioId, modal);
          }
          if (
            typeof BAZAR !== "undefined" &&
            typeof BAZAR.checkoutStripe === "function"
          ) {
            BAZAR.checkoutStripe();
          }
        }

        // Abrir modal (apenas para modais que usam classe 'open')
        // Modais com classe 'modal-alert-message' usam display: none/block
        if (!modal.classList.contains("modal-alert-message")) {
          DOMUtils.toggleClass(modal, "open");
          DOMUtils.toggleClass(document.body, "block-scroll");
        }
      });
    });

    // Fechar modal
    const closeModalBtns = DOMUtils.queryAll(".modal-side-close");
    closeModalBtns.forEach(function (btn) {
      btn.addEventListener("click", function (event) {
        event.preventDefault();
        const modalSide = this.closest(".modal-side");
        if (modalSide) {
          if (modalSide.id === "modal-contato") {
            setContatoModalState(false, true);
            return;
          }
          DOMUtils.toggleClass(modalSide, "open");
          DOMUtils.toggleClass(document.body, "block-scroll");
        }
      });
    });

    // Fechar modal impulsionar
    const modalCloseBtns = DOMUtils.queryAll(".modal-close", ".modal-overlay");
    modalCloseBtns.forEach(function (btn) {
      btn.addEventListener("click", function (event) {
        event.preventDefault();
        var modal = this.closest(".modal");
        var body = document.body;
        if (modal) {
          var modalContent = modal.querySelector(".modal-content");
          if (modalContent) modalContent.classList.remove("is-loading");
          DOMUtils.removeClass(modal, "open");
          DOMUtils.removeClass(body, "block-scroll");

          if (modal.id === "modal-contato") {
            setContatoModalState(false, true);
          }
        }
      });
    });
  };

  /**
   * Lógica específica do modal de impulsionar
   */
  const ModalImpulsionar = {
    /**
     * Carrega dados do anúncio via AJAX
     * @param {string} anuncioId - ID do anúncio
     * @param {HTMLElement} modalElement - Elemento do modal
     */
    loadAnuncioData: function (anuncioId, modalElement) {
      if (!anuncioId || !modalElement) {
        return;
      }

      // Atualizar data-anuncio-id e data-login-redirect nos botões
      const btnCheckout = modalElement.querySelector("#btn-checkout-stripe");
      const btnPromo = modalElement.querySelector("#btn-checkout-promo-instagram");
      const btnNewsletter = modalElement.querySelector(
        "#btn-assinar-newsletter",
      );

      // Construir URL de redirect (URL atual do anúncio com ?impulsionar=1)
      const currentUrl = window.location.href.split("?")[0]; // Remover query strings existentes
      const redirectUrl =
        currentUrl +
        (currentUrl.indexOf("?") === -1 ? "?" : "&") +
        "impulsionar=1";

      if (btnCheckout) {
        DOMUtils.setAttr(btnCheckout, "data-anuncio-id", anuncioId);
        // Atualizar redirect URL se não estiver logado
        if (btnCheckout.getAttribute("data-requires-login") === "1") {
          DOMUtils.setAttr(btnCheckout, "data-login-redirect", redirectUrl);
        }
      }
      if (btnPromo) {
        DOMUtils.setAttr(btnPromo, "data-anuncio-id", anuncioId);
        // Atualizar redirect URL se não estiver logado
        if (btnPromo.getAttribute("data-requires-login") === "1") {
          DOMUtils.setAttr(btnPromo, "data-login-redirect", redirectUrl);
        }
      }
      if (btnNewsletter) {
        DOMUtils.setAttr(btnNewsletter, "data-anuncio-id", anuncioId);
        // Atualizar redirect URL se não estiver logado
        if (btnNewsletter.getAttribute("data-requires-login") === "1") {
          DOMUtils.setAttr(btnNewsletter, "data-login-redirect", redirectUrl);
        }
      }

      if (typeof ajax_object === "undefined" || !ajax_object.ajaxurl) {
        console.error("ajax_object não está disponível");
        ModalImpulsionar.removeLoading(modalElement);
        return;
      }

      const modalContent = modalElement.querySelector(".modal-content");
      if (modalContent) modalContent.classList.add("is-loading");

      const formData = new FormData();
      formData.append("action", "bazar_get_product_data_impulsionar");
      formData.append("post_id", anuncioId);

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
          // Debug: log da resposta completa
          // console.log('Resposta AJAX do modal de impulsionar:', response);

          if (response && response.success && response.data) {
            // Debug: log dos dados recebidos
            // console.log('Dados do anúncio recebidos:', response.data);
            ModalImpulsionar.renderAnuncioData(response.data, modalElement);
          } else {
            // Verificar se é erro de autorização (usuário não é autor)
            let errorMessage =
              response && response.data && response.data.message
                ? response.data.message
                : "Erro ao carregar dados do anúncio.";

            // Debug: log do erro
            console.error("Erro na resposta AJAX:", {
              response: response,
              errorMessage: errorMessage,
            });

            if (
              errorMessage.indexOf("autor") !== -1 ||
              errorMessage.indexOf("logado") !== -1
            ) {
              ModalImpulsionar.removeLoading(modalElement);
              modalElement.classList.remove("open");
              document.body.classList.remove("block-scroll");
              console.warn("Modal de impulsionamento fechado:", errorMessage);
              return;
            }
            console.error("Resposta AJAX inválida:", response);
            ModalImpulsionar.showError(modalElement, errorMessage);
          }
        })
        .catch(function (error) {
          console.error("Erro ao carregar dados do anúncio:", error);
          ModalImpulsionar.removeLoading(modalElement);
          modalElement.classList.remove("open");
          document.body.classList.remove("block-scroll");
        })
        .finally(function () {
          ModalImpulsionar.removeLoading(modalElement);
        });
    },

    removeLoading: function (modalElement) {
      const modalContent =
        modalElement && modalElement.querySelector(".modal-content");
      if (modalContent) modalContent.classList.remove("is-loading");
    },

    /**
     * Renderiza os dados do anúncio no modal
     * @param {Object} data - Dados do anúncio
     * @param {HTMLElement} modalElement - Elemento do modal
     */
    renderAnuncioData: function (data, modalElement) {
      ModalImpulsionar.removeLoading(modalElement);

      // Verificar se há dados válidos do anúncio
      // IMPORTANTE: Mesmo sem thumb ou title, ainda podemos mostrar o modal
      // O importante é que a resposta foi bem-sucedida
      const hasValidData = data && typeof data === "object";

      // Debug: log da validação
      //console.log('hasValidData:', hasValidData, 'data:', data);

      const buttonsContainer = modalElement.querySelector(
        ".impulsionar-buttons",
      );
      const errorContainer = modalElement.querySelector(".impulsionar-error");

      // Se não houver dados válidos, mostrar erro e esconder botões
      if (!hasValidData) {
        // console.warn('Dados inválidos recebidos, mostrando erro');
        if (buttonsContainer) buttonsContainer.style.display = "none";
        if (errorContainer) {
          const errorText = errorContainer.querySelector("p");
          if (errorText) {
            errorText.textContent =
              "Erro: Anúncio não encontrado ou dados inválidos.";
          }
          errorContainer.style.display = "block";
        }
        return;
      }

      // Esconder mensagem de erro se houver
      if (errorContainer) {
        errorContainer.style.display = "none";
      }

      // Renderizar informações do anúncio
      let html = "";

      if (data.thumb) {
        html +=
          '<div class="anuncio-thumb"><img src="' +
          this.escapeHtml(data.thumb) +
          '" alt="' +
          this.escapeHtml(data.title || "") +
          '"></div>';
      }

      html += '<div class="anuncio-details">';
      if (data.title) {
        html +=
          '<h3 class="anuncio-title">' + this.escapeHtml(data.title) + "</h3>";
      }
      if (data.preco) {
        html +=
          '<p class="anuncio-price">' + this.escapeHtml(data.preco) + "</p>";
      }
      html += "</div>";

      let infoBox = modalElement.querySelector(".impulsionar-anuncio-info");
      if (infoBox) {
        infoBox.innerHTML = html;
        infoBox.style.display = "flex";
      } else {
        // Se não existe, criar
        const impulsionarImage =
          modalElement.querySelector(".impulsionar-image");
        if (impulsionarImage) {
          const newInfoBox = document.createElement("div");
          newInfoBox.className = "impulsionar-anuncio-info";
          newInfoBox.innerHTML = html;
          impulsionarImage.insertAdjacentElement("afterend", newInfoBox);
        }
      }

      // Atualizar visibilidade dos botões baseado no status do anúncio
      if (data.is_destaque) {
        // Anúncio já está em destaque - esconder botões e mostrar erro
        if (buttonsContainer) buttonsContainer.style.display = "none";
        if (errorContainer) {
          errorContainer.querySelector("p").textContent =
            "Este anúncio já está em destaque.";
          errorContainer.style.display = "block";
        }
      } else {
        // Anúncio válido e não está em destaque - mostrar botões e esconder erro
        if (buttonsContainer) buttonsContainer.style.display = "flex";
        if (errorContainer) errorContainer.style.display = "none";

        // Se usuário já usou o desconto, ocultar mensagem e botão de newsletter
        if (data.have_desconto_newsletter) {
          // Ocultar botão de newsletter
          const btnNewsletter = modalElement.querySelector(
            "#btn-assinar-newsletter",
          );
          if (btnNewsletter) {
            btnNewsletter.style.display = "none";
          }
        }

        // Garantir que o handler de checkout do Stripe está inicializado após renderizar dados
        // Isso garante que os botões funcionem mesmo quando o modal é aberto dinamicamente
        if (
          typeof BAZAR !== "undefined" &&
          typeof BAZAR.checkoutStripe === "function"
        ) {
          BAZAR.checkoutStripe();
        }
      }
    },

    /**
     * Exibe mensagem de erro
     * @param {HTMLElement} modalElement - Elemento do modal
     * @param {string} customMessage - Mensagem de erro customizada (opcional)
     */
    showError: function (modalElement, customMessage) {
      ModalImpulsionar.removeLoading(modalElement);
      const buttonsContainer = modalElement.querySelector(
        ".impulsionar-buttons",
      );
      if (buttonsContainer) {
        buttonsContainer.style.display = "none";
      }

      // Mostrar mensagem de erro no container de erro
      const errorContainer = modalElement.querySelector(".impulsionar-error");
      if (errorContainer) {
        const message = customMessage || "Erro ao carregar dados do anúncio";
        const errorParagraph = errorContainer.querySelector("p");
        if (errorParagraph) {
          errorParagraph.textContent = message;
        }
        errorContainer.style.display = "block";
      }

      // Também mostrar erro na infoBox se existir
      const infoBox = modalElement.querySelector(".impulsionar-anuncio-info");
      if (infoBox) {
        const message = customMessage || "Erro ao carregar dados do anúncio";
        infoBox.innerHTML =
          '<div style="line-height: 1.4;" class="bold">' +
          this.escapeHtml(message) +
          "</div>";
        infoBox.style.display = "block";
      }
    },

    /**
     * Escapa HTML para prevenir XSS
     * @param {string} text - Texto a ser escapado
     * @returns {string} Texto escapado
     */
    escapeHtml: function (text) {
      const div = document.createElement("div");
      div.textContent = text;
      return div.innerHTML;
    },
  };

  window.BAZAR = BAZAR;
})(jQuery);
