// Rodapé: o nome gigante em branco e gotas da bebida por cima dele, que refratam as letras e fogem do cursor.
import { aCadaQuadro, naTela } from '../motion/rolagem.js';
import { clamp, dpr, REDUZIDO } from '../motion/util.js';
import { quadroGL } from './quadro-gl.js';

// [x, y, raio] em fração da largura do letreiro, a partir do canto dele; cada gota é um núcleo e duas partes soltas.
// A última escorre dentro da barriga do ç, acima do corte do pé da página (o letreiro desce além do fim do site).
const GOTAS = [[0.135, 0.052, 0.036], [0.335, 0.118, 0.026], [0.545, 0.03, 0.02], [0.652, 0.102, 0.03], [0.905, 0.066, 0.04]];
const NB = GOTAS.length * 3 + 1;

const FRAG = /* glsl */`
in vec2 uv; out vec4 cor;
uniform vec2 uTam; uniform vec2 uLetraO; uniform vec2 uLetraT; uniform float uEsc; uniform sampler2D tLetra; uniform vec4 uB[${NB}]; uniform float uT;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec2 h22(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ return .5 * n2(p) + .3 * n2(p * 2.03 + 3.1) + .2 * n2(p * 4.07 - 1.7); }
float suaveMin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * h * k / 6.; }
float mapa(vec3 p){ float d = 1e5; for (int i = 0; i < ${NB}; i++) { vec4 b = uB[i]; if (b.z < .5) continue; d = suaveMin(d, length(p - vec3(b.xy, 0.)) - b.z, 24. * uEsc + b.z * .42); } return d; }
float plano(vec2 p){ return mapa(vec3(p, 0.)); }
vec3 normal(vec3 p){ float e = 1.2 * uEsc; return normalize(vec3(mapa(p+vec3(e,0,0))-mapa(p-vec3(e,0,0)), mapa(p+vec3(0,e,0))-mapa(p-vec3(0,e,0)), mapa(p+vec3(0,0,e))-mapa(p-vec3(0,0,e)))); }
// o letreiro branco, em cor já multiplicada pelo alfa
vec4 letra(vec2 px){ vec2 q = (px - uLetraO) / uLetraT; if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return vec4(0.); return texture(tLetra, q); }
vec3 mata(vec2 px, bool brilho){ return vec3(.043, .039, .043); }
vec3 ceu(vec3 d){
  // o que a gota reflete: a clareira fria no alto à esquerda e um recorte de luz à direita
  vec2 j = (d.xy - vec2(-.60, -.50)) / vec2(.20, .24);
  float jan = 1. - smoothstep(.82, 1.06, pow(pow(abs(j.x), 3.2) + pow(abs(j.y), 3.2), 1. / 3.2));
  float dir = smoothstep(.60, .84, d.x) * (1. - smoothstep(.30, .62, abs(d.y - .05)));
  return vec3(.86, .93, 1.) * (jan * .95 + dir * .3 + .06 * smoothstep(.2, -.8, d.y));
}
void main(){
  vec2 px = vec2(uv.x, 1. - uv.y) * uTam;
  vec4 l = letra(px);
  vec3 c = mata(px, true) * (1. - l.a) + l.rgb;
  float d0 = plano(px);
  // luz âmbar que a gota joga na mata e nas letras
  float ds = plano(px - vec2(10., 16.) * uEsc);
  c += vec3(.94, .05, .48) * .16 * smoothstep(26. * uEsc, -30. * uEsc, ds) * (1. - smoothstep(-2. * uEsc, 2. * uEsc, -d0));
  if (d0 < 2. * uEsc) {
    float z = 0., R = 120. * uEsc; vec3 ro = vec3(px, R); bool bateu = false;
    for (int i = 0; i < 40; i++) { float d = mapa(ro); if (d < .25 * uEsc) { bateu = true; break; } ro.z -= d * .92; if (ro.z < -4.) break; }
    if (bateu) {
      vec3 n = normal(ro); vec3 v = vec3(0, 0, 1); z = max(ro.z, 0.);
      float nv = clamp(dot(n, v), 0., 1.);
      float fres = .04 + .96 * pow(1. - nv, 3.6);
      // atravessa a gota: entra pela frente, sai por trás e cai na mata (um canal por desvio nas letras: o arco-íris da borda)
      float gr = 2. * z;
      vec2 base = -n.xy * z * 1.42 - n.xy * (1. - nv) * 26. * uEsc;
      vec4 lr = letra(px + base * .965), lg = letra(px + base), lb = letra(px + base * 1.04);
      vec3 atras = vec3(lr.r, lg.g, lb.b) * .9 + mata(px + base, false) * (1. - vec3(lr.a, lg.a, lb.a));
      vec3 absorve = exp(-(gr / (uEsc * 120.)) * vec3(.12, 2.6, 1.05) - vec3(.02, .7, .3));
      vec3 cg = atras * absorve * 1.25;
      // na mata escura quase não vem luz de trás: o corpo do chá acende âmbar, mais no meio (onde o vidro é mais fundo)
      cg += vec3(.8, .03, .38) * (.16 + .2 * smoothstep(.2, .95, nv)) * (1. - .6 * lg.a);
      // fundo da gota acende do lado oposto à luz
      float caus = pow(clamp(dot(normalize(vec3(n.xy, .35)), normalize(vec3(.55, .72, .42))), 0., 1.), 3.2);
      cg += vec3(1., .25, .62) * caus * .42 * (1. - .75 * lg.a);
      cg *= mix(.42, 1., smoothstep(.0, .46, nv));
      vec3 r = reflect(-v, n);
      cg += ceu(r) * (.3 + fres);
      float sp = pow(max(0., dot(r, normalize(vec3(.46, .58, .66)))), 60.); cg += vec3(1., .85, .95) * sp * .5;
      cg += vec3(.86, .93, .9) * fres * .14;
      c = mix(c, cg, smoothstep(1.2 * uEsc, -1.2 * uEsc, d0));
    }
  }
  cor = vec4(c + (h2(px + fract(uT)) - .5) / 255., 1.);
}`;

