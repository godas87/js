/**
 * Cadastro Nome/Sobrenome - cada campo aceita apenas 1 palavra
 *
 * Restringe os inputs "nome" e "sobrenome" a uma única palavra cada.
 * Ao digitar ou colar múltiplas palavras, mantém apenas a primeira.
 *
 * @requires form#form-cadastro-inserir ou form#form-cadastro-editar com input[name="first_name"] e input[name="last_name"]
 */
(function () {
  const BAZAR = window.BAZAR || {};

  BAZAR.cadastroNomeSobrenome = function () {
    const form =
      document.getElementById("form-cadastro-inserir") ||
      document.getElementById("form-cadastro-editar");
    if (!form) return;

    const inputNome = form.querySelector('input[name="first_name"]');
    if (!inputNome) return;

    let inputSobrenome = null;
    if (form.getAttribute("id") === "form-cadastro-editar") {
      inputSobrenome = form.querySelector('input[name="last_name"]');
      if (!inputSobrenome) return;
    }

    /**
     * Retorna apenas a primeira palavra do valor.
     * @param {string} valor
     * @returns {string}
     */
    function apenasPrimeiraPalavra(valor) {
      const primeira = (valor || "").trim().split(/\s+/)[0] || "";
      return primeira;
    }

    /**
     * Restringe o input a 1 palavra.
     * @param {HTMLInputElement} input
     */
    function restringirAUmaPalavra(input) {
      input.addEventListener("input", function () {
        const valor = input.value;
        const primeira = apenasPrimeiraPalavra(valor);
        if (valor !== primeira) {
          input.value = primeira;
        }
      });
      input.addEventListener("paste", function (e) {
        setTimeout(function () {
          const valor = input.value;
          const primeira = apenasPrimeiraPalavra(valor);
          if (valor !== primeira) {
            input.value = primeira;
          }
        }, 0);
      });
    }

    restringirAUmaPalavra(inputNome);
    if (inputSobrenome) {
      restringirAUmaPalavra(inputSobrenome);
    }
  };

  window.BAZAR = BAZAR;
})();
