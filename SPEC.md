# SPEC — Lookbook B & R Ateliê

> Status: **concluído** — v1, v2 e v3 entregues; todos os critérios de aceite atendidos. Publicado em [adriko1974.github.io/lookbook-beratelie](https://adriko1974.github.io/lookbook-beratelie/).

## 1. Objetivo

Criar uma página **lookbook (vitrine visual)** das bolsas artesanais do B & R Ateliê — peças de alto padrão em crochê combinado com materiais sintéticos.

O lookbook **não substitui a loja oficial** ([beratelie.com.br](https://beratelie.com.br), Wix). Sua função é encantar e apresentar as peças; para comprar, cada produto leva à sua página na loja.

## 2. Público

- Clientes que valorizam peças artesanais, exclusivas e de alto padrão.
- Acesso **principalmente pelo celular**, geralmente a partir de links no Instagram e no WhatsApp.
- Esperam uma experiência visual, rápida e elegante, com fotos em destaque e pouco texto.

## 3. Seções da página

A página é única (`index.html`), com as seções nesta ordem:

| # | Seção | Conteúdo | Origem do conteúdo |
|---|---|---|---|
| 1 | **Capa (hero)** | Logo (símbolo e nome) do ateliê, frase de impacto e botão que rola até a galeria | HTML — frase: "O luxo do feito à mão"; logos da loja oficial em `assets/` |
| 2 | **Sobre o ateliê** | Texto curto sobre a história, o crochê artesanal e os materiais | HTML — texto provisório, mantido por decisão do ateliê (pode ser trocado direto no `index.html`) |
| 3 | **Galeria** | Botões de filtro por coleção + grade de cards de produtos | `products.json` |
| 4 | **Contato e redes** (rodapé) | Instagram, WhatsApp, link para a loja oficial | HTML — Instagram: [@beratelie](https://www.instagram.com/beratelie/) · WhatsApp: (51) 98492-9785 |
| — | **Modal de detalhe** | Janela sobreposta com fotos e informações de um produto | `products.json` |

Somente os **produtos** vêm do `products.json`; os textos institucionais ficam diretamente no HTML.

## 4. Requisitos funcionais

- **RF-01 — Carregar produtos:** ao abrir a página, carregar `products.json` e montar a galeria.
- **RF-02 — Card de produto:** cada produto válido gera um card com a primeira foto (capa), o nome e a coleção.
- **RF-03 — Ordem:** produtos com `featured: true` aparecem primeiro; dentro de cada grupo, vale a ordem do arquivo.
- **RF-04 — Filtro por coleção:** os botões de filtro são gerados automaticamente a partir das coleções presentes nos produtos, mais a opção **"Todas"** (selecionada por padrão). "Todas" é sempre o primeiro botão; os demais seguem a **ordem alfabética** do nome da coleção (regras do português, ignorando acentos e maiúsculas/minúsculas). Ao escolher uma coleção, só os produtos dela aparecem. O botão ativo fica visualmente destacado.
- **RF-05 — Abrir detalhe:** ao tocar/clicar em um card, abre-se o modal com:
  - galeria com todas as fotos do produto (navegação entre fotos por setas/botões e por deslize no celular);
  - nome, coleção e descrição;
  - materiais;
  - cores e medidas, **somente se** preenchidas;
  - botão **"Ver na loja"**, que abre `storeUrl` em nova aba.
- **RF-06 — Fechar detalhe:** o modal fecha pelo botão "X", pela tecla **Esc** e ao clicar fora do conteúdo. Ao fechar, o foco volta ao card que o abriu.
- **RF-07 — Estados de erro e vazio:** se o `products.json` não carregar, exibir mensagem amigável (ex.: "Não foi possível carregar as peças agora. Visite nossa loja.") com link para a loja. Se não houver produtos válidos, exibir mensagem equivalente.
- **RF-08 — Validação de dados:** produto sem algum campo obrigatório (ou com tipo errado) é **ignorado** e gera um aviso no console do navegador indicando o `id` (ou a posição) do produto. Se houver **`id` duplicado**, o primeiro produto com aquele `id` é mantido, os seguintes são ignorados e cada um gera um aviso no console.

## 5. Requisitos não funcionais

- **RNF-01 — Mobile-first:** estilos base para telas a partir de 360px; telas maiores ajustadas com media queries `min-width` (ex.: 1 coluna no celular, 2 no tablet, 3–4 no desktop).
- **RNF-02 — Tecnologia:** HTML, CSS e JavaScript puros, sem frameworks, sem dependências externas e sem etapa de build.
- **RNF-03 — Publicação:** compatível com GitHub Pages — `index.html` na raiz e apenas caminhos relativos.
- **RNF-04 — Desempenho:** imagens com `loading="lazy"` (exceto a da capa); fotos em JPEG ou WebP com no máximo ~1600px no maior lado e ~300 KB cada.
- **RNF-05 — Acessibilidade:** HTML semântico; `alt` descritivo em todas as imagens; modal com foco preso enquanto aberto; navegação completa por teclado; contraste mínimo WCAG AA; respeitar `prefers-reduced-motion`.
- **RNF-06 — Compatibilidade:** duas últimas versões de Chrome, Safari (incluindo iOS), Firefox e Edge.
- **RNF-07 — Segurança de links:** links externos com `target="_blank"` e `rel="noopener"`.
- **RNF-08 — Idioma:** textos visíveis em português do Brasil; `<html lang="pt-BR">`.
- **RNF-09 — Visual:** estética elegante e sóbria, condizente com alto padrão: bastante espaço em branco, tipografia refinada, paleta neutra e animações discretas.

## 6. Contrato de dados — `products.json`

### 6.1 Estrutura

O arquivo é um **array JSON** de objetos de produto, salvo em UTF-8 na raiz do projeto. Nomes de campos em inglês; valores (textos exibidos) em português.

### 6.2 Campos do produto

| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `id` | string | sim | Único no arquivo. Apenas letras minúsculas, números e hífens (ex.: `bolsa-aurora`). |
| `name` | string | sim | Nome exibido do produto. Não vazio. |
| `collection` | string | sim | Nome da coleção, exibido no card e usado no filtro. Grafia idêntica entre produtos da mesma coleção. |
| `description` | string | sim | Texto curto, de 1 a 3 frases. |
| `materials` | array de string | sim | Pelo menos 1 item (ex.: `"Fio náutico"`). |
| `images` | array de objeto | sim | Pelo menos 1 item. A **primeira** imagem é a capa do card. Ver 6.3. |
| `storeUrl` | string | sim | URL completa (`https://`) da página do produto na loja beratelie.com.br. |
| `colors` | array de string | não | Cores disponíveis (ex.: `"Areia"`). Se ausente ou vazio, não é exibido. |
| `dimensions` | string | não | Medidas em texto livre (ex.: `"28 × 18 × 8 cm"`). Se ausente, não é exibido. |
| `featured` | boolean | não | Padrão `false`. Se `true`, o produto aparece no início da galeria. |

### 6.3 Objeto de imagem

| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `src` | string | sim | Caminho relativo à raiz do projeto, dentro da pasta `images/` (ex.: `"images/aurora-1.jpg"`). |
| `alt` | string | sim | Descrição da foto para leitores de tela. Não vazio. |

Convenção sugerida para nomes de arquivo: `<id-do-produto>-<número>.jpg` (ex.: `bolsa-aurora-1.jpg`).

### 6.4 Exemplo

```json
[
  {
    "id": "bolsa-aurora",
    "name": "Bolsa Aurora",
    "collection": "Acordes",
    "description": "Bolsa de mão em crochê com alça rígida. Leve e estruturada, ideal para eventos diurnos.",
    "materials": ["Fio náutico", "Alça em acrílico"],
    "images": [
      { "src": "images/bolsa-aurora-1.jpg", "alt": "Bolsa Aurora em crochê cor areia, vista frontal" },
      { "src": "images/bolsa-aurora-2.jpg", "alt": "Detalhe da alça de acrílico da Bolsa Aurora" }
    ],
    "storeUrl": "https://beratelie.com.br/product-page/bolsa-aurora",
    "colors": ["Areia", "Off-white"],
    "dimensions": "28 × 18 × 8 cm",
    "featured": true
  },
  {
    "id": "clutch-lua",
    "name": "Clutch Lua",
    "collection": "Encanto",
    "description": "Clutch em crochê com fecho magnético, pensada para a noite.",
    "materials": ["Fio de seda sintética", "Forro em cetim"],
    "images": [
      { "src": "images/clutch-lua-1.jpg", "alt": "Clutch Lua preta em crochê sobre fundo claro" }
    ],
    "storeUrl": "https://beratelie.com.br/product-page/clutch-lua"
  },
  {
    "id": "bolsa-vitoria-regia",
    "name": "Bolsa Vitória-Régia",
    "collection": "Amazônia",
    "description": "Bolsa tiracolo em crochê com trama inspirada nas folhas da vitória-régia.",
    "materials": ["Fio náutico", "Alça em corrente dourada"],
    "images": [
      { "src": "images/bolsa-vitoria-regia-1.jpg", "alt": "Bolsa Vitória-Régia verde em crochê com alça de corrente" }
    ],
    "storeUrl": "https://beratelie.com.br/product-page/bolsa-vitoria-regia",
    "colors": ["Verde-musgo"]
  },
  {
    "id": "bolsa-jasmim",
    "name": "Bolsa Jasmim",
    "collection": "Floratta",
    "description": "Bolsa de ombro em crochê com aplicações florais.",
    "materials": ["Fio de algodão sintético", "Forro em linho sintético"],
    "images": [
      { "src": "images/bolsa-jasmim-1.jpg", "alt": "Bolsa Jasmim branca com flores de crochê aplicadas" }
    ],
    "storeUrl": "https://beratelie.com.br/product-page/bolsa-jasmim",
    "dimensions": "32 × 24 × 10 cm"
  }
]
```

> As coleções (Acordes, Amazônia, Floratta e Encanto) são reais; os **produtos** acima são fictícios, apenas para ilustrar o formato. O `products.json` do projeto já usa produtos reais da loja.

## 7. Critérios de aceite

- [x] **CA-01** — Em um celular de 360px de largura, a galeria mostra 1 coluna e não há rolagem horizontal.
- [x] **CA-02** — Em telas maiores, a grade passa a ter mais colunas, mantendo as proporções das fotos.
- [x] **CA-03** — Todos os produtos válidos do `products.json` aparecem; os com `featured: true` aparecem primeiro.
- [x] **CA-04** — Um produto sem campo obrigatório não aparece e gera aviso no console.
- [x] **CA-05** — Um produto com campo de tipo errado (ex.: `materials` como texto em vez de lista) não aparece e gera aviso no console.
- [x] **CA-06** — Com dois produtos de mesmo `id`, só o primeiro aparece e o segundo gera aviso no console.
- [x] **CA-07** — Os botões de filtro listam exatamente as coleções existentes, em ordem alfabética, precedidas por "Todas".
- [x] **CA-08** — Ao escolher uma coleção, apenas os produtos dela são exibidos; "Todas" restaura a lista completa.
- [x] **CA-09** — Se o `products.json` estiver ausente ou inválido, aparece a mensagem amigável com link para a loja.
- [x] **CA-10** — Tocar em um card abre o modal com todas as fotos e informações do produto; as setas navegam entre as fotos.
- [x] **CA-11** — Cores e medidas só aparecem quando preenchidas.
- [x] **CA-12** — "Ver na loja" abre a `storeUrl` correta em nova aba.
- [x] **CA-13** — O modal fecha pelo "X", pela tecla Esc e clicando fora; o foco volta ao card.
- [x] **CA-14** — No celular, deslizar o dedo no modal troca de foto.
- [x] **CA-15** — É possível usar toda a página apenas com o teclado.
- [x] **CA-16** — Todas as imagens têm `alt` preenchido.
- [x] **CA-17** — A página funciona publicada no GitHub Pages, sem erros no console.

## 8. Fora do escopo

- Carrinho, checkout ou qualquer forma de compra no lookbook.
- Exibição de preços.
- Estoque/disponibilidade.
- Busca por texto.
- Painel de administração para editar produtos (a edição é feita diretamente no `products.json`).
- Backend, banco de dados ou integração automática com o Wix.
- Página própria por produto (URL individual).
- Versões em outros idiomas.

## 9. Entregas

O projeto será construído em três entregas. Cada entrega só é considerada pronta quando **todos os seus critérios de aceite** (seção 7) forem atendidos, sem quebrar os critérios das entregas anteriores.

| Entrega | Escopo | Requisitos | Critérios de aceite |
|---|---|---|---|
| **v1** | Carregar o JSON, validar os dados, exibir os cards e o filtro por coleção (com estrutura básica da página e estados de erro/vazio) | RF-01 a RF-04, RF-07, RF-08 | CA-01 a CA-09 |
| **v2** | Modal de detalhe com galeria de fotos navegável por setas, botão "Ver na loja" e fechamento por X, Esc e clique fora | RF-05 (exceto deslize), RF-06 | CA-10 a CA-13 |
| **v3** | Deslize no celular, refinamentos visuais e de acessibilidade, otimização e publicação no GitHub Pages | RF-05 (deslize), RNF-01 a RNF-09 | CA-14 a CA-17 |