// vezes no meio de uma rolagem
const bitmap = (src) => fetch(src).then((r) => r.blob()).then((b) => createImageBitmap(b, { premultiplyAlpha: 'none', imageOrientation: 'none' }));

export async function criaGotas(rodape) {
  const canvas = rodape.querySelector('.rodape__fundo'), nome = rodape.querySelector('.rodape__nome'), svg = nome.querySelector('svg');
  let q; try { q = await quadroGL(canvas, FRAG); } catch (e) { console.error(e); return null; }
  if (!q) return null;
  // a textura do letreiro tem o tamanho do canvas (um pixel para um): sem mipmap, que na borda da caixa escolhia o nível borrado
  const tex = q.textura('tLetra', { premult: true });
  const caminho = new Path2D(svg.querySelector('path').getAttribute('d')), vb = svg.viewBox.baseVal;
  let W = 0, H = 0, k = 1, LO = [0, 0], LT = [1, 1], ativo = false, feita = '', desenho = null;
  const bolas = []; const unif = new Float32Array(NB * 4);
  const rato = { x: -1e4, y: -1e4, vx: 0, vy: 0, dentro: 0, px: 0, py: 0 };

  // o letreiro em branco, do mesmo desenho do SVG do rodapé
  function desenha(w, h, esc) {
    const chave = `${w}x${h}`; if (chave === feita) return; feita = chave;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.setTransform(esc, 0, 0, esc, 0, 0); g.fillStyle = '#fff'; g.fill(caminho, 'evenodd');
    tex.imagem(c); desenho = c;
  }

  function monta() {
    const r = canvas.getBoundingClientRect(), s = svg.getBoundingClientRect(); if (!r.width) return;
    k = dpr(1.5); W = r.width; H = r.height; q.tamanho(Math.round(W * k), Math.round(H * k));
    const u = s.width / vb.width;
    LO = [s.left - r.left, s.top - r.top]; LT = [s.width, s.height];
    desenha(Math.round(LT[0] * k), Math.round(LT[1] * k), u * k);
    bolas.length = 0;
    for (const [x, y, raio] of GOTAS) {
      const hx = LO[0] + x * s.width, hy = LO[1] + y * s.width, R = raio * s.width;
      bolas.push({ hx, hy, x: hx, y: hy, vx: 0, vy: 0, r: R, solto: 0.16, mola: 70 }, { hx, hy, x: hx, y: hy, vx: 0, vy: 0, r: R * 0.74, solto: 1, mola: 17 }, { hx, hy, x: hx, y: hy, vx: 0, vy: 0, r: R * 0.56, solto: 1.5, mola: 11 });
    }
  }
  monta(); nome.classList.add('vivo'); rodape.classList.add('vivo'); addEventListener('resize', monta);
  const leva = (e) => { const r = canvas.getBoundingClientRect(); rato.x = e.clientX - r.left; rato.y = e.clientY - r.top; };
  addEventListener('pointermove', (e) => { if (ativo) leva(e); }, { passive: true });
  addEventListener('pointerdown', (e) => { if (ativo) { leva(e); rato.px = rato.x; rato.py = rato.y; } }, { passive: true });
  naTela(rodape, () => { ativo = true; monta(); }, () => { ativo = false; }, '0%');

  aCadaQuadro((t, dt) => {
    if (!ativo || !W) return;
    const mvx = clamp((rato.x - rato.px) / Math.max(dt, 0.008), -1600, 1600), mvy = clamp((rato.y - rato.py) / Math.max(dt, 0.008), -1600, 1600);
    rato.vx += (mvx - rato.vx) * 0.35; rato.vy += (mvy - rato.vy) * 0.35; rato.px = rato.x; rato.py = rato.y;
    let perto = 1e9;
    const passos = 2, h = dt / passos;
    for (let s = 0; s < passos; s++) for (const b of bolas) {
      const dx2 = rato.x - b.x, dy2 = rato.y - b.y, d = Math.hypot(dx2, dy2), alcanceRato = b.r * 1.35 + 62 * (W / 1290);
      if (d < alcanceRato) { const f = (1 - d / alcanceRato) * b.solto; b.vx += (rato.vx * 5.2 + dx2 * 34) * f * h; b.vy += (rato.vy * 5.2 + dy2 * 34) * f * h; }
      const resp = REDUZIDO ? 0 : Math.sin(t * 0.8 + b.hx) * 1.2 * (b.solto > 0.5 ? 1 : 0);
      b.vx += (b.hx + resp - b.x) * b.mola * h; b.vy += (b.hy + resp * 1.4 - b.y) * b.mola * h;
      const at = Math.exp(-(b.solto > 0.5 ? 4.1 : 7.5) * h); b.vx *= at; b.vy *= at; b.x += b.vx * h; b.y += b.vy * h;
    }
    bolas.forEach((b, i) => { perto = Math.min(perto, Math.hypot(rato.x - b.x, rato.y - b.y) - b.r); unif.set([b.x * k, b.y * k, b.r * k, 0], i * 4); });
    const alvo = clamp(1 - perto / (54 * W / 1290)); rato.dentro += (alvo - rato.dentro) * (1 - Math.exp(-9 * dt));
    unif.set([rato.x * k, rato.y * k, rato.dentro * 25 * (W / 1290) * k, 0], bolas.length * 4);
    q.u2('uTam', canvas.width, canvas.height); q.u2('uLetraO', LO[0] * k, LO[1] * k); q.u2('uLetraT', LT[0] * k, LT[1] * k);
    q.u1('uEsc', k * Math.max(0.42, W / 1290)); q.u1('uT', REDUZIDO ? 6 : t % 600); q.u4v('uB', unif);
    q.desenha();
  });
  return { bolas, rato, get textura() { return desenho; } };
}
