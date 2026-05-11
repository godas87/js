class bazarPreviewFiles {
  constructor(
    inputSelector = 'input[name="input-file[]"], input[name="input-file"], input[name="input-file-edit[]"]',
  ) {
    this.inputSelector = inputSelector;
    this.outputId = "show_imgs";
    this.galleryId = "gallery";
    this.maxFiles = 10;
    this.allowedExtensions = /\.(jpe?g|png|webp|gif|heic|heif)$/i;
    this.allowedFormats = [
      ".jpg",
      ".jpeg",
      ".png",
      ".webp",
      ".gif",
      ".heic",
      ".heif",
    ];

    this.init();
  }

  init() {
    const inputFiles = document.querySelectorAll(this.inputSelector);
    if (!inputFiles || inputFiles.length === 0) {
      return;
    }

    inputFiles.forEach((inputFile) => {
      inputFile.addEventListener("change", (event) => {
        this.previewFile(event);
      });
    });
  }

  previewFile(event) {
    const output = document.getElementById(this.outputId);
    if (!output) {
      return;
    }

    output.innerHTML = "";

    let maxFiles = this.maxFiles;
    const gallery = document.getElementById(this.galleryId);
    if (gallery != null) {
      const itens = gallery.querySelectorAll("li");
      maxFiles = this.maxFiles - itens.length;
    }

    const files = event.target.files;
    if (files.length > maxFiles) {
      alert("Máximo de " + maxFiles + " Imagens");
      event.target.value = "";
      return;
    }

    for (let i = 0; i < files.length; i++) {
      if (!this.allowedExtensions.test(files[i].name)) {
        alert(
          "Formato de imagem não suportado! Os formatos aceitos são: " +
            this.allowedFormats.join(", "),
        );
        event.target.value = "";
        return false;
      }

      (function (target, index, outputElement) {
        const fileReader = new FileReader();
        fileReader.onload = function (e) {
          jQuery(
            '<figure><img src=\"' + e.target.result + '\"/></figure>',
          ).appendTo(outputElement);
        };
        fileReader.readAsDataURL(target);
      })(files[i], i, output);
    }
  }
}
