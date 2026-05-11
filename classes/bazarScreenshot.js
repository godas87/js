/**
 * Classe para gerar screenshots de anúncios
 *
 * Gerencia eventos de clique em botões de download de screenshot
 * e gera imagens usando html2canvas
 *
 * @package XXXXXX
 * @version 2.0.0
 */
class bazarScreenshot {
  // html2canvas <- https://html2canvas.hertzen.com/dist/html2canvas.min.js
  // code reference: https://stackoverflow.com/questions/31656689/how-to-save-img-to-users-local-computer-using-html2canvas

  constructor() {
    this.options = {
      scale: 2,
    };
    this.init();
  }

  /**
   * Inicializa os eventos de clique
   */
  init() {
    const buttons = document.getElementsByClassName("download-screenshot");
    if (buttons && buttons.length > 0) {
      for (let i = 0; i < buttons.length; i++) {
        buttons[i].addEventListener("click", (e) => {
          this.handleClick(e);
        });
      }
    }
  }

  /**
   * Manipula o clique no botão de download
   * @param {Event} event - Evento de clique
   */
  handleClick(event) {
    event.preventDefault();
    const postId = event.currentTarget.dataset.screenshot;
    if (postId) {
      this.generateScreenshot(postId);
    }
  }

  /**
   * Gera screenshot do elemento especificado
   * @param {string} postId - ID do post
   * @param {string} filename - Nome do arquivo (padrão: 'XXXXXX-screenshot.png')
   */
  generateScreenshot(postId, filename = "XXXXXX-screenshot.png") {
    const targetDiv = document.getElementById(`screenshot-${postId}`);
    if (!targetDiv) {
      console.error(`Element with ID 'screenshot-${postId}' not found.`);
      return;
    }

    if (typeof html2canvas === "undefined") {
      console.error(
        "html2canvas não está carregado. Verifique o enqueue em wp-scripts.php para esta página.",
      );
      return;
    }

    html2canvas(targetDiv, this.options)
      .then((canvas) => {
        this.simulateDownloadImageClick(canvas.toDataURL(), filename);
      })
      .catch((error) => {
        console.error("Error generating screenshot:", error);
      });
  }

  /**
   * Simula download da imagem
   * @param {string} uri - URI da imagem
   * @param {string} filename - Nome do arquivo
   */
  simulateDownloadImageClick(uri, filename) {
    const link = document.createElement("a");
    if (typeof link.download !== "string") {
      window.open(uri);
    } else {
      link.href = uri;
      link.download = filename;
      this.accountForFirefox(this.clickLink, link);
    }
  }

  /**
   * Executa o clique no link
   * @param {HTMLElement} link - Elemento link
   */
  clickLink(link) {
    link.click();
  }

  /**
   * Ajusta comportamento para Firefox
   * @param {Function} click - Função de clique
   * @param {HTMLElement} link - Elemento link
   */
  accountForFirefox(click, link) {
    document.body.appendChild(link);
    click(link);
    document.body.removeChild(link);
  }
}
