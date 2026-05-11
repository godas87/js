class validations {
  COUNT_MIN_INPUT_FILE = 3;
  COUNT_MAX_INPUT_FILE = 10;
  MAX_SIZE_INPUT_FILE = 16;
  FILE_TYPE_INPUT_FILE = ["jpg", "jpeg", "png", "gif", "webp", "heic", "heif"];

  minWidthFile = 500;
  minHeightFile = 500;
  maxWidthFile = 4032;
  maxHeightFile = 4032;

  __Bazar_validaFone(telefone) {
    //retira todos os caracteres menos os numeros
    telefone = telefone.replace(/\D/g, "");

    //verifica se tem a qtde de numero correto
    if (!(telefone.length >= 10 && telefone.length <= 11)) return false;

    //Se tiver 11 caracteres, verificar se começa com 9 o celular
    if (telefone.length == 11 && parseInt(telefone.substring(2, 3)) != 9)
      return false;

    let foneSemDDD = telefone.substring(2);
    if (this.__Bazar_digitosIguais(foneSemDDD)) return false;

    return true;
  }

  __Bazar_digitosIguais(stringValue) {
    if (!stringValue || stringValue === "") return false;
    // Verifica se todos os dígitos são iguais
    let digitosIguais = true;
    for (let i = 0; i < stringValue.length - 1; i++) {
      if (stringValue.charAt(i) != stringValue.charAt(i + 1)) {
        digitosIguais = false;
        break;
      }
    }
    return digitosIguais;
  }

  __Bazar_validaCaracteresRepetidos(stringValue, maxRepeat = 6) {
    if (!stringValue || stringValue == "") return false;

    // Validação de números repetidos - máximo 6 dígitos consecutivos iguais
    let digitosRepetidos = 1;
    let maxRepetidos = 1;

    for (let i = 0; i < stringValue.length - 1; i++) {
      if (stringValue.charAt(i) === stringValue.charAt(i + 1)) {
        digitosRepetidos++;
        if (digitosRepetidos > maxRepetidos) {
          maxRepetidos = digitosRepetidos;
        }
      } else {
        digitosRepetidos = 1;
      }
    }

    // Retorna true se tem mais dígitos repetidos que o permitido (indica erro)
    if (maxRepetidos > maxRepeat) {
      return true;
    }
    return false;
  }

  // Validate password field
  // @param {mask:string | 8 caracteres ou mais, letras, números e 1 caractere especial} senha
  // @return {boolean}
  __BAZAR_validaSenha(senha) {
    if (typeof senha === "undefined") return false;

    let regExp = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&#._-]).{8,}$/;
    let result = regExp.test(senha);
    return result;
  }

  __BAZAR_validaEmail(email) {
    if (typeof email === "undefined") return false;

    let regExp = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let result = regExp.test(email);
    return result;
  }

  // Validate value field
  // @param {mask:string | valor tem que ser maior que R$10,00} string
  // @return {boolean}
  __Bazar_validaValor(string) {
    if (typeof string === "undefined") return false;

    let regx = parseInt(string.replace(/[\D]+/g, ""));
    let calc = regx * 0.01;

    return calc <= 10 ? false : true;
  }

  // Validate numbers field
  //@param {mask:string | string de números} string
  // @return {boolean}
  __Bazar_validaNumeros(string) {
    if (typeof string === "undefined") return false;

    let digitos_iguais = 0;
    let str = string.replace(/\s/g, "");

    for (let i = 0; i < str.length - 1; i++) {
      if (str.charAt(i) == str.charAt(i + 1)) {
        digitos_iguais++;
      }
    }
    if (digitos_iguais >= 3) {
      return false;
    }
    return true;
  }

  // Validate CPF field
  //@param {mask:string | xxx.xxx.xxx-xx} cpf
  // @return {boolean}
  __BAZAR_validaCPF(cpf) {
    if (typeof cpf === "undefined") return false;

    cpf = cpf.replace(/[^\d]+/g, "");

    var numeros, digitos, soma, i, resultado, digitos_iguais;
    digitos_iguais = 1;

    if (cpf.length < 11) return false;

    for (i = 0; i < cpf.length - 1; i++)
      if (cpf.charAt(i) != cpf.charAt(i + 1)) {
        digitos_iguais = 0;
        break;
      }

    if (!digitos_iguais) {
      numeros = cpf.substring(0, 9);
      digitos = cpf.substring(9);
      soma = 0;

      for (i = 10; i > 1; i--) soma += numeros.charAt(10 - i) * i;
      resultado = soma % 11 < 2 ? 0 : 11 - (soma % 11);
      if (resultado != digitos.charAt(0)) return false;
      numeros = cpf.substring(0, 10);
      soma = 0;
      for (i = 11; i > 1; i--) soma += numeros.charAt(11 - i) * i;
      resultado = soma % 11 < 2 ? 0 : 11 - (soma % 11);
      if (resultado != digitos.charAt(1)) return false;
      return true;
    } else return false;
  }

  // Validate CNPJ field
  //@param {mask:string | xx.xxx.xxx/xxxx-xx} cnpj
  // @return {boolean}
  __BAZAR_validCNPJ(cnpj) {
    var cnpj = cnpj.replace(/[^\d]+/g, "");

    if (cnpj == "") return false;

    if (cnpj.length != 14) return false;

    // Elimina CNPJs invalidos conhecidos
    if (
      cnpj == "00000000000000" ||
      cnpj == "11111111111111" ||
      cnpj == "22222222222222" ||
      cnpj == "33333333333333" ||
      cnpj == "44444444444444" ||
      cnpj == "55555555555555" ||
      cnpj == "66666666666666" ||
      cnpj == "77777777777777" ||
      cnpj == "88888888888888" ||
      cnpj == "99999999999999"
    )
      return false;

    // Valida DVs
    let tamanho = cnpj.length - 2;
    let numeros = cnpj.substring(0, tamanho);
    let digitos = cnpj.substring(tamanho);
    let soma = 0;
    let pos = tamanho - 7;
    for (let i = tamanho; i >= 1; i--) {
      soma += numeros.charAt(tamanho - i) * pos--;
      if (pos < 2) pos = 9;
    }
    let resultado = soma % 11 < 2 ? 0 : 11 - (soma % 11);
    if (resultado != digitos.charAt(0)) return false;

    tamanho = tamanho + 1;
    numeros = cnpj.substring(0, tamanho);
    soma = 0;
    pos = tamanho - 7;
    for (let i = tamanho; i >= 1; i--) {
      soma += numeros.charAt(tamanho - i) * pos--;
      if (pos < 2) pos = 9;
    }
    resultado = soma % 11 < 2 ? 0 : 11 - (soma % 11);
    if (resultado != digitos.charAt(1)) return false;

    return true;
  }

  // Validate CEP field
  //@param {string} cep - CEP com ou sem máscara (ex: 12345-678 ou 12345678)
  // @return {boolean}
  __BAZAR_validaCEP(cep) {
    // Verifica se o CEP é uma string e se é válido
    if (!cep || typeof cep !== "string") {
      return false;
    }

    // Remove todos os caracteres não numéricos
    var clearCep = cep.replace(/[^\d]/g, "");

    // Verifica se tem exatamente 8 dígitos
    if (clearCep.length !== 8) {
      return false;
    }

    // Verifica se todos os dígitos são iguais
    if (this.__Bazar_digitosIguais(clearCep)) return false;

    // CEPs que começam com 0 são válidos no Brasil (ex.: 08223-280)
    return true;
  }

  // Somente maiores de 18 anos
  //@param {string} dataNascimento - Data de nascimento (formato DD/MM/YYYY)
  // @return {boolean}
  __BAZAR_validaDataNascimento(dataNascimento) {
    if (typeof dataNascimento === "undefined") return false;

    // Validar formato da data (DD/MM/YYYY)
    let regExp = /^[0-9]{2}\/[0-9]{2}\/[0-9]{4}$/;
    if (!regExp.test(dataNascimento)) return false;

    // Converter data para objeto Date
    let partes = dataNascimento.split("/");
    let dia = parseInt(partes[0]);
    let mes = parseInt(partes[1]) - 1; // Mês é 0-indexado no JavaScript
    let ano = parseInt(partes[2]);

    let dataNasc = new Date(ano, mes, dia);
    let hoje = new Date();

    // Verificar se a data é válida
    if (
      dataNasc.getDate() !== dia ||
      dataNasc.getMonth() !== mes ||
      dataNasc.getFullYear() !== ano
    ) {
      return false;
    }

    // Calcular idade
    let idade = hoje.getFullYear() - dataNasc.getFullYear();
    let mesAtual = hoje.getMonth();
    let diaAtual = hoje.getDate();

    // Ajustar idade se ainda não fez aniversário este ano
    if (mesAtual < mes || (mesAtual === mes && diaAtual < dia)) {
      idade--;
    }
    // Verificar se tem pelo menos 18 anos
    return idade >= 18;
  }

  async _BAZAR_normalizeInputFile(inputFile) {
    // Se for um File único, converter para array para validação
    let files = [];
    if (inputFile instanceof File) {
      files = [inputFile];
    } else if (inputFile instanceof FileList) {
      files = Array.from(inputFile);
    } else if (Array.isArray(inputFile)) {
      files = inputFile;
    }
    // Sempre retornar array (vazio se não houver arquivos)
    return files;
  }

  async _BAZAR_countFiles(inputFile) {
    if (!inputFile || typeof inputFile === "undefined") return 0;

    let fileCount = 0;
    if (inputFile instanceof File) {
      fileCount = 1;
    } else if (inputFile instanceof FileList) {
      fileCount = inputFile.length;
    } else if (Array.isArray(inputFile)) {
      // Para arrays, contar apenas elementos que são File ou FileList válidos
      fileCount = inputFile.filter((item) => {
        return (
          item instanceof File ||
          (item instanceof FileList && item.length > 0) ||
          (typeof item === "object" && item !== null && item.name)
        ); // File-like object
      }).length;
    }
    return fileCount;
  }

  // Verifica se existe arquivo para upload e se existe pelo menos 3 imagens.
  async __BAZAR_validaInputFileMinCount(inputFile) {
    // Se não há inputFile ou está vazio, retornar false (não passa na validação de quantidade mínima)
    // Mas isso deve ser tratado antes no validateFile quando é edição
    if (!inputFile) return false;

    // Verificar se é array vazio
    if (Array.isArray(inputFile) && inputFile.length === 0) {
      return false;
    }

    // Se for um File único, converter para array para validação
    let fileCount = await this._BAZAR_countFiles(inputFile);

    // Se não há arquivos, retornar false
    if (fileCount === 0) {
      return false;
    }

    // Verifica se existe pelo menos 3 imagens.
    return fileCount >= this.COUNT_MIN_INPUT_FILE;
  }

  async __BAZAR_validaInputFileMaxCount(inputFile) {
    if (!inputFile) return false;
    // Se for um File único, converter para array para validação
    let fileCount = await this._BAZAR_countFiles(inputFile);
    // Verifica se existe pelo menos 10 imagens.
    return fileCount <= this.COUNT_MAX_INPUT_FILE;
  }

  async __BAZAR_validaInputFileType(inputFile) {
    if (!inputFile) return true;

    // Normalizar o arquivo para array de arquivos
    let files = await this._BAZAR_normalizeInputFile(inputFile);

    if (!files || files.length === 0) return true;

    for (let i = 0; i < files.length; i++) {
      let fileName = files[i].name;

      let fileExtension = fileName.split(".").pop().toLowerCase();

      let check = this.FILE_TYPE_INPUT_FILE.includes(fileExtension);
      if (!check) return false;
    }
    return true;
  }

  async __BAZAR_validaInputFileMaxSize(inputFile) {
    if (!inputFile) return true;

    // Se for um File único, converter para array para validação
    let files = await this._BAZAR_normalizeInputFile(inputFile);

    if (!files || files.length === 0) return true;

    for (let i = 0; i < files.length; i++) {
      let fileSizeMB = files[i].size / (1024 * 1024);
      if (fileSizeMB > this.MAX_SIZE_INPUT_FILE) {
        return false;
      }
    }
    return true;
  }

  /**
   * Valida dimensões das imagens (largura e altura)
   * @param {File|FileList|Array} inputFile - Arquivo(s) a validar
   * @returns {Promise<{valid: boolean, error: string|null}>} Resultado da validação
   */
  async __BAZAR_validaInputFileDimensions(inputFile) {
    if (!inputFile) return { valid: true, error: null };

    let minWidth = this.minWidthFile;
    let maxWidth = this.maxWidthFile;
    let minHeight = this.minHeightFile;
    let maxHeight = this.maxHeightFile;

    // Converter para array de arquivos
    let files = await this._BAZAR_normalizeInputFile(inputFile);

    if (!files || files.length === 0) return { valid: true, error: null };

    // Validar cada arquivo
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const ext = file.name.split(".").pop().toLowerCase();
      if (ext === "heic" || ext === "heif") {
        continue;
      }

      // MIME pode vir com maiúsculas (ex.: iOS); startsWith é case-sensitive em JS
      const mime = (file.type || "").toLowerCase();
      if (!mime.startsWith("image/")) {
        continue;
      }

      try {
        // Ler dimensões da imagem
        const dimensions = await this.getImageDimensions(file);

        // Validar dimensões
        if (dimensions.width < minWidth || dimensions.width > maxWidth) {
          return {
            valid: false,
            error: `Largura da imagem inválida. Mínimo ${minWidth}px e máximo ${maxWidth}px. A imagem tem ${dimensions.width}px de largura.`,
          };
        }

        if (dimensions.height < minHeight || dimensions.height > maxHeight) {
          return {
            valid: false,
            error: `Altura da imagem inválida. Mínimo ${minHeight}px e máximo ${maxHeight}px. A imagem tem ${dimensions.height}px de altura.`,
          };
        }
      } catch (error) {
        // Se houver erro ao ler dimensões, considerar inválido
        return {
          valid: false,
          error:
            "Erro ao ler dimensões da imagem. Verifique se o arquivo é uma imagem válida.",
        };
      }
    }

    return { valid: true, error: null };
  }

  /**
   * Obtém dimensões de uma imagem
   * @param {File} file - Arquivo de imagem
   * @returns {Promise<{width: number, height: number}>} Dimensões da imagem
   */
  async getImageDimensions(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve({ width: img.width, height: img.height });
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Falha ao carregar imagem"));
      };

      img.src = url;
    });
  }
}
