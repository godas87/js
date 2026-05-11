(function ($) {
  var BAZAR = window.BAZAR || {};
  BAZAR.slideRelated = function () {
    var relatedBicicletasSlider = document.getElementById("related-slider");
    if (relatedBicicletasSlider) {
      var relatedSlider = new Splide("#related-slider", {
        type: "slide",
        pagination: false,
        arrows: true,
        perMove: 1,
        gap: 15,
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
