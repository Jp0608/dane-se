// Abertura: o olho da lata abre conforme o site carrega e cresce até virar a tela.
import { gsap } from 'gsap';
import { $, REDUZIDO } from './util.js';
const MINIMO = 0.7;
export function abertura() {
  const el = $('.abertura'), olho = $('.abertura__olho'), conta = $('[data-conta]'), v = { p: 0 }, t0 = performance.now();
  const pinta = () => { conta.textContent = Math.round(v.p * 100); olho.style.setProperty('--abre', `${1.2 + v.p * 24}%`); };
  const vai = (p, d = 0.8) => gsap.to(v, { p: Math.max(v.p, p), duration: d, ease: 'power2.out', onUpdate: pinta, overwrite: true });
  return {
    progresso: (p) => vai(p * 0.92),
    async acaba(aoSubir) {
      if (!REDUZIDO) { const falta = MINIMO - (performance.now() - t0) / 1000; // numa aba escondida o relógio da animação quase para: o tempo real garante que a abertura acabe
        const d = Math.max(0.3, falta); await Promise.race([vai(1, d), new Promise((r) => setTimeout(r, d * 1000 + 500))]); }
      document.documentElement.classList.remove('abrindo'); aoSubir();
      if (REDUZIDO) return el.remove();
      gsap.timeline({ onComplete: () => el.remove() })
        .to(conta.parentElement, { yPercent: 130, duration: 0.45, ease: 'power3.in' }, 0)
        .to(olho, { '--abre': '0%', duration: 0.42, ease: 'power3.in' }, 0)
        .to(el, { opacity: 0, duration: 0.3 }, 0.4);
    },
  };
}
