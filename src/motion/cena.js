// A cena de texto que acompanha o palco: o nome que some atrás da lata, a fila e o painel do sabor.
// Só imagem e nome seguem a rolagem; o resto do texto entra e sai por marco.
import { gsap } from 'gsap';
import { SABORES } from '../config.js';
import { MARCOS, estado } from '../marcos.js';
import { aCadaQuadro, tela } from './rolagem.js';
import { $, $$, clamp, emPe, faixa, largura100, REDUZIDO } from './util.js';
import { vaiPara } from './navega.js';

const io = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export function ligaCena(palco) {
  const el = $('.palco'), painel = $('.painel'), nome = $('.sabor__nome'), dane = $('.nome__lado--dane .nome__anda'), se = $('.nome__lado--se .nome__anda');
  const entrada = { v: REDUZIDO ? 0 : 1 }, topo = $('.topo');
  let atual = -1, fase = '';

  // o nome do sabor ocupa a largura da tela, atrás da lata
  function ajusta() {
    const linhas = SABORES[Math.max(0, atual)].linhas, larga = Math.max(...linhas.map(largura100));
    const util = el.clientWidth - 2 * clamp(innerWidth * 0.026, 16, 44);
    // no computador o nome vive na faixa entre o menu e a ficha: nunca passa por cima do texto
    const pe = emPe() ? 0 : $('.sabor__ficha').offsetHeight + 44, faixaH = tela.h - 84 - pe;
    nome.style.paddingBottom = pe ? `${pe}px` : '';
    nome.style.fontSize = `${Math.min(100 * util / larga, tela.h * 0.4, faixaH / (linhas.length * 0.95 + 0.06))}px`;
  }
  function escreve(i, seco) {
    const s = SABORES[i]; if (i === atual) return; atual = i;
    el.style.setProperty('--letra', s.letra);
    nome.innerHTML = s.linhas.map((l) => `<span class="corte"><span style="display:inline-block">${l}</span></span>`).join('');
    ajusta();
    $('[data-nome]').textContent = s.nome; $('[data-frase]').textContent = s.frase;
    $('[data-preco]').textContent = s.preco; $('[data-pacote]').textContent = s.pacote;
    $('[data-link]').href = s.link; $('[data-link]').setAttribute('aria-label', `${s.esgotado ? 'Ver' : 'Comprar'} ${s.nome} na loja`);
    $('[data-acao]').textContent = s.esgotado ? 'Esgotado' : 'Comprar';
    for (const [k, v] of [['kcal', s.kcal], ['cafeina', s.cafeina]]) {
      const d = $(`[data-${k}]`), de = { v: +d.textContent || 0 }; gsap.killTweensOf(d);
      if (seco || REDUZIDO) d.textContent = v; else gsap.to(de, { v, duration: 0.8, ease: 'power2.out', onUpdate: () => { d.textContent = Math.round(de.v); } });
    }
    $$('[data-sabor]').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    if (!seco && !REDUZIDO) gsap.fromTo($$('.corte span', nome), { yPercent: 105 }, { yPercent: 0, duration: 0.95, ease: 'expo.out', stagger: 0.07, delay: 0.12 });
  }
  function escolhe(i) {
    if (i === atual) return; const s = SABORES[i];
    palco?.trocaSabor(i); if (!palco) { estado.sabor = i; $('.reserva img').src = `./img/lata-${s.id}.webp`; }
    gsap.to(painel, { backgroundColor: s.fundo, duration: REDUZIDO ? 0 : 0.8, ease: 'power2.inOut' });
    escreve(i);
  }
  escreve(estado.sabor, true); painel.style.backgroundColor = SABORES[estado.sabor].fundo;
  document.fonts?.load('100px Nove').then(ajusta); addEventListener('resize', ajusta);

  $$('[data-sabor]').forEach((b) => b.addEventListener('click', () => escolhe(+b.dataset.sabor)));
  $$('[data-escolhe]').forEach((b) => {
    const i = +b.dataset.escolhe;
    b.addEventListener('click', () => { escolhe(i); vaiPara('sabores'); });
    for (const [ev, v] of [['pointerenter', 1], ['focus', 1], ['pointerleave', 0], ['blur', 0]]) b.addEventListener(ev, () => palco?.foca(i, v));
  });
  addEventListener('keydown', (e) => {
    if (fase !== 'sabor' || e.target.closest('input,details')) return;
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) escolhe((atual + d + SABORES.length) % SABORES.length);
  });

  const vira = (f) => { if (f === fase) return; fase = f; el.classList.remove('em-hero', 'em-fila', 'em-sabor'); if (f) el.classList.add(`em-${f}`);
    if (f === 'sabor') ajusta(); if (f === 'sabor' && !REDUZIDO) gsap.fromTo($$('.corte span', nome), { yPercent: 105 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }); };

  const ficha = $('.sabor'), reserva = $('.reserva'); let saiu = -1;
  const solta = { x: 0, y: 0 }; let cheio = 0;
  const pinta = (p, olho) => {
    if (!REDUZIDO && p < MARCOS.palavras + 0.1) { const t = performance.now() / 1000; solta.x += ((tela.temMouse ? tela.px - 0.5 : 0) * -34 - solta.x) * 0.07; solta.y += ((tela.temMouse ? tela.py - 0.5 : 0) * -20 - solta.y) * 0.07; dane.style.translate = `${solta.x.toFixed(1)}px ${(solta.y + Math.sin(t * 1.1) * 6).toFixed(1)}px`; se.style.translate = `${(solta.x * 1.5).toFixed(1)}px ${(solta.y * 1.5 + Math.sin(t * 1.1 + 1.4) * 8).toFixed(1)}px`; }
    // a descida: o nome e a ficha sobem com a página, cada um no seu passo
    const sai = REDUZIDO ? 0 : faixa(p, MARCOS.fim, MARCOS.fim + 1);
    if (sai !== saiu) { saiu = sai; nome.style.translate = `0 ${(-sai * 0.8 * tela.h).toFixed(1)}px`; ficha.style.translate = `0 ${(-sai * 0.5 * tela.h).toFixed(1)}px`; if (tela.w < 768) ficha.style.opacity = sai ? (1 - Math.min(1, sai * 5)).toFixed(3) : ''; if (!palco) reserva.style.translate = `0 ${(sai * 0.9 * tela.h).toFixed(1)}px`; }
    const some = io(faixa(p, 0.04, MARCOS.palavras));
    // cada lado some por inteiro atrás da lata; no celular, sobe e desce
    if (emPe()) { dane.style.transform = `translate3d(${-108 * Math.max(some, entrada.v)}%,0,0)`; se.style.transform = `translate3d(${118 * Math.max(some, entrada.v)}%,0,0)`; }
    else { const w = tela.w * 0.66 * Math.max(some, entrada.v); dane.style.transform = `translate3d(${w}px,${-w * 0.17}px,0)`; se.style.transform = `translate3d(${-w * 0.62}px,${w * 0.1}px,0)`; }
    const abre = faixa(p, MARCOS.junta + 0.12, MARCOS.sabor - 0.02), r = (abre * abre * (3 - 2 * abre)) * 1.32;
// um círculo pronto que só cresce: a placa amplia, nada é repintado
    const g = 2 * r * Math.hypot(tela.w, tela.h) / Math.max(tela.w, tela.h);
    if (abre < 1 || g !== cheio) painel.style.transform = `translate3d(${(olho[0] * tela.w).toFixed(1)}px,${(olho[1] * tela.h).toFixed(1)}px,0) scale(${g.toFixed(4)})`;
    cheio = abre >= 1 ? g : 0;
    vira(p < 0.16 ? 'hero' : p > MARCOS.fila - 0.12 && p < MARCOS.junta - 0.03 ? 'fila' : p > MARCOS.sabor - 0.18 ? 'sabor' : '');
    const cor = p > MARCOS.sabor - 0.25 ? SABORES[atual].letra : '#ffffff'; if (topo.dataset.cena !== cor) topo.dataset.cena = cor;
  };
  if (palco) palco.aCada((p, l) => pinta(p, palco.olhoNaTela(l)));
  else aCadaQuadro(() => { estado.p = tela.y / tela.h; if (estado.p < 5) pinta(estado.p, [0.5, 0.5]); });
  return { entra() { if (!REDUZIDO) gsap.to(entrada, { v: 0, duration: 1.7, delay: 0.55, ease: 'expo.out' }); }, escolhe };
}
