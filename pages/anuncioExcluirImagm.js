(function(jQuery) {

    var BAZAR = window.BAZAR || {};
    BAZAR.anuncioExcluirImagm = function() {

        //AJAX DELETE FILE
        jQuery('.remove_image').on('click', function(event) {
            event.preventDefault();

            let gallery = jQuery('.edit-galeria li');            
            if ( gallery.length <= 3 ){
                alert('Você precisa de ter pelo menos 3 fotos em seu anúncio.');
                return false;
            }

            let file_id = jQuery(this).attr("data-id");
            let capa_id = jQuery('input[name="post_thumbnail"]:checked').val();

            if (file_id == capa_id) {
                alert('Você precisa escolher outra "Imagem de capa" para excluir essa imagem.');
                return false;
            }

            var checkstr = confirm('Excluir permanentemente está imagem do seu anúncio? Esta ação não poderá ser desfeita.');
            if (checkstr == true) {

                const formData = new FormData();
                formData.append('action', 'bazar_attachment_delete');
                formData.append('file_id', file_id);

                jQuery.ajax({
                    type: "POST",
                    url: ajax_object.ajaxurl,
                    data: formData,
                    contentType: false,
                    processData: false,
                    cache: false,
                    beforeSend: function() {
                        new ScrollNav('#alert');
                        jQuery(event.target).closest('.box-content').addClass('load-form');
                    },
                    success: function(response) {
                        jQuery(event.target).closest('.box-content').removeClass('load-form');
                        jQuery(event.target).closest('li').remove();
                        jQuery('#count_imgs').html('').html(gallery.length - 1);
                        jQuery('#input-file').val('');
                        new ScrollNav('#gallery');
                    },
                    error: function(jqXHR, textStatus, errorThrown) {
                        console.log("jqXHR: " + jqXHR.status);
                        console.log("textStatus: " + textStatus);
                        console.log("errorThrown: " + errorThrown);
                    },
                });

            } else {
                return false;
            }

        });

    };

    window.BAZAR = BAZAR;
})(jQuery);