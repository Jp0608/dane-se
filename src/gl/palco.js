// O palco da cena: um canvas transparente preso por cima da hero, da fila e dos sabores. Em telas de rolagem (p):
//   0 a 0,9    a lata do meio, com o nome da marca saindo de trás dela
//   0,5 a 1,7  as outras quatro nascem da água preta
//   2,3 a 3,1  a escolhida vem para a frente e a cor do sabor sai do olho dela
//   até FIM    o painel do sabor fica preso; depois a próxima seção sobe por cima
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { gsap } from 'gsap';
import { aCadaQuadro, tela } from '../motion/rolagem.js';
import { $, amortece, clamp, dpr, estreito, faixa, lerp, REDUZIDO, suave } from '../motion/util.js';
import { SABORES } from '../config.js';
import { MARCOS, MEIO, estado } from '../marcos.js';
import { estudio } from './estudio.js';
import { orvalho } from './orvalho.js';
import { montaLata } from './lata.js';
import { agua } from './agua.js';
import { respingo } from './respingo.js';

const V = 2.9;                    // altura visível no plano das latas, em unidades (a lata tem 2)
const FOV = 22, SEGUE = 9;        // SEGUE: o quanto o palco persegue a rolagem
const DISTANCIA = V / 2 / Math.tan((FOV / 2) * Math.PI / 180);
const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const saida = (t) => 1 - (1 - t) ** 4;

// a composição de cada formato: posições em fração da tela, tamanho em fração da altura
function medidas() {
  const a = tela.w / tela.h;
  if (estreito() || a < 0.85) return { hero: { x: 0.29, h: 0.5, pe: 0.78, espelho: 0.35 }, fila: { h: Math.min(0.3, 0.62 * a), passo: 0.168, pe: 0.66, zig: 0.55 }, sabor: { x: 0.5, y: 0.45, h: 0.5 }, tomba: 0.1 };
  return { hero: { x: 0.592, h: 0.75, pe: 0.93 }, fila: { h: Math.min(0.54, 0.41 * a), passo: 0.168, pe: 0.79, zig: 0 }, sabor: { x: 0.5, y: 0.53, h: 0.76 }, tomba: 0.13 };
}

