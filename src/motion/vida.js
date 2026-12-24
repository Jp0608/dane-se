// A vida das seções: títulos carimbados letra a letra, olhos que giram com a rolagem, a faixa que corre, as seções que
// recuam quando a próxima sobe, a foto que abre como um olho e as latas que dançam. Nada disso roda com movimento reduzido.
import { gsap } from 'gsap';
import { aCadaQuadro, lugar, tela } from './rolagem.js';
import { $, $$, amortece, clamp, faixa, REDUZIDO, suave } from './util.js';

const IRIS = { x: 0.4775, y: 0.49, r: 0.213, w: 1240, h: 1200 };   // centro e raio da íris nas imagens olho-*.webp
const GIRO = 0.16, FAIXA = 95;                                       // graus por px de trilho; px por segundo da faixa

export function parteTitulos() {
  if (REDUZIDO) return;
  $$('h2[data-entra], .fila h2, .quadro h2, .quadro h3, .loja__mais h3').forEach((h) => {
    const texto = h.textContent.trim(); let n = 0;
    h.setAttribute('aria-label', texto); h.classList.add('carimbado');
    if (h.hasAttribute('data-entra')) h.dataset.entra = 'letras';
    h.innerHTML = texto.split(' ').map((p) => `<span class="pal" aria-hidden="true">${[...p].map((c) => `<span class="letra" style="--n:${n++};--g:${((n * 47) % 40) - 20}deg">${c}</span>`).join('')}</span>`).join(' ');
  });
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('bateu'); io.unobserve(e.target); } }), { threshold: 0.4 });
  $$('.carimbado').forEach((h) => { if (!h.closest('.fila')) io.observe(h); });
}

/** cada olho grande ganha por cima a íris já recortada (gira-*.webp), que é só o que gira */
function olhos() {
  const lista = $$('.quadro > img').map((img) => {
    const caixa = document.createElement('span'), dentro = document.createElement('span'), iris = new Image(); iris.loading = 'lazy';
    iris.src = img.getAttribute('src').replace('olho-', 'gira-');
    caixa.className = 'olhao'; dentro.className = 'olhao__dentro'; iris.alt = ''; iris.setAttribute('aria-hidden', 'true');
    img.replaceWith(caixa); caixa.append(dentro); dentro.append(img, iris);
    const o = { caixa, dentro, iris, x: 0, w: 1 };
    new ResizeObserver(() => {
      const bw = caixa.clientWidth, bh = caixa.clientHeight, s = Math.max(bw / IRIS.w, bh / IRIS.h), cx = (bw - IRIS.w * s) / 2 + IRIS.x * IRIS.w * s, cy = (bh - IRIS.h * s) / 2 + IRIS.y * IRIS.h * s;
      const r = IRIS.r * IRIS.w * s; Object.assign(iris.style, { left: `${cx - r}px`, top: `${cy - r}px`, width: `${r * 2}px`, height: `${r * 2}px` });
      o.w = bw; o.x = caixa.getBoundingClientRect().left - $('.trilho').getBoundingClientRect().left;
      dentro.style.transformOrigin = `${cx.toFixed(1)}px ${cy.toFixed(1)}px`;
    }).observe(caixa);
    return o;
  });
  const r = lugar($('.dentro'));
  aCadaQuadro((t) => {
    if (r.top > tela.h || r.bottom < tela.h * 0.98) return;   // coberta pela próxima: para de girar
    lista.forEach((o, i) => {
      const x = o.x - (tela.trilho ?? 0); if (x + o.w < -50 || x > tela.w + 50) return;
      const meio = (x + o.w / 2) / tela.w - 0.5;
      o.iris.style.transform = `rotate(${(-x * GIRO + t * 14 * (i % 2 ? -1 : 1)).toFixed(2)}deg)`;
      o.dentro.style.transform = `scale(${(1.02 + clamp(Math.abs(meio), 0, 1) * 0.22 + Math.sin(t * 1.7 + i) * 0.012).toFixed(4)})`;
    });
  });
}

function corre() {
  const f = $('.faixa'), anda = $('.faixa__anda'); if (!f) return;
  anda.innerHTML += anda.innerHTML + anda.innerHTML + anda.innerHTML;
  let x = 0, v = 1, lado = 1, visivel = false, passo = 1; const pecas = $$('img', anda);
  new ResizeObserver(() => { passo = anda.scrollWidth / 4; }).observe(anda);
  new IntersectionObserver((es) => { visivel = es[0].isIntersecting; }).observe(f);
  aCadaQuadro((t, dt) => {
    if (!visivel) return; if (Math.abs(tela.vel) > 1) lado = Math.sign(tela.vel);
    v = amortece(v, lado * (1 + Math.min(9, Math.abs(tela.vel) * 0.16)), 5, dt); x -= v * FAIXA * dt; x = ((x % passo) - passo) % passo;
    anda.style.transform = `translate3d(${x.toFixed(1)}px,0,0) skewX(${clamp(-v * 1.6, -14, 14).toFixed(2)}deg)`;
    for (const p of pecas) p.style.rotate = `${(x * 0.7).toFixed(1)}deg`;
  });
}

