# CLAUDE.md — Lookbook B & R Ateliê

## Objetivo

Página **lookbook (vitrine)** do **B & R Ateliê**, ateliê de bolsas artesanais de alto padrão, feitas em crochê combinado com materiais sintéticos.

- A loja oficial é **[beratelie.com.br](https://beratelie.com.br)** (Wix).
- O lookbook **não substitui a loja**: é uma vitrine visual. Cada produto exibido terá um link para a página correspondente na loja oficial.

## Tecnologia

- **HTML, CSS e JavaScript puros** — sem frameworks e sem bibliotecas de build.
- **Sem etapa de build**: os arquivos do repositório são servidos exatamente como estão.
- Os dados dos produtos ficam em **`products.json`**. O formato desse arquivo está definido na seção 6 do `SPEC.md`; siga esse contrato e não invente campos fora dele.
- Como a página carrega `products.json` via `fetch`, para testar localmente é preciso um servidor HTTP simples (abrir o `index.html` direto pelo `file://` não funciona).

## Design

- **Mobile-first**: estilos base pensados para celular; telas maiores via `min-width` em media queries.
- **Elegante**, condizente com produto artesanal de alto padrão: muito espaço em branco, tipografia refinada, paleta sóbria, fotos em destaque, animações discretas.
- Acessibilidade básica: HTML semântico, texto alternativo (`alt`) nas imagens, contraste adequado, navegação por teclado.

## Idioma

- **Textos visíveis ao usuário** (conteúdo da página): português do Brasil.
- **Documentação** (README, SPEC etc.): português.
- **Código** (nomes de variáveis, funções, arquivos, comentários) e **mensagens de commit**: inglês (EUA).

## Publicação

- Publicação futura via **GitHub Pages**. Mantenha caminhos relativos e uma estrutura compatível (ex.: `index.html` na raiz).

## Forma de trabalhar

- O usuário é **iniciante**. Antes de qualquer mudança grande (nova funcionalidade, reestruturação de arquivos, mudança de design), **explique o plano em linguagem simples e aguarde aprovação** antes de implementar.
- Mudanças pequenas e pontuais podem ser feitas diretamente, explicando o que foi feito.
- Faça commits pequenos e frequentes, um por mudança lógica.
- Nunca altere nada fora desta pasta.
