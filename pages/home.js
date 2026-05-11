(function ($) {
  var BAZAR = window.BAZAR || {};
  BAZAR.home = function () {
    BAZAR.slideHomeTaxonomy();
    BAZAR.slideRelated();
    BAZAR.slideRelatedBlog();
  };
  window.BAZAR = BAZAR;
})(jQuery);
