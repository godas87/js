(function ($) {
  var BAZAR = window.BAZAR || {};
  BAZAR.slideImages = function () {
    // Zoom das imagens
    const swipebox = jQuery(".swipebox");
    if (swipebox && swipebox.length > 0) {
      swipebox.swipebox();
    }

    // slider de imagens
    var newSliderElement = document.getElementById("new-slider");
    if (newSliderElement) {
      const countImages = document.querySelectorAll(
        "#new-slider .splide__slide",
      ).length;

      const cusomtPerPage = countImages > 3 ? 4 : countImages;

      var newSlider = new Splide("#new-slider", {
        type: countImages > 3 ? "loop" : "slide",
        gap: 1,
        pagination: true,
        arrows: true,
        cover: true,
        perPage: cusomtPerPage,
        breakpoints: {
          1500: {
            perPage: 3,
          },
          640: {
            perPage: 2,
          },
          460: {
            perPage: 1,
          },
        },
      });
      newSlider.mount();

      // Atualizar slider quando a janela é redimensionada
      let resizeTimer;
      window.addEventListener("resize", function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
          if (newSlider) {
            newSlider.refresh();
          }
        }, 250);
      });
    }
  };
  window.BAZAR = BAZAR;
})(jQuery);
