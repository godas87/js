(function ($) {
  var BAZAR = window.BAZAR || {};
  BAZAR.blog = function () {
    BAZAR.googlereCaptcha();
    BAZAR.slideRelated();
    BAZAR.slideRelatedBlog();
    BAZAR.slideDestaques();

    if (typeof toogleUl !== "undefined") {
      const faq = new toogleUl("faq-toogle");
    }
  };
  window.BAZAR = BAZAR;
})(jQuery);
