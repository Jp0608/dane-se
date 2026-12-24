// As seções depois da cena: entradas, carimbo, trilho, texto que acende, paralaxe, contagem, topo e menu.
import { gsap } from 'gsap';
import { SABORES } from '../config.js';
import { aCadaQuadro, lenis, lugar, tela } from './rolagem.js';
import { $, $$, amortece, clamp, estreito, largura100, REDUZIDO } from './util.js';

export function ligaEntradas() {
  if (REDUZIDO) return;
  const io = new IntersectionObserver((es) => {
    es.filter((e) => e.isIntersecting).forEach((e, i) => { e.target.style.setProperty('--o', i); e.target.classList.add('dentro-da-tela'); io.unobserve(e.target); });
  }, { rootMargin: '0px 0px -10% 0px' });
  $$('[data-entra]').forEach((el) => io.observe(el));
}

export function ligaManda() {
  const cartaz = $('.cartaz'), motivo = $('[data-cartaz]'), carimbo = $('.cartaz__carimbo'), campo = $('#motivo'); let vez = 2;
  const ajusta = () => { const p = motivo.parentElement; p.style.fontSize = `${clamp(100 * p.clientWidth / largura100(motivo.textContent), 18, tela.h * 0.2)}px`; };
  function manda(t) {
    t = t.trim().replace(/[?.!]+$/, ''); if (!t) { campo.focus(); return; }
    vez = (vez + 1) % SABORES.length; const s = SABORES[vez];
    motivo.textContent = `${t}?`; cartaz.style.setProperty('--f', s.fundo); cartaz.style.setProperty('--l', s.letra); ajusta();
    if (REDUZIDO) return;
    gsap.killTweensOf([motivo, carimbo, cartaz]);
    gsap.timeline()
      .fromTo(motivo, { yPercent: 60, opacity: 0, rotate: 5 }, { yPercent: 0, opacity: 1, rotate: 0, duration: 0.5, ease: 'expo.out' }, 0)
      .fromTo(carimbo, { scale: 2.4, opacity: 0, rotate: -14 }, { scale: 1, opacity: 1, rotate: 0, duration: 0.32, ease: 'power4.in' }, 0.32)
      .fromTo(cartaz, { x: 0, y: 0 }, { keyframes: { x: [0, -12, 9, -6, 3, 0], y: [0, 9, -7, 4, -2, 0] }, duration: 0.42, ease: 'none' }, 0.64)
      .fromTo(motivo, { scaleY: 1 }, { keyframes: { scaleY: [1, 0.72, 1.06, 1] }, duration: 0.45, ease: 'none' }, 0.64);
  }
  // sozinho, o cartaz vai carimbando as sugestões; para de vez no primeiro toque da pessoa
  const cartazDela = $('.manda'), motivos = $$('[data-motivo]').map((b) => b.dataset.motivo); let roda = null, qual = 0;
  const larga = () => { clearInterval(roda); roda = -1; cartaz.setAttribute('aria-live', 'polite'); };
  for (const ev of ['pointerdown', 'focusin']) cartazDela.addEventListener(ev, larga);
  $('.manda__form').addEventListener('submit', (e) => { e.preventDefault(); larga(); manda(campo.value); });
  $$('[data-motivo]').forEach((b) => b.addEventListener('click', () => { larga(); manda(b.dataset.motivo); }));
  ajusta(); document.fonts?.load('60px Nove').then(ajusta); addEventListener('resize', ajusta);
  if (!REDUZIDO) new IntersectionObserver((es) => {
    if (roda === -1) return; clearInterval(roda);
    if (es[0].isIntersecting) { cartaz.setAttribute('aria-live', 'off'); const vai = () => manda(motivos[qual++ % motivos.length]); vai(); roda = setInterval(vai, 2400); }
  }, { threshold: 0.45 }).observe(cartaz);
}