/** a seção que está presa recua e tomba enquanto a próxima sobe por cima */
function recua() {
  const caps = [$('.cena'), ...$$('.capitulo, .dentro')], ordem = [...$('main')?.children ?? caps].filter((e) => caps.includes(e));
  const pares = ordem.map((c, i) => ({ alvo: c.matches('.cena') ? $('.palco') : c.matches('.dentro') ? $('.dentro__palco') : c.firstElementChild, prox: lugar(ordem[i + 1] ?? $('.rodape')), i, k: -1 }));
  pares.forEach((p) => { p.alvo.style.transformOrigin = '50% 100%'; p.alvo.style.willChange = 'transform'; });
  aCadaQuadro(() => { for (const p of pares) {
    const k = 1 - clamp(p.prox.top / tela.h);
    if (k === p.k) continue; p.k = k; p.alvo.classList.toggle('coberta', k === 1);
    // a cena da lata tem a saída dela (palco.js e cena.js): não recua
    if (p.i) p.alvo.style.transform = k ? `scale(${(1 - k * 0.12).toFixed(4)}) rotate(${(k * (p.i % 2 ? 2.4 : -2.4)).toFixed(3)}deg)` : '';
    p.alvo.style.opacity = k === 1 ? 0 : '';   // já toda coberta: não aparece atrás quando a de cima tombar
  } });
}

function fotos() {
  // cada foto ganha uma moldura que corta o que cresce, para não passar por cima do texto
  $$('.sobre__foto, .revenda > img').forEach((i) => { const m = document.createElement('span'); m.className = 'moldura'; i.replaceWith(m); m.append(i); });
  const foto = $('.sobre__foto'), cs = lugar(foto.closest('.capitulo')), mao = $('.revenda .moldura > img'), cr = lugar(mao.closest('.capitulo')), garrafa = $('.mar__garrafa img'), cm = lugar(garrafa.closest('.capitulo')); let gritou = false;
  aCadaQuadro((t) => {
    let y = cs.top;
    if (y < tela.h && y > -tela.h * 1.3) {
      const k = suave(faixa(1 - y / tela.h, 0.25, 0.95));
      foto.parentElement.style.clipPath = k >= 1 ? 'none' : `ellipse(${(38 + k * 45).toFixed(2)}% ${(1.5 + k * 82).toFixed(2)}% at 48% 46%)`;
      foto.style.scale = (1.3 - k * 0.24 + Math.sin(t * 0.9) * 0.012).toFixed(4);
      if (k > 0.9 && !gritou) { gritou = true; gsap.fromTo(foto, { x: 0, y: 0 }, { keyframes: { x: [0, -16, 14, -11, 9, -6, 4, 0], y: [0, 9, -10, 7, -5, 4, -2, 0] }, duration: 0.7, ease: 'none' }); }
      if (k < 0.2) gritou = false;
    }
    y = cm.top;
    if (y < tela.h && y > -tela.h * 1.3) garrafa.style.rotate = `${(clamp(y / tela.h, 0, 1) * 24 + Math.sin(t * 1.3) * 3.2).toFixed(2)}deg`;
    y = cr.top;
    if (y < tela.h && y > -tela.h * 1.3) { const k = clamp(y / tela.h); mao.style.rotate = `${(k * -16 + Math.sin(t * 1.5) * 1.5).toFixed(2)}deg`; mao.style.scale = (1.1 + k * 0.3 + Math.sin(t * 1.5 + 1) * 0.012).toFixed(4); }
  });
}

/** decodifica as fotos aos poucos, antes de chegarem à tela: assim nenhuma trava a rolagem */
async function adianta() {
  for (const i of $$('main img')) {
    i.loading = 'eager'; try { await i.decode(); } catch { /* a foto entra quando puder */ }
    await new Promise((r) => setTimeout(r, 30));
  }
}

/** fora da tela, as danças em CSS param */
function descansa() {
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('fora', !e.isIntersecting)), { rootMargin: '10%' });
  $$('.produto, .quadro--abre, .perguntas').forEach((e) => io.observe(e));
}

export function ligaVida() { if (REDUZIDO) return; setTimeout(adianta, 3500); descansa(); olhos(); corre(); recua(); fotos(); }
