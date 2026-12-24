import { lenis } from './motion/rolagem.js';
import { $, $$ } from './motion/util.js';
import { abertura } from './motion/abertura.js';
import { ligaCapitulos, ligaNavega } from './motion/navega.js';
import { ligaEntradas, ligaManda, ligaTextos, ligaTopo, ligaTrilho } from './motion/secoes.js';
import { ligaVida, parteTitulos } from './motion/vida.js';
import { ligaCena } from './motion/cena.js';

// a pessoa manda no movimento: a escolha fica guardada e vale mais que o ajuste do sistema
$$('[data-movimento]').forEach((b) => b.addEventListener('click', () => {
  try { localStorage.setItem('danese-movimento', b.dataset.movimento); } catch { /* sem armazenamento, nada muda */ }
  scrollTo(0, 0); location.reload();
}));

// o 3D vem num arquivo à parte: textos, fontes e abertura aparecem antes dele
const criaPalco = (...a) => import('./gl/palco.js').then((m) => m.criaPalco(...a));
const abre = abertura(), topo = ligaTopo();
lenis?.stop();
parteTitulos(); ligaCapitulos(); ligaNavega(topo.fecha); ligaManda(); ligaTrilho(); ligaVida(); ligaTextos();

let palco = null;
try { palco = await criaPalco($('.palco__canvas'), abre.progresso); } catch (e) { console.error(e); }
if (!palco) document.documentElement.classList.add('sem-3d');
const cena = ligaCena(palco);
await Promise.all([document.fonts?.load('60px Nove'), document.fonts?.load('500 20px Saira')]);
// aquece: a fila e o painel do sabor são desenhados uma vez atrás da abertura, para a primeira vez não travar a rolagem
const raiz = document.documentElement.classList; raiz.add('aquece');
await Promise.race([new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 90)))), new Promise((ok) => setTimeout(ok, 700))]);
raiz.remove('aquece');
abre.acaba(() => { lenis?.start(); palco?.entra(); cena.entra(); ligaEntradas(); });

// as gotas do rodapé ficam prontas quando a página sossega, ou antes, se alguém correr até o fim
let temGotas = false;
const gotas = () => { if (temGotas) return; temGotas = true; import('./gl/gotas.js').then((m) => m.criaGotas($('.rodape'))); };
setTimeout(() => (window.requestIdleCallback ?? setTimeout)(gotas), 6000);
new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); gotas(); } }, { rootMargin: '150% 0px' }).observe($('.rodape'));