export function ligaTrilho() {
  const s = $('.dentro'), trilho = $('.trilho'); let sobra = 0, x = 0;
  const mede = () => { sobra = Math.max(0, trilho.scrollWidth - innerWidth); s.style.setProperty('--sobra', `${sobra}px`); };
  mede(); new ResizeObserver(mede).observe(trilho); addEventListener('resize', mede);
  const r = lugar(s);
  aCadaQuadro((t, dt) => {
    if (r.top > tela.h || r.bottom < 0) return;
    const alvo = clamp(-r.top, 0, sobra); x = REDUZIDO || Math.abs(alvo - x) > tela.w * 1.5 ? alvo : amortece(x, alvo, 11, dt);
    tela.trilho = x; trilho.style.transform = `translate3d(${-x.toFixed(1)}px,0,0)`;
  });
  // foco pelo teclado não se aplica (não há links no trilho); as barras crescem quando chegam
  if (!REDUZIDO) new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); $('.duelo').classList.add('cresceu'); $$('.duelo b').forEach((b) => { const alvo = +b.textContent, v = { n: 0 }; gsap.to(v, { n: alvo, duration: 1.5, ease: 'power3.out', onUpdate: () => { b.textContent = Math.round(v.n); } }); }); } }, { threshold: 0.35 }).observe($('.duelo'));
}

export function ligaTextos() {
  if (REDUZIDO) return;
  $$('[data-acende]').forEach((p) => {
    p.innerHTML = p.textContent.split(' ').map((w) => `<span class="palavra">${w}</span>`).join(' ');
    const ps = $$('.palavra', p);
    new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); ps.forEach((w, i) => setTimeout(() => w.classList.add('acesa'), 200 + i * 45)); } }, { threshold: 0.5 }).observe(p);
  });
  $$('[data-soma]').forEach((b) => { const v = { n: 0 }, alvo = +b.dataset.soma;
    new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); gsap.to(v, { n: alvo, duration: 2, ease: 'power3.out', onUpdate: () => { b.textContent = Math.round(v.n); } }); } }, { threshold: 0.4 }).observe(b); });
  const pics = $$('[data-paralaxe]').map((el) => ({ el, sec: lugar(el.closest('.capitulo')) }));
  aCadaQuadro(() => { for (const { el, sec } of pics) { const t = sec.top; if (t > tela.h || t < -tela.h * 1.5) continue; el.style.translate = `0 ${(clamp(t / tela.h, -0.3, 1) * 90).toFixed(1)}px`; } });
}

export function ligaTopo() {
  const topo = $('.topo'), menu = $('.menu'), botao = $('.topo__menu');
  const claras = $$('.manda, .loja, .mar, .perguntas'), escuras = $$('.cena, .dentro, .sobre, .revenda, .rodape');
  const todas = [...claras.map((e) => [e, 1]), ...escuras.map((e) => [e, 0])].map(([e, c]) => ({ e, c, l: lugar(e.closest('[data-chegada]') ?? e) }));
  todas.sort((a, b) => (a.e.compareDocumentPosition(b.e) & 4 ? -1 : 1));
  let ult = 0;
  aCadaQuadro(() => {
    // a última seção na ordem do documento que passa embaixo do topo é a que está na frente
    let claro = false; const y = 40;
    for (const s of todas) if (s.l.top <= y) claro = s.e.classList.contains('cena') ? topo.dataset.cena === '#141314' : !!s.c;
    if (menu.classList.contains('aberto')) claro = true;
    topo.classList.toggle('claro', claro);
    const d = tela.y - ult; if (Math.abs(d) > 6) { topo.classList.toggle('escondido', d > 0 && tela.y > tela.h * 0.6 && !menu.classList.contains('aberto') && (estreito() || tela.y > tela.h * 3.2)); ult = tela.y; }
  });
  const abre = (sim) => { if (sim) menu.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.toggle('aberto', sim)));
    botao.setAttribute('aria-expanded', sim); botao.textContent = sim ? 'Fechar' : 'Menu'; if (sim) lenis?.stop(); else { lenis?.start(); setTimeout(() => { if (botao.getAttribute('aria-expanded') === 'false') menu.hidden = true; }, 650); } };
  botao.addEventListener('click', () => abre(botao.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { abre(false); botao.focus(); } });
  return { fecha: () => { if (!menu.hidden) abre(false); } };
}
