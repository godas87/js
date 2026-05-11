(function ($) {
  var BAZAR = window.BAZAR || {};
  BAZAR.slideRelatedBlog = function () {
    var relatedBlogSlider = document.getElementById("related-blog");
    if (relatedBlogSlider) {
      var relatedBlog = new Splide("#related-blog", {
        type: "slide",
        pagination: false,
        arrows: true,
        perMove: 1,
        gap: 15,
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
          },
        },
      });
      relatedBlog.mount();
    }
  };
  window.BAZAR = BAZAR;
})(jQuery);
