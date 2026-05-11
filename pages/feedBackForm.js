(function (jQuery) {
  var BAZAR = window.BAZAR || {};
  BAZAR.feedBackForm = function () {
    jQuery(document).ready(function ($) {
      // Sistema de estrelas interativo
      $(".star-label").on("click", function () {
        var rating = $(this).data("rating");
        $("#nota-" + rating).prop("checked", true);

        // Atualizar visual das estrelas
        $(".star-label").each(function () {
          var labelRating = $(this).data("rating");
          if (labelRating <= rating) {
            $(this).css("color", "#ffc107");
          } else {
            $(this).css("color", "#ddd");
          }
        });
      });

      // Hover nas estrelas
      $(".star-label").on("mouseenter", function () {
        var rating = $(this).data("rating");
        $(".star-label").each(function () {
          var labelRating = $(this).data("rating");
          if (labelRating <= rating) {
            $(this).css("color", "#ffc107");
          } else {
            $(this).css("color", "#ddd");
          }
        });
      });

      $(".rating-stars").on("mouseleave", function () {
        var checkedRating = $('input[name="nota"]:checked').val();
        if (checkedRating) {
          $(".star-label").each(function () {
            var labelRating = $(this).data("rating");
            if (labelRating <= checkedRating) {
              $(this).css("color", "#ffc107");
            } else {
              $(this).css("color", "#ddd");
            }
          });
        } else {
          $(".star-label").css("color", "#ddd");
        }
      });

      // Controle de formulário - js/classes/bazarFormProcess.js
      if (typeof bazarFormProcess !== "undefined") {
        new bazarFormProcess("form-feedback-vendido");
      }
    });
  };
  window.BAZAR = BAZAR;
})(jQuery);
