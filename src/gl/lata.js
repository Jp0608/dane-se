// A lata: corpo torneado aqui (sleek de 350 ml, medido nas fotos da marca), tampa e anel de public/3d/lata-ref.glb,
// rótulo por sabor com troca em degradê, gotas que refratam a arte e a íris do olho, que se mexe dentro do rótulo.
import * as THREE from 'three';

export const RAIO = 0.39;                       // a lata tem 2 unidades de altura
const TOPO = 0.96, PE = -0.904;                 // faixa pintada (y)
const IRIS = { u: 0.482, v: 0.5515, ru: 0.124, rv: 0.0758 };   // onde a íris está na arte (public/3d/rotulo-*.webp)

const pintado = [[0.389, PE], [0.39, -0.89], [0.39, -0.4], [0.39, 0.1], [0.39, 0.6], [0.39, 0.845], [0.388, 0.872], [0.382, 0.9], [0.372, 0.927], [0.364, 0.946], [0.361, TOPO], [0.363, 0.968]];
const metal = [[0.0, -0.93], [0.16, -0.945], [0.25, -0.978], [0.268, -0.996], [0.282, -1.0], [0.297, -0.994], [0.31, -0.975], [0.336, -0.95], [0.366, -0.928], [0.383, -0.914], [0.389, PE]];
const torno = (pts, seg = 112) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

export function materialRotulo({ gotas, env }) {
  const u = { tA: { value: null }, tB: { value: null }, tGotas: { value: gotas }, uTroca: { value: 0 }, uAgua: { value: 1 }, uOlho: { value: new THREE.Vector2() } };
  const m = new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.3, envMap: env, envMapIntensity: 1, clearcoat: 1, clearcoatRoughness: 0.06 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vRot; varying vec2 vGota; varying vec3 vLado; varying vec3 vEixo;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float alt = (${TOPO.toFixed(4)} - position.y) / ${(TOPO - PE).toFixed(4)};
        vRot = vec2(uv.x * 2. + .5, alt); vGota = vec2(uv.x, alt); vLado = position; vEixo = normalize(normalMatrix * vec3(0., 1., 0.));`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', /* glsl */`#include <common>
        uniform sampler2D tA; uniform sampler2D tB; uniform sampler2D tGotas; uniform float uTroca; uniform float uAgua; uniform vec2 uOlho;
        varying vec2 vRot; varying vec2 vGota; varying vec3 vLado; varying vec3 vEixo;
        const vec2 iC = vec2(${IRIS.u}, ${IRIS.v}), iR = vec2(${IRIS.ru}, ${IRIS.rv});
        // a íris anda: onde ela chega, a arte vem deslocada; de onde ela saiu, fica o branco do olho
        vec4 rotulo(sampler2D t, vec2 r, vec2 dx, vec2 dy){
          vec2 l = vec2(fract(r.x), r.y);
          float dn = length((l - iC) / iR - uOlho), dv = length((l - iC) / iR);
          vec4 fixo = textureGrad(t, r, dx, dy);
          float fw = max(length(dx) / iR.x, .012);
          vec4 branco = vec4(.871, .855, .84, 1.);
          vec4 c = mix(branco, fixo, smoothstep(1. - fw, 1. + fw, dv));
          return mix(textureGrad(t, r - uOlho * iR, dx, dy), c, smoothstep(1. - fw, 1. + fw, dn));
        }`)
      .replace('#include <map_fragment>', /* glsl */`
        vec4 gota = texture2D(tGotas, vGota);
        float agua = gota.a * uAgua;
        vec2 gN = (gota.rg * 2. - 1.) * agua;
        vec2 dx = dFdx(vRot), dy = dFdy(vRot);
        vec2 r = vRot - gN * vec2(.013, .011);
        float corte = vLado.y * .9 + sin(atan(vLado.x, vLado.z) * 3.) * .1 + sin(vLado.y * 9. + vLado.x * 6.) * .05;
        float troca = smoothstep(-.03, .03, (uTroca * 2. - 1.) * 1.15 - corte);
        vec4 arte = mix(rotulo(tA, r, dx, dy), rotulo(tB, r, dx, dy), troca);
        float met = clamp((1. - arte.a) * 2.01, 0., 1.);
        float aro = agua * smoothstep(.45, 1., length(gN));
        diffuseColor.rgb = arte.rgb * (1. - .3 * aro);
        float brilhoGota = agua * max(0., dot(gN, normalize(vec2(.42, -.9))));
      `)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.5, .34, met);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mix(.02, .74, met);')
      .replace('#include <normal_fragment_maps>', /* glsl */`
        #include <normal_fragment_maps>
        vec3 ladoB = normalize(vEixo), ladoT = normalize(cross(ladoB, nonPerturbedNormal));
        normal = normalize(normal + (ladoT * gN.x + ladoB * gN.y) * .42);`)
      .replace('#include <clearcoat_normal_fragment_maps>', /* glsl */`
        #include <clearcoat_normal_fragment_maps>
        clearcoatNormal = normalize(nonPerturbedNormal + (ladoT * gN.x + ladoB * gN.y) * 1.2);`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * (brilhoGota * .3 + mix(.42, .16, met));');
  };
  m.userData.u = u;
  return m;
}

const GEO = { pintado: null, metal: null };
/** grupos: base (posição e inclinação) > giro (volta em torno do eixo). A origem fica no meio da lata. */
export function montaLata(gltf, { env, gotas, tampa = 'clara' }) {
  GEO.pintado ??= torno(pintado); GEO.metal ??= torno(metal);
  const base = new THREE.Group(), giro = new THREE.Group(); base.add(giro);
  const rot = materialRotulo({ gotas, env });
  const escura = tampa === 'escura';
  const alum = new THREE.MeshStandardMaterial({ color: escura ? 0x2a2a2c : 0xd9dad9, metalness: 1, roughness: 0.24, envMap: env, envMapIntensity: escura ? 1.4 : 1.05 });
  const corpo = new THREE.Mesh(GEO.pintado, rot), pe = new THREE.Mesh(GEO.metal, alum);
  giro.add(corpo, pe);
  const topo = gltf.scene.clone(true), k = 0.375 / 0.2726, fora = [];
  topo.traverse((o) => { if (!o.isMesh) return; const n = o.name + (o.material?.name ?? '') + (o.parent?.name ?? ''); if (/pintura|base/.test(n)) fora.push(o); else o.material = alum; });
  fora.forEach((o) => o.removeFromParent());
  topo.scale.setScalar(k); topo.updateMatrixWorld(true);
  const cx = new THREE.Box3().setFromObject(topo); topo.position.y = 1 - cx.max.y;
  giro.add(topo);
  giro.traverse((o) => { o.frustumCulled = false; });
  return { base, giro, rot, u: rot.userData.u };
}
