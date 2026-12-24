// Navegação: a rolagem é solta; só os links levam a página ao começo de uma seção.
import { lenis, tela } from './rolagem.js';
import { $$, clamp, REDUZIDO } from './util.js';

const curva = (t) => t * t * t * (10 + t * (6 * t - 15));
export function vaiPara(alvo) {
  const el = typeof alvo === 'string' ? document.getElementById(alvo) : alvo; if (!el) return;
  const cap = el.closest('[data-chegada]') ?? el, y = Math.round(cap.getBoundingClientRect().top + scrollY);
  if (!lenis) { scrollTo({ top: y, behavior: 'instant' }); return; }
  lenis.scrollTo(y, { duration: clamp(0.8 + 0.2 * Math.abs(y - scrollY) / tela.h, 0.9, 2.2), easing: curva, force: true });
}
export function ligaNavega(aoIr = () => {}) {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href').slice(1), el = document.getElementById(id); if (!el) return;
    e.preventDefault(); aoIr(); vaiPara(el);
    if (a.classList.contains('pula')) { el.tabIndex = -1; el.focus({ preventScroll: true }); }
  });
}
/** a altura de cada seção presa vai para --alto: a mais alta que a tela para com o pé alinhado ao pé dela */
export function ligaCapitulos() {
  if (REDUZIDO) return;
  const ro = new ResizeObserver((es) => { for (const e of es) e.target.style.setProperty('--alto', `${e.target.offsetHeight}px`); });
  $$('.capitulo > section').forEach((el) => ro.observe(el));
}