export async function criaPalco(canvas, progresso = () => {}) {
  let r;
  try { r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
  const fino = estreito();
  r.setPixelRatio(dpr(fino ? 1.75 : 1.5)); r.setClearColor(0, 0); r.localClippingEnabled = true;
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.12;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60); cam.position.z = DISTANCIA;

  const man = new THREE.LoadingManager(); man.onProgress = (_, a, b) => progresso(a / b);
  const tex = new THREE.TextureLoader(man), grande = document.documentElement.dataset.rotulo === '2k', suf = grande ? '' : '-m', maxA = Math.min(8, r.capabilities.getMaxAnisotropy());
  // rede ruim: um arquivo que falha tenta mais duas vezes antes de o site cair para as fotos
  const insiste = (f, n = 2) => f().catch((e) => { if (!n) throw e; return new Promise((ok) => setTimeout(ok, 500)).then(() => insiste(f, n - 1)); });
  const carrega = (s) => tex.loadAsync(`./3d/rotulo-${s.id}${suf}.webp`).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.wrapS = THREE.RepeatWrapping; t.anisotropy = maxA; return t; });
  const gl = new GLTFLoader(man).setMeshoptDecoder(MeshoptDecoder);
  // a abertura só espera a lata que aparece nela; os outros rótulos chegam depois, um por vez
  const rotulos = SABORES.map(() => null), chegada = [];
  const [gltf, doMeio] = await Promise.all([insiste(() => gl.loadAsync('./3d/lata-ref.glb')), insiste(() => carrega(SABORES[MEIO]))]);
  rotulos[MEIO] = doMeio;

  const env = estudio(r), gotas = orvalho(r, { largura: grande ? 2048 : 1024, quantas: 0.8 });
  const latas = SABORES.map((s, i) => {
    const l = montaLata(gltf, { env, gotas, tampa: s.tampa });
    l.u.tA.value = l.u.tB.value = rotulos[i] ?? doMeio; cena.add(l.base); return l;
  });
  const chao = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  latas.forEach((l) => l.base.traverse((o) => { if (o.isMesh) o.material.clippingPlanes = [chao]; }));
  const lago = agua({ resolucao: fino ? 0.35 : 0.5 }); cena.add(lago.malha);
  const gotasVoam = respingo(); gotasVoam.malha.material.envMap = env; cena.add(gotasVoam.malha);

  let M = medidas(), W = 0, H = 0, aspecto = 1;
  function tamanho() { W = tela.w; H = tela.h; M = medidas(); aspecto = W / H; r.setSize(W, H, false); cam.aspect = aspecto; cam.updateProjectionMatrix(); }
  tamanho();
  let largura = innerWidth;
  addEventListener('resize', () => { if (matchMedia('(hover: none)').matches && innerWidth === largura) return; largura = innerWidth; requestAnimationFrame(tamanho); });
  const X = (f) => (f - 0.5) * V * aspecto, Y = (f) => (0.5 - f) * V;

  // tudo sobe para a placa de vídeo embaixo da abertura
  r.initTexture(doMeio);
  await r.compileAsync(cena, cam).catch(() => {});
  let vez = new Promise((ok) => setTimeout(ok, 1200));
  SABORES.forEach((s, i) => {
    if (i === MEIO) { chegada[i] = Promise.resolve(); return; }
    chegada[i] = vez = vez.then(() => insiste(() => carrega(s))).then((t) => { r.initTexture(t); rotulos[i] = t; latas[i].u.tA.value = latas[i].u.tB.value = t; }).catch(() => {});
  });

  // girar com o dedo ou com o mouse
  const arrasto = { extra: 0, vel: 0, x: 0, ativo: false };
  const area = canvas.parentElement;
  area.addEventListener('pointerdown', (e) => { if (e.target.closest('a,button,input')) return; arrasto.ativo = true; arrasto.x = e.clientX; });
  addEventListener('pointermove', (e) => { if (!arrasto.ativo) return; const d = e.clientX - arrasto.x; arrasto.x = e.clientX; arrasto.vel = d * 0.011; arrasto.extra += arrasto.vel; }, { passive: true });
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { arrasto.ativo = false; });

  // a entrada: a lata sobe da água quando a abertura acaba
  const entrada = { v: REDUZIDO ? 1 : 0 };
  const olho = { x: 0, y: 0 }, troca = { v: 0 }, pulo = { v: 0 };
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ponto = new THREE.Vector3();
  let ultimaOnda = 0, tempo = 0, marola = 0, proximoGiro = 0; const volta360 = { v: 0 }; const nasceu = [0, 0, 0, 0, 0];

  let pedido = MEIO;
  function trocaSabor(i, seco = false) {
    pedido = i; if (!rotulos[i]) { chegada[i].then(() => { if (pedido === i && rotulos[i]) trocaSabor(i, seco); }); return; }
    const u = latas[MEIO].u; if (i === estado.sabor && !troca.anda) return;
    gsap.killTweensOf(troca);
    u.tA.value = rotulos[estado.sabor]; u.tB.value = rotulos[i]; estado.sabor = i; troca.v = 0; troca.anda = true;
    const fimT = () => { u.tA.value = rotulos[i]; u.uTroca.value = 0; troca.v = 0; troca.anda = false; };
    if (REDUZIDO || seco) return fimT();
    gsap.to(troca, { v: 1, duration: 0.95, ease: 'power2.inOut', onUpdate: () => { u.uTroca.value = troca.v; }, onComplete: fimT });
    gotasVoam.joga(latas[MEIO].base.position.x, latas[MEIO].base.position.y - 0.2, 0.1, 46, 1.35, 0.42);
    gsap.fromTo(pulo, { v: 0 }, { v: 1, duration: 1.15, ease: 'power3.inOut', onComplete: () => { pulo.v = 0; } });
  }

  // placa ocupada ou fraca: se os quadros atrasam, o 3D perde resolução em vez de engasgar
  const prCheio = r.getPixelRatio(), prMin = Math.min(prCheio, 0.62); let pr = prCheio, soma = 0, conta = 0, folga = 0, subidas = 0, antes = performance.now();
  const muda = (v) => { pr = v; r.setPixelRatio(pr); r.setSize(W, H, false); lago.calma(pr < prCheio * 0.8); };
  function alivia() {
    const agora = performance.now(), ms = agora - antes; antes = agora;
    if (ms > 160 || document.hidden) { soma = conta = 0; return; }
    soma += ms; if (++conta < 24) return;
    const m = soma / conta;
    if (m > 19.5 && pr > prMin) { muda(Math.max(prMin, pr * (m > 30 ? 0.65 : 0.8))); folga = 0; }
    else if (m < 17.5 && pr < prCheio && subidas < 3 && ++folga > 12) { subidas++; folga = 0; muda(Math.min(prCheio, pr * 1.25)); }   // a placa folgou: devolve a nitidez
    soma = conta = 0;
  }

  function quadro(t, dt) {
    tempo = t; const alvo = tela.y / tela.h;
    estado.p = REDUZIDO ? alvo : amortece(estado.p, alvo, SEGUE, dt);
    if (Math.abs(estado.p - alvo) > 1.6) estado.p = alvo + Math.sign(estado.p - alvo) * 1.6;   // pulo por link: não assiste ao filme inteiro
    const p = estado.p, ativo = p < MARCOS.fim + 1.02; canvas.style.visibility = ativo ? '' : 'hidden';
    if (!ativo) { antes = performance.now(); return; }
    alivia();
    const paraFila = io(faixa(p, 0.3, 1.45)), paraSabor = io(faixa(p, MARCOS.junta, MARCOS.sabor));
    const peH = Y(M.hero.pe), peF = Y(M.fila.pe), chaoY = lerp(peH, peF, paraFila) - paraSabor * 1.4;
    chao.constant = paraSabor > 0.98 ? 99 : -chaoY; lago.malha.position.y = chaoY;
    const forca = 1 - faixa(paraSabor, 0, 0.35); lago.malha.visible = forca > 0.01; lago.u.uForca.value = forca * lerp(M.hero.espelho ?? 1, 1, paraFila); lago.u.uT.value = t;

    if (!arrasto.ativo) { arrasto.vel *= Math.exp(-3 * dt); arrasto.extra += arrasto.vel; const volta = Math.round(arrasto.extra / (Math.PI * 2)) * Math.PI * 2; if (Math.abs(arrasto.vel) < 0.01) arrasto.extra = amortece(arrasto.extra, volta, 2.2, dt); }
    const rx = tela.temMouse ? tela.px : 0.5 + Math.sin(t * 0.7) * 0.18, ry = tela.temMouse ? tela.py : 0.5 + Math.sin(t * 0.43) * 0.1;

    // parada também vive: boia, balança, solta marolas e, de tempos em tempos, dá uma volta inteira
    const calma = REDUZIDO ? 0 : saida(entrada.v), solo = calma * (1 - paraFila);
    const parada = !REDUZIDO && entrada.v >= 1 && !arrasto.ativo && (p < 0.12 || (p > MARCOS.sabor && p < MARCOS.fim && !troca.anda));
    if (!parada) proximoGiro = Math.max(proximoGiro, t + 2.6);
    else if (t > proximoGiro) { proximoGiro = t + 6.4; gsap.to(volta360, { v: Math.round(volta360.v) + 1, duration: 1.9, ease: 'power3.inOut' }); if (p < 0.12) { lago.onda(X(M.hero.x), 0.3, t, 1.2); gotasVoam.joga(X(M.hero.x), chaoY + 0.02, 0.1, 18, 0.7, M.hero.h * V * 0.2); } }
    if (calma && lago.malha.visible && t > marola) { marola = t + 1.7; const i = p < 0.3 ? MEIO : Math.floor(Math.random() * 5); if (latas[i].base.visible) lago.onda(latas[i].base.position.x, 0.25, t, 0.75); }
    gotasVoam.quadro(dt, chaoY);

    // a lata do meio
    const l = latas[MEIO], sH = M.hero.h * V / 2, sF = M.fila.h * V / 2, sS = M.sabor.h * V / 2;
    const s = lerp(lerp(sH, sF, paraFila), sS, paraSabor);
    const xm = lerp(lerp(X(M.hero.x), 0, paraFila), X(M.sabor.x), paraSabor);
    const chegou = saida(entrada.v), pePe = lerp(peH, peF, paraFila) + s;
    let ym = lerp(pePe, Y(M.sabor.y), paraSabor) - (1 - chegou) * s * 2.15;
    const flut = REDUZIDO ? 0 : Math.sin(t * 1.1) * 0.018 * paraSabor; ym += flut + Math.sin(pulo.v * Math.PI) * 0.2 + calma * (1 - paraSabor) * (Math.sin(t * 1.5) * 0.034 - 0.02);
    // a saída: enquanto a próxima seção sobe, a lata tomba, gira e mergulha atrás dela
    const cai = REDUZIDO ? 0 : faixa(p, MARCOS.fim, MARCOS.fim + 1), queda = cai ** 1.5; ym -= queda * V * 0.95;
    l.base.position.set(xm, ym, 0); l.base.scale.setScalar(s);
    l.base.rotation.set((ry - 0.5) * 0.12 * paraSabor, 0, -M.tomba * paraSabor + calma * Math.sin(t * 1.15) * 0.028 * (solo + paraSabor) - queda * 0.75);
    l.giro.rotation.y = (rx - M.hero.x) * 0.5 * (1 - paraFila * 0.6) + (paraFila + paraSabor) * Math.PI * 2 + (pulo.v + queda) * Math.PI * 2 + (1 - chegou) * -2.6 + arrasto.extra + volta360.v * Math.PI * 2 + solo * Math.sin(t * 0.8) * 0.3;
    // o olho segue o cursor
    const ex = clamp((rx - (xm / (V * aspecto) + 0.5)) * 2.2, -1, 1), ey = clamp((ry - (0.5 - ym / V)) * 2, -1, 1);
    olho.x = amortece(olho.x, ex * 0.34, 7, dt); olho.y = amortece(olho.y, ey * 0.24, 7, dt);

    // as outras quatro
    latas.forEach((o, i) => {
      if (i !== MEIO) {
        const d = i - MEIO, ordem = Math.abs(d) - 1 + (d > 0 ? 0.5 : 0);
        const n = suave(faixa(p, MARCOS.nasce + ordem * 0.16, MARCOS.nasce + 0.72 + ordem * 0.16)), some = io(faixa(p, MARCOS.junta - 0.02 + (2 - Math.abs(d)) * 0.08, MARCOS.junta + 0.5 + (2 - Math.abs(d)) * 0.08));
        const z = -M.fila.zig * Math.abs(d), f = 1 - z / DISTANCIA, vivo = n * (1 - some);
        o.base.visible = vivo > 0.001 && !!rotulos[i];
        o.base.scale.setScalar(sF);
        o.base.position.set(X(0.5 + d * M.fila.passo) * f, peF + sF - (1 - vivo) * sF * 2.1 - (n >= 1 ? paraSabor * 0 : 0), z);
        o.giro.rotation.y = (1 - n) * -3.4 * Math.sign(d) + some * 1.6 * Math.sign(d) + (rx - 0.5 - d * M.fila.passo) * 0.55 + foco.v[i] * Math.sin(t * 2.2) * 0.12;
        const sobe = foco.v[i] * 0.16 + calma * n * Math.sin(t * 1.9 - i * 0.8) * 0.03 - 0.018; o.base.position.y += sobe;
        const saiu = vivo > 0.02 ? 1 : 0; if (saiu !== nasceu[i]) { lago.onda(o.base.position.x, z + 0.2, t, 1); if (saiu && !REDUZIDO) gotasVoam.joga(o.base.position.x, peF + 0.02, z + 0.1, 16, 0.85, sF * 0.36); nasceu[i] = saiu; }
      }
      o.u.uOlho.value.set(i === MEIO ? olho.x : clamp((rx - 0.5 - (i - MEIO) * M.fila.passo) * 2, -1, 1) * 0.34, i === MEIO ? olho.y : clamp((ry - 0.55) * 2, -1, 1) * 0.22);
    });

    // o cursor mexe na água
    if (lago.malha.visible && tela.temMouse && !REDUZIDO && t - ultimaOnda > 0.22 && Math.hypot(tela.vx, tela.vy) > 0.012) {
      ndc.set(tela.px * 2 - 1, 1 - tela.py * 2); ray.setFromCamera(ndc, cam);
      if (ray.ray.intersectPlane(chaoPlano.set(new THREE.Vector3(0, 1, 0), -chaoY), ponto) && Math.abs(ponto.z) < 5) { lago.onda(ponto.x, ponto.z, t, 0.55); ultimaOnda = t; }
    }
    for (const f of depois) f(p, l, { X, Y, V, aspecto });
    r.render(cena, cam);
  }
  const chaoPlano = new THREE.Plane(), depois = new Set(), foco = { v: [0, 0, 0, 0, 0] };
  estado.pronto = true;
  aCadaQuadro(quadro);
  return {
    trocaSabor, latas, r,
    aCada: (f) => depois.add(f),
    foca: (i, v) => gsap.to(foco.v, { [i]: v, duration: 0.5, ease: 'power3.out' }),
    entra() { if (REDUZIDO) return; gsap.to(entrada, { v: 1, duration: 2.1, ease: 'power1.inOut' }); lago.onda(X(M.hero.x), 0.3, tempo, 1.3); gsap.delayedCall(0.55, () => gotasVoam.joga(X(M.hero.x), Y(M.hero.pe) + 0.03, 0.1, 52, 1.25, M.hero.h * V * 0.2)); gsap.delayedCall(0.35, () => lago.onda(X(M.hero.x), 0.3, tempo, 1)); },
    /** centro do olho da lata do meio, em fração da tela */
    olhoNaTela(l) { const v = new THREE.Vector3(-0.02, -0.07, 0.39); l.base.updateMatrixWorld(); v.applyMatrix4(l.base.matrixWorld).project(cam); return [v.x * 0.5 + 0.5, 0.5 - v.y * 0.5]; },
  };
}
