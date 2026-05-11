(function (jQuery) {
  var BAZAR = window.BAZAR || {};
  BAZAR.contato = function () {
    const modalContainer = document.getElementById("copy-to-clipboard");
    if (modalContainer) {
      const msg = document.getElementById("msg-success");
      modalContainer.addEventListener("click", (event) => {
        event.preventDefault();
        const copyText = modalContainer.dataset.copyEmail;
        navigator.clipboard.writeText(copyText);
        msg.classList.toggle("show");
        setTimeout(() => {
          msg.classList.toggle("show");
        }, "1000");
      });
    }
  };
  window.BAZAR = BAZAR;
})(jQuery);
