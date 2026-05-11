# JavaScript — front-end modular (WordPress / tema)

JavaScript organizado por **páginas**, **componentes** (`classes/`), **includes** (`inc/`) e **bibliotecas** (`lib/`), pensado para enriquecer um tema WordPress (formulários, anúncios, checkout, blog, máscaras, validações, etc.).

## Estrutura

| Pasta | Função |
|-------|--------|
| `pages/` | Scripts por rota ou fluxo (cadastro, anúncio, busca, login, …) |
| `classes/` | Comportamentos reutilizáveis (validação, máscaras, CEP, screenshots, …) |
| `inc/` | Peças transversais (modal, reCAPTCHA, UTMs, …) |
| `lib/` | Dependências vendor (jQuery, Splide, html2canvas, …) |
| `app.js` / `app.min.js` | Entrada ou bundle |

## Build

Muitos temas concatenam/minificam fora do repo. Se publicar só fontes, prefira documentar o comando de build que usa (Webpack, Gulp, etc.) na raiz do tema completo.

## Temas sensíveis

Chaves, URLs de produção e dados pessoais devem continuar **fora** do Git; use `XXXXXX` ou variáveis de ambiente no pipeline de build.

## Topics sugeridos

`javascript` `wordpress` `frontend` `jquery` `portfolio`
