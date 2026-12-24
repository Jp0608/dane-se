# Dane-se: guia do projeto

Landing page da Dane-se (energético). Vite sem framework, three.js, GSAP e Lenis, versões fixas.

- `npm install`, depois `npm run dev` para ver e `npm run build` para gerar o `dist/`.
- O `dist/` funciona em qualquer pasta de um servidor estático.

## Onde mexer

| O quê | Onde |
|---|---|
| Sabores, frases, calorias, cafeína, preços, links da loja, perguntas | `src/config.js` |
| Textos fixos de cada seção | `src/secoes/*.html` |
| Cores e tipos | `src/estilo/base.css` |
| Rótulo 3D de cada lata | `public/3d/rotulo-<id>.webp` (2048²) e `-m.webp` (1024², celular) |
| Fotos | `public/img/` (mantenha nomes e proporções) |
| Momentos da cena da lata, em telas de rolagem | `MARCOS`, em `src/marcos.js` |
| Tamanho e posição das latas | `medidas()`, em `src/gl/palco.js` |

## Regras que não se quebram

- Um relógio só: animação nova entra por `aCadaQuadro()`, nunca com outro `requestAnimationFrame`.
- CSS por `<link>` no `index.html`, nunca importado pelo JS.
- Alturas em `svh`. Nada rola para o lado.
- `reduzido` (movimento reduzido) e `sem-3d` (sem WebGL, com fotos) precisam continuar funcionando.
- O nome do sabor se ajusta sozinho (`ajusta()`, em `src/motion/cena.js`): confira também os de duas linhas.
- As animações vêm ligadas para todos. Quem pediu menos movimento no sistema vê "Desligar animações" na abertura; a escolha fica guardada (`data-movimento`).
- Posição de bloco dentro de um quadro: `lugar(el)`, em `src/motion/rolagem.js`, nunca `getBoundingClientRect()`.
- A abertura só espera a lata do meio; os outros rótulos chegam depois (`chegada`, em `src/gl/palco.js`).
- Preço, cafeína, calorias e depoimentos só com dado real da marca.
- Se a placa de vídeo atrasa, o 3D baixa a resolução sozinho (`alivia()`, em `src/gl/palco.js`).
- No ar em https://jp0608.github.io/dane-se/ (branch `gh-pages` = conteúdo do `dist/`). Mudou de endereço, troque o `og:image` do `index.html`.
