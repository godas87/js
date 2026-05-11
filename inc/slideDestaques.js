(function ($) {
  var BAZAR = window.BAZAR || {};
  BAZAR.slideDestaques = function () {
    var relatedBicicletasSlider = document.getElementById("destaques-slider");
    if (relatedBicicletasSlider) {
      var relatedSlider = new Splide("#destaques-slider", {
        type: "slide",
        pagination: false,
        arrows: true,
        padding: { left: 0, right: "4rem" },
        perPage: 4,
        perMove: 1,
        gap: 15,
        breakpoints: {
          920: {
            perPage: 3,
          },
          640: {
            perPage: 2,
          },
          460: {
            perPage: 1,
            padding: { left: 0, right: "2rem" },
          },
        },
      });
      relatedSlider.mount();
    }
  };
  window.BAZAR = BAZAR;
})(jQuery);
