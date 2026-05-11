(function ($) {
  var BAZAR = window.BAZAR || {};
  BAZAR.slideHomeTaxonomy = function () {
    // Aguardar Splide estar disponível
    if (typeof Splide === "undefined") {
      console.warn("Splide não está disponível para taxonomy sliders");
      setTimeout(BAZAR.slideHomeTaxonomy, 200);
      return;
    }

    // Inicializar todos os sliders de taxonomias na home
    var taxonomySliders = document.querySelectorAll(".taxonomy-slider");

    if (taxonomySliders.length > 0) {
      taxonomySliders.forEach(function (sliderElement) {
        var sliderId = sliderElement.id;
        if (!sliderId) {
          return;
        }

        var countSlides =
          sliderElement.querySelectorAll(".splide__slide").length;

        if (countSlides > 0) {
          try {
            var slider = new Splide("#" + sliderId, {
              type: countSlides > 4 ? "loop" : "slide",
              gap: 15,
              pagination: false,
              arrows: true,
              perMove: 1,
              // Área “vazia” à direita: o próximo slide aparece ~20% — indica que há mais itens
              padding: { left: 0, right: "4rem" },
              perPage: 4,
              breakpoints: {
                920: {
                  perPage: 3,
                },
                640: {
                  perPage: 2,
                },
                460: {
                  perPage: 1, // Mobile: 1 produto visível
                  padding: { left: 0, right: "2rem" },
                },
              },
            });

            slider.mount();
          } catch (e) {
            console.error(
              "Erro ao inicializar slider de taxonomia:",
              sliderId,
              e,
            );
          }
        }
      });
    }
  };
  window.BAZAR = BAZAR;
})(jQuery);
