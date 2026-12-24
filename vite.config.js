import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SABORES, PRODUTOS, LISTA, PERGUNTAS, MOTIVOS, LOJA } from './src/config.js';

// Uma seção por arquivo: <!-- @secao nome --> vira src/secoes/nome.html, <!-- @lista nome --> vira uma lista do config.js
// e <!-- @svg nome --> vira src/marca/nome.svg.
const ler = (p) => readFileSync(resolve(import.meta.dirname, p), 'utf8');
const LATA = { original: [420, 1115], manga: [451, 1147], melancia: [450, 1146], limao: [423, 1153], maca: [408, 1157] };
const lata = (id, alt = '') => `<img src="./img/lata-${id}.webp" alt="${alt}" width="${LATA[id][0]}" height="${LATA[id][1]}" loading="lazy" decoding="async">`;
const preco = (p) => `<span class="preco">${p.de ? `<s><span class="so-leitor">de </span>${p.de}</s> ` : ''}<b>${p.preco}</b></span>`;

const listas = {
  fila: () => SABORES.map((s, i) => `<li style="--i:${i}"><button type="button" data-escolhe="${i}">${s.nome}</button></li>`).join('\n'),
  olhos: () => SABORES.map((s, i) => `<li><button type="button" class="iris" data-sabor="${i}" aria-pressed="${s.id === 'melancia'}" aria-label="${s.nome}"><img src="./img/iris-${s.id}.webp" alt="" width="220" height="220"></button></li>`).join('\n'),
  motivos: () => MOTIVOS.map((m) => `<li><button type="button" data-motivo="${m}">${m}</button></li>`).join('\n'),
  produtos: () => PRODUTOS.map((p) => `<li class="produto produto--${p.latas.length > 1 ? 'kit' : 'pacote'}" data-entra style="--fundo:${p.fundo};--letra:${p.letra};--n:${p.latas.length}">
    <a href="${p.link}" target="_blank" rel="noopener">
      <span class="produto__latas">${p.latas.map((l) => lata(l)).join('')}</span>
      <span class="produto__pe"><span><strong>${p.nome}</strong><span>${p.texto}</span></span>${preco(p)}</span>
    </a></li>`).join('\n'),
  lista: () => LISTA.map((p) => `<li><a href="${p.link}" target="_blank" rel="noopener"><span>${p.nome}</span>${preco(p)}</a></li>`).join('\n'),
  perguntas: () => PERGUNTAS.map(([q, r], i) => `<details name="perguntas"${i ? '' : ' open'} data-entra><summary><h3>${q}</h3></summary><p>${r}</p></details>`).join('\n'),
};
function monta(html) {
  let antes;
  do { antes = html;
    html = html.replace(/<!-- @secao (\S+) -->/g, (_, n) => ler(`src/secoes/${n}.html`))
      .replace(/<!-- @lista (\S+) -->/g, (_, n) => listas[n]())
      .replace(/<!-- @svg (\S+) -->/g, (_, n) => ler(`src/marca/${n}.svg`).replace('<svg ', '<svg aria-hidden="true" focusable="false" '))
      .replaceAll('%loja%', LOJA);
  } while (html !== antes);
  return html;
}
export default defineConfig({
  base: './',
  plugins: [{ name: 'adianta-3d', apply: 'build', transformIndexHtml: { order: 'post', handler: (html, { bundle }) =>
    Object.values(bundle ?? {}).filter((c) => c.type === 'chunk' && /palco/.test(c.name)).map((c) => ({ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: `./${c.fileName}` }, injectTo: 'head' })) } }, { name: 'secoes', transformIndexHtml: { order: 'pre', handler: monta },
    handleHotUpdate({ file, server }) { if (/\.(html|svg)$|config\.js$/.test(file)) server.ws.send({ type: 'full-reload' }); } }],
  build: { target: 'es2022', chunkSizeWarningLimit: 900, assetsInlineLimit: 0 },
});
