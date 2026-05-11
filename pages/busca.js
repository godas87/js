(function (jQuery) {
  var BAZAR = window.BAZAR || {};
  BAZAR.busca = function () {
    // Função para construir a URL no formato padronizado: ?foo=bar,qux (valores separados por vírgula)
    function buildUrl(params, preserveExistingParams = false) {
      // Usar URL atual como base (manter pathname da taxonomia/categoria)
      const currentUrl = new URL(window.location.href);
      const formAction = jQuery("#form_busca").attr("action");

      // Remover paginação do pathname (page/X/)
      let baseUrl = currentUrl.pathname.replace(/\/page\/\d+\/?$/, "");
      // Garantir que termina com / se não for raiz
      if (baseUrl !== "/" && !baseUrl.endsWith("/")) {
        baseUrl += "/";
      }

      // Se formAction é uma URL completa e diferente, usar como fallback
      if (formAction) {
        try {
          const actionUrl = new URL(formAction, window.location.origin);
          // Se estamos em uma página de taxonomia/categoria, manter a URL atual
          // Caso contrário, usar o action
          if (
            currentUrl.pathname === "/" ||
            currentUrl.pathname.match(/^\/bicicletas\/?$/)
          ) {
            baseUrl = actionUrl.pathname;
          }
        } catch (e) {
          // Se action é relativo, usar como está (mas só se não estamos em taxonomia)
          if (
            currentUrl.pathname === "/" ||
            currentUrl.pathname.match(/^\/bicicletas\/?$/)
          ) {
            baseUrl = formAction.replace(/\?.*$/, ""); // Remove query string do action
          }
        }
      }

      // Agrupar valores por chave
      const groupedParams = {};

      // Primeiro, identificar TODOS os campos do formulário (incluindo checkboxes desmarcados)
      // Isso é necessário para saber quais campos devem ser REMOVIDOS se não estiverem no FormData
      const allFormFields = new Set();
      const form = jQuery("#form_busca");
      if (form.length > 0) {
        // Buscar todos os checkboxes, selects e inputs do formulário
        form
          .find('input[type="checkbox"], select, input[type="hidden"]')
          .each(function () {
            let fieldName = jQuery(this).attr("name");
            if (!fieldName) return;

            // Remover [] do final se existir
            const baseKey = fieldName.endsWith("[]")
              ? fieldName.slice(0, -2)
              : fieldName;

            // Ignorar campos de controle
            if (baseKey !== "category_fields" && baseKey !== "title") {
              allFormFields.add(baseKey);
            }
          });
      }

      // Se preserveExistingParams, preservar apenas parâmetros que NÃO são do formulário
      // (como 'order') ANTES de processar o formulário
      if (preserveExistingParams) {
        for (let [key, value] of currentUrl.searchParams.entries()) {
          // Ignorar paginação e campos de controle
          if (key === "paged" || key === "page") {
            continue;
          }

          const baseKey = key.endsWith("[]") ? key.slice(0, -2) : key;

          // Se é um campo do formulário, NÃO preservar aqui
          // (será processado abaixo e pode ser REMOVIDO se não estiver no FormData)
          if (allFormFields.has(baseKey)) {
            continue;
          }

          // Preservar apenas parâmetros que não são do formulário (como 'order')
          if (!groupedParams[baseKey]) {
            groupedParams[baseKey] = [];
          }
          // Decodificar e dividir por vírgula se necessário
          const decodedValue = decodeURIComponent(value);
          const values = decodedValue.includes(",")
            ? decodedValue.split(",")
            : [decodedValue];
          values.forEach((v) => {
            const trimmed = v.trim();
            if (trimmed && !groupedParams[baseKey].includes(trimmed)) {
              groupedParams[baseKey].push(trimmed);
            }
          });
        }
      }

      // Processar todos os parâmetros do formulário
      // IMPORTANTE: Se um checkbox foi desmarcado, ele NÃO estará no FormData
      // e não será adicionado ao groupedParams (será removido da URL)

      // Primeiro, coletar todos os valores de cada campo do formulário
      const formFieldValues = {};
      for (let [key, value] of params.entries()) {
        // Ignorar campos vazios ou de controle interno
        if (!value || key === "category_fields" || key === "title") {
          continue;
        }

        // Remover [] do final se existir
        const baseKey = key.endsWith("[]") ? key.slice(0, -2) : key;

        // Inicializar array se não existir
        if (!formFieldValues[baseKey]) {
          formFieldValues[baseKey] = [];
        }

        // Adicionar valor ao array (evitar duplicatas)
        const trimmedValue = value.trim();
        if (trimmedValue && !formFieldValues[baseKey].includes(trimmedValue)) {
          formFieldValues[baseKey].push(trimmedValue);
        }
      }

      // Agora, SOBRESCREVER completamente os campos do formulário no groupedParams
      // IMPORTANTE: Se um campo do formulário não tem valores (todos checkboxes desmarcados),
      // ele deve ser REMOVIDO do groupedParams
      for (let fieldName of allFormFields) {
        if (
          formFieldValues[fieldName] &&
          formFieldValues[fieldName].length > 0
        ) {
          // Campo tem valores: SOBRESCREVER completamente (não mesclar)
          // EXCEÇÃO: 'category' permite apenas UM valor (não múltiplos)
          if (fieldName === "category") {
            // Pegar apenas o primeiro valor
            groupedParams[fieldName] = [formFieldValues[fieldName][0]];
          } else {
            // Outros campos permitem múltiplos valores
            groupedParams[fieldName] = formFieldValues[fieldName];
          }
        } else {
          // Campo não tem valores (foi desmarcado): REMOVER do groupedParams
          if (groupedParams[fieldName]) {
            delete groupedParams[fieldName];
          }
        }
      }

      // Se preserveExistingParams, adicionar valores que podem estar na URL mas não no form
      // (ex: valor_faixa que foi selecionado mas não está visível no form, ou 'order')
      if (preserveExistingParams) {
        for (let [key, value] of currentUrl.searchParams.entries()) {
          // Ignorar paginação e campos de controle
          if (key === "paged" || key === "page") {
            continue;
          }

          const baseKey = key.endsWith("[]") ? key.slice(0, -2) : key;

          // Se já foi processado pelo formulário (tem valores), pular
          if (groupedParams[baseKey] && groupedParams[baseKey].length > 0) {
            continue;
          }

          // Se é um campo do formulário mas não tem valores (foi desmarcado), NÃO preservar
          if (allFormFields.has(baseKey)) {
            continue; // Campo do formulário desmarcado = remover da URL
          }

          // Preservar outros parâmetros (order, valor_faixa se não estiver no form, etc)
          if (!groupedParams[baseKey]) {
            groupedParams[baseKey] = [];
          }
          const decodedValue = decodeURIComponent(value);
          const values = decodedValue.includes(",")
            ? decodedValue.split(",")
            : [decodedValue];

          // EXCEÇÃO: 'category' permite apenas UM valor (não múltiplos)
          if (baseKey === "category") {
            // Pegar apenas o primeiro valor
            const trimmed = values[0] ? values[0].trim() : "";
            if (trimmed && !groupedParams[baseKey].includes(trimmed)) {
              groupedParams[baseKey] = [trimmed]; // Substituir array completo
            }
          } else {
            // Outros campos permitem múltiplos valores
            values.forEach((v) => {
              const trimmed = v.trim();
              if (trimmed && !groupedParams[baseKey].includes(trimmed)) {
                groupedParams[baseKey].push(trimmed);
              }
            });
          }
        }
      }

      // Construir query string no formato padronizado: key=val1,val2
      const queryParts = [];
      for (let [key, values] of Object.entries(groupedParams)) {
        if (values.length > 0) {
          // Ordenar valores para consistência
          values.sort();
          // Codificar cada valor individualmente, depois juntar com vírgula (não codificada)
          // Isso permite que a vírgula apareça como separador na URL
          const encodedValues = values.map((val) => encodeURIComponent(val));
          // Formato: category=bicicleta,peca ou marca-modelo_filter=south,shimano
          queryParts.push(key + "=" + encodedValues.join(","));
        }
      }

      // Construir URL final
      const queryString = queryParts.join("&");
      return baseUrl + (queryString ? "?" + queryString : "");
    }

    // Função para atualizar a URL com os parâmetros do formulário
    function updateURL() {
      const form = jQuery("#form_busca");
      const formData = new FormData(form[0]);
      // Preservar parâmetros existentes da URL (como valor_faixa, order, etc)
      // e remover paginação automaticamente
      // Redireciona para a nova URL (sempre página 1 quando filtro muda)
      window.location.href = buildUrl(formData, true);
    }

    /*
     * TAG LIST - Filtros removíveis
     * Handler para tags removíveis, <span> com class="removable"
     */
    function initFilterTags() {
      // Usar event delegation para funcionar mesmo se elementos forem adicionados dinamicamente
      // Clique na tag removível (tanto na tag quanto no ícone de remover)
      jQuery(document).on("click", ".removable", function (e) {
        e.preventDefault();
        e.stopPropagation();

        const $tag = jQuery(this);
        const tax = $tag.data("tax");
        const value = $tag.data("value");

        if (!tax || !value) {
          console.warn("Tag removível sem data-tax ou data-value:", $tag);
          return;
        }

        // Determinar a chave do parâmetro baseado na taxonomia
        // category e valor_faixa não têm sufixo _filter
        // componente agora usa componente_filter
        let paramKey;
        if (tax === "category" || tax === "valor_faixa") {
          paramKey = tax;
        } else {
          paramKey = tax + "_filter";
        }

        // Criar FormData com todos os parâmetros da URL atual, exceto o valor removido
        const currentUrl = new URL(window.location.href);
        const formData = new FormData();

        // Copiar todos os parâmetros da URL para o FormData, exceto o valor removido
        for (let [key, urlValue] of currentUrl.searchParams.entries()) {
          // Ignorar paginação e campos de controle
          if (key === "paged" || key === "page" || key === "order") {
            continue;
          }

          // Determinar o nome do campo no formulário
          let formKey;
          if (key === "category" || key === "valor_faixa") {
            formKey = key + "[]";
          } else if (key.endsWith("_filter")) {
            formKey = key + "[]";
          } else {
            continue; // Não é um parâmetro de filtro
          }

          // Se for o parâmetro que queremos modificar, remover o valor específico
          if (key === paramKey) {
            const decodedValue = decodeURIComponent(urlValue);
            const values = decodedValue
              .split(",")
              .map((v) => v.trim())
              .filter((v) => v !== value && v !== "");

            // Adicionar apenas se ainda houver valores
            if (values.length > 0) {
              // Adicionar cada valor separadamente (FormData aceita múltiplos valores)
              values.forEach((v) => {
                formData.append(formKey, v);
              });
            }
            // Se não houver mais valores, não adiciona nada (parâmetro será removido)
          } else {
            // Para outros parâmetros, manter como está
            const decodedValue = decodeURIComponent(urlValue);
            const values = decodedValue
              .split(",")
              .map((v) => v.trim())
              .filter((v) => v !== "");
            values.forEach((v) => {
              formData.append(formKey, v);
            });
          }
        }

        // Preservar parâmetro 'order' se existir
        const orderParam = currentUrl.searchParams.get("order");
        if (orderParam) {
          formData.append("order", orderParam);
        }

        // Reutilizar buildUrl para construir a URL corretamente
        window.location.href = buildUrl(formData, false);
      });
    }
    // Inicializar quando DOM estiver pronto
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initFilterTags);
    } else {
      initFilterTags();
    }

    /*
     * CHECKBOXES - Filtros clicáveis
     * Handler para checkboxes, <input type="checkbox"> com class="removable"
     */
    jQuery('#form_busca input[type="checkbox"]').on("change", function () {
      updateURL();
    });

    /*
     * CATEGORIAS - Botões com checkboxes ocultos
     * Só button.category-item: em /bicicletas/ os itens são <a href="..."> e devem navegar nativamente.
     * Permite apenas UMA categoria selecionada por vez
     * Se está em página própria de categoria, redireciona para nova categoria
     */
    jQuery(document).on(
      "click",
      "#box-categories button.category-item",
      function (e) {
        e.preventDefault();
        e.stopPropagation();

        const $item = jQuery(this);
        const $checkbox = $item.find(
          'input[type="checkbox"][name="category[]"]',
        );

        if ($checkbox.length === 0) {
          return; // Não é um botão de categoria válido
        }

        const wasChecked = $checkbox.prop("checked");
        const isCategoryPage =
          $item.data("is-category-page") === 1 ||
          $item.data("is-category-page") === "1";
        const categoryLink = $item.data("category-link");

        // Se está em página própria de categoria e clicou em uma categoria diferente
        if (isCategoryPage && !wasChecked && categoryLink) {
          // Redirecionar para página da nova categoria (sem preservar outros filtros)
          window.location.href = categoryLink;
          return;
        }

        // Se está marcando uma categoria (não estava checked antes)
        if (!wasChecked) {
          // Desmarcar TODAS as outras categorias
          jQuery("#box-categories button.category-item").each(function () {
            const $otherItem = jQuery(this);
            const $otherCheckbox = $otherItem.find(
              'input[type="checkbox"][name="category[]"]',
            );

            // Se não é o mesmo checkbox que foi clicado
            if ($otherCheckbox[0] !== $checkbox[0]) {
              $otherCheckbox.prop("checked", false);
              $otherItem.removeClass("active");
              $otherCheckbox.trigger("change");
            }
          });
        }

        // Alternar checkbox da categoria clicada
        $checkbox.prop("checked", !wasChecked);

        // Atualizar classe active do botão
        if ($checkbox.prop("checked")) {
          $item.addClass("active");
        } else {
          $item.removeClass("active");
        }

        // Disparar evento change no checkbox para garantir que outros handlers sejam notificados
        $checkbox.trigger("change");

        // Atualizar URL
        updateURL();
      },
    );

    /*
     * BUSCA ARCHIVE - Layout Responsivo
     * Handler para botão "Filtrar"
     */
    jQuery("#bt-filtrar").on("click", function (event) {
      event.preventDefault();
      jQuery("#sidebar-search").toggleClass("open");
      jQuery("body").toggleClass("busca-open");
    });

    jQuery(".bt-close-filter").on("click", function (event) {
      event.preventDefault();
      jQuery(".modal-nav").removeClass("open");
      jQuery("body").toggleClass("busca-open");
    });

    // Handler específico para fechar modal de ordenação (mobile)
    jQuery(document).on("click", "#bt-close-order-by", function (event) {
      event.preventDefault();
      jQuery("#filter-ordeby").removeClass("open");
      jQuery("body").removeClass("busca-open");
    });

    jQuery(".bg-overlay").on("click", function (event) {
      event.preventDefault();
      // Fechar todos os modais (incluindo ordenação)
      jQuery(".modal-nav").removeClass("open");
      jQuery("#filter-ordeby").removeClass("open");
      jQuery("body").removeClass("busca-open");
    });

    jQuery(".clear-search").click(function (event) {
      event.preventDefault();
      const urlObj = new URL(window.location.href);
      urlObj.search = "";
      window.location = urlObj.toString();
      return true;
    });

    /*
     * Modal de busca por STRINGS
     */
    jQuery(".open-search").on("click", function (event) {
      event.preventDefault();
      jQuery("#form-search").toggleClass("open");
      jQuery("body").toggleClass("busca-open");
    });

    jQuery(".close-search").on("click", function (event) {
      event.preventDefault();
      jQuery("#form-search").toggleClass("open");
      jQuery("body").toggleClass("busca-open");
    });

    /*
     * Ordenação
     */
    // Handler para abrir modal de ordenação (mobile)
    // Usar event delegation para garantir que funcione mesmo se elemento for renderizado depois
    jQuery(document).on("click", "#bt-orderBy", function (event) {
      event.preventDefault();
      jQuery("#filter-ordeby").toggleClass("open");
      jQuery("body").toggleClass("busca-open");
    });

    function handleOrderBy(event) {
      event.preventDefault();
      const orderValue = this.getAttribute("data-value");
      const form = jQuery("#form_busca");
      if (form.length === 0) {
        // Se não há formulário, construir URL diretamente da URL atual
        const currentUrl = new URL(window.location.href);
        if (orderValue) {
          currentUrl.searchParams.set("order", orderValue);
        } else {
          currentUrl.searchParams.delete("order");
        }
        // Remover paginação
        currentUrl.searchParams.delete("paged");
        currentUrl.searchParams.delete("page");
        window.location.href = currentUrl.toString();
        return;
      }
      const formData = new FormData(form[0]);
      // Preservar parâmetros existentes e remover paginação
      if (orderValue) {
        formData.set("order", orderValue);
      } else {
        formData.delete("order");
      }
      // Usar buildUrl para preservar outros parâmetros e remover paginação
      window.location.href = buildUrl(formData, true);

      // Fechar modal mobile após seleção
      jQuery("#filter-ordeby").removeClass("open");
      jQuery("body").removeClass("busca-open");
    }
    // Adiciona o evento de clique para os itens de ordenação (mobile)
    // Usar event delegation para garantir que funcione mesmo se elemento for renderizado depois
    jQuery(document).on("click", "#filter-ordeby ul li", handleOrderBy);

    // Adiciona evento de mudança para o select de ordenação (desktop)
    // Usar event delegation para garantir que funcione mesmo se elemento for renderizado depois
    // O select está FORA do formulário, então precisamos construir a URL diretamente
    jQuery(document).on("change", "#order-select", function () {
      const orderValue = jQuery(this).val();
      const currentUrl = new URL(window.location.href);

      // Atualizar parâmetro de ordenação
      if (orderValue) {
        currentUrl.searchParams.set("order", orderValue);
      } else {
        currentUrl.searchParams.delete("order");
      }

      // Remover paginação (sempre voltar para página 1 ao mudar ordenação)
      currentUrl.searchParams.delete("paged");
      currentUrl.searchParams.delete("page");

      // Redirecionar para nova URL
      window.location.href = currentUrl.toString();
    });

    /*
     * Marcas e Modelos
     * Handler para botão "Ver mais" / "Ver menos" dos filtros
     */
    jQuery(document).on("click", ".btn-show-more-filters", function (e) {
      e.preventDefault();
      const $btn = jQuery(this);
      const $group = $btn.closest(".checkbox-group");
      const $more = $group.find(".checkbox-group-more");
      const $textShow = $btn.find(".btn-text-show");
      const $textHide = $btn.find(".btn-text-hide");

      if ($more.is(":visible")) {
        // Esconder
        $more.slideUp(300);
        $textShow.show();
        $textHide.hide();
      } else {
        // Mostrar
        $more.slideDown(300);
        $textShow.hide();
        $textHide.show();
      }
    });

    // ============================================
    // HANDLERS ESPECÍFICOS PARA SELECTS DE LOCALIZAÇÃO
    // Tratados separadamente para evitar conflito com bazarListSubItem.js
    // ============================================

    // Handler para select de estado - carrega cidades via AJAX
    jQuery("#estado_localizacao").on("change", function (event) {
      event.preventDefault();

      const estadoId = jQuery(this).val();
      const $cidadeSelect = jQuery("#cidade_localizacao");

      // Carregar cidades via AJAX
      const formData = new FormData();
      formData.append("action", "bazar_list_subitem");
      formData.append("cat_id", estadoId);
      formData.append("tax", "cidade");
      formData.append("all", "false");

      jQuery.ajax({
        type: "POST",
        url: ajax_object.ajaxurl,
        data: formData,
        contentType: false,
        processData: false,
        cache: true,
        success: function (data) {
          // limpar o select
          $cidadeSelect.html("");
          $cidadeSelect.html(data);
          // Espera um pouco para garantir que as opções foram renderizadas
          setTimeout(function () {
            $cidadeSelect.selectedIndex = 0;
            // selecionar a cidade atual caso exista
            const dataCurrent = $cidadeSelect.attr("data-current");
            if (
              dataCurrent &&
              dataCurrent !== "" &&
              (dataCurrent !== 0 || dataCurrent !== "0")
            ) {
              $cidadeSelect.selectedIndex = dataCurrent;
            }
            updateLocationButtonUrl();
          }, 50);
        },
        error: function (jqXHR, textStatus, errorThrown) {
          console.error("Erro ao carregar cidades:", textStatus, errorThrown);
          $cidadeSelect.val(0);
        },
      });
    });

    jQuery("#cidade_localizacao").on("change", function (event) {
      event.preventDefault();
      updateLocationButtonUrl();
    });

    // Função para atualizar href do botão "Selecionar localidade"
    function updateLocationButtonUrl() {
      const $btn = jQuery("#btn-location-redirect");
      if (!$btn.length) return;

      const estadoSelect = jQuery("#estado_localizacao");
      const cidadeSelect = jQuery("#cidade_localizacao");

      const cidadeId = cidadeSelect.val() ? parseInt(cidadeSelect.val()) : 0;
      const estadoId = estadoSelect.val() ? parseInt(estadoSelect.val()) : 0;

      // Priorizar cidade sobre estado
      let termId = 0;
      if (cidadeId > 0) {
        termId = cidadeId;
      } else if (estadoId > 0) {
        termId = estadoId;
      }

      if (termId > 0) {
        // Buscar URL do termo via AJAX
        const ajaxUrl =
          (typeof ajax_object !== "undefined" && ajax_object.ajaxurl) ||
          "/wp-admin/admin-ajax.php";
        jQuery.ajax({
          url: ajaxUrl,
          type: "POST",
          data: {
            action: "bazar_get_term_link",
            term_id: termId,
            taxonomy: "cidade",
          },
          success: function (response) {
            if (
              response &&
              response.success &&
              response.data &&
              response.data.url
            ) {
              $btn.attr("href", response.data.url);
              $btn.removeClass("desactivated");
            }
          },
        });
      } else {
        // Sem seleção, desativar botão
        $btn.attr("href", "#");
        $btn.addClass("desactivated");
      }
    }

    // Handler para botão "Selecionar localidade" - redirecionar para página da taxonomia
    jQuery(document).on("click", "#btn-location-redirect", function (e) {
      e.preventDefault();

      // Inicializar botão na carga da página e carregar cidades
      updateLocationButtonUrl();

      const $btn = jQuery(this);

      // Se botão está desativado, não fazer nada
      if ($btn.hasClass("desactivated")) {
        return false;
      }

      if ($btn.attr("href") && $btn.attr("href") === "") {
        updateLocationButtonUrl();
      }

      window.location.href = $btn.attr("href");
    });
  };
  window.BAZAR = BAZAR;
})(jQuery);
