# Referências visuais dos slides

Base do deck: o tema **Basic White/Black do Apple Keynote**, na versão aberta `@slidev/theme-apple-basic` (MIT), mais os layouts do núcleo do Slidev (`@slidev/client`), ambos baixados do npm. Cores, marca e ícones vêm do protótipo redesenhado no estilo acolhedor (`prototipo/src/index.css`, sobre o Untitled UI; ícones Lucide). Fontes: Arial Rounded MT Bold nos títulos, no lugar da Nunito, e Arial no texto, no lugar da DM Sans. As duas vêm com o Office no Windows e com o macOS.

Os sites de templates (SlidesCarnival, Slidesgo, Microsoft Create, Pitch, Beautiful.ai) não abrem neste ambiente. As referências abaixo vêm de pacotes baixados e de resultados de busca.

| # | Padrão | Como aparece no deck | De onde vem |
|---|---|---|---|
| 1 | Capa com título à esquerda e imagem do produto à direita | `capa` | Keynote Basic, layout "Title & Photo" (`intro-image-right.vue` no apple-basic) |
| 2 | Um número gigante por slide, com legenda curta | `numero-grande` (fundo pêssego) | Keynote "Fact" (`fact.vue`, texto 8xl) e a prática da Apple de um número por slide, analisada por Carmine Gallo |
| 3 | Frase ou título enorme ocupando metade do slide | `titulo-enorme` | Keynote "Statement" (`statement.vue`) e o layout `split` do slidev-theme-geist |
| 4 | Citação grande com aspas | `citacao` | Keynote "Quote" (`quote.vue` no apple-basic e no theme-seriph) |
| 5 | Três passos numerados ligados por uma linha | `3-passos` | Padrão de processo/linha do tempo dos decks de lançamento, feito com formas nativas |
| 6 | Grade de cartões (2×3) | `grade` | Grade do Keynote "3 Images" (`3-images.vue`, espaçamento gap-7) |
| 7 | Comparação em duas colunas, uma destacada | `comparacao` | Layouts `two-cols` e `two-cols-header` do Slidev |
| 8 | Print em tela cheia com o título num chip sobreposto | `tela-cheia` | Layouts `full` e `image` do Slidev e "Photo" do Keynote (imagem sangrando nas quatro bordas) |
| 9 | Print grande saindo pela borda do slide | `tela-sangrando` | "Title & Photo" do Keynote e o produto no centro dos slides da Apple (UX Misfit, "Learn from Apple's art of tech explanation") |
| 10 | Print em perspectiva sobre fundo colorido | `tela-inclinada` | Kits de mockup em perspectiva para slides 16:9 (VIP Graphics, Figma) e a troca de moldura de dispositivo do Beautiful.ai ("1 Slide, 5 Ways: Product Screenshot") |
| 11 | Duas telas sobrepostas | `duas-telas` | Colagens de mockups de dispositivo dos templates de Figma e Keynote |
| 12 | Print inteiro com um detalhe recortado e ampliado ao lado | `tela-com-destaque` | Destaque de uma parte do slide no keynote da WWDC 2012, analisado por Les Posen (Engadget, "Dissecting an Apple keynote") |
| 13 | Alternância de fundo escuro (marrom quente) e claro (areia) | capa, seções, `duas-telas`, encerramento | Pares Basic White e Basic Black do Keynote |

Links:
- https://github.com/slidevjs/themes/tree/main/packages/theme-apple-basic
- https://www.npmjs.com/package/@slidev/client (pasta `layouts/`)
- https://www.npmjs.com/package/slidev-theme-geist
- https://www.carminegallo.com/?p=13642
- https://uxmisfit.com/2020/11/12/learn-from-apples-art-of-tech-explanation/
- https://www.engadget.com/2012-07-11-dissecting-an-apple-keynote.html
- https://mktg.beautiful.ai/blog/1-slide-5-ways-product-screenshot
- https://vipgraphics.gumroad.com/l/FigmaPerspective
