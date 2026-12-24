// A água preta: um espelho no chão (Reflector do three) com ondas que nascem do cursor e das latas que saem dela.
// Desenha só luz somada (alfa zero), então o fundo da página aparece por baixo.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

const NO = 8;
export function agua({ resolucao = 0.5 } = {}) {
  const ondas = Array.from({ length: NO }, () => new THREE.Vector4(0, 0, -99, 0));   // x, z, nascimento, força
  const shader = {
    name: 'agua', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uT: { value: 0 }, uForca: { value: 1 }, uOndas: { value: ondas } },
    vertexShader: 'uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vP; void main(){ vUv = textureMatrix * vec4(position, 1.); vP = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: /* glsl */`
      uniform sampler2D tDiffuse; uniform float uT; uniform float uForca; uniform vec4 uOndas[${NO}]; varying vec4 vUv; varying vec3 vP;
      void main(){
        vec2 p = vP.xz, n = vec2(0.); float brilho = 0.;
        n += vec2(sin(p.x * 5. + uT * .9 + p.y * 3.), cos(p.y * 7. - uT * 1.1 + p.x * 2.)) * .22;
        n += vec2(sin(p.x * 13. - uT * 1.7 + p.y * 9.), cos(p.y * 17. + uT * 1.3)) * .1;
        for (int i = 0; i < ${NO}; i++) {
          vec4 o = uOndas[i]; float id = uT - o.z; if (id < 0. || id > 3.5) continue;
          vec2 d = p - o.xy; float r = length(d) + 1e-4, frente = id * .95, k = r - frente;
          float a = o.w * exp(-k * k * 26.) * exp(-id * 1.5);
          float s = sin(k * 30.) * a; n += d / r * s * 2.6; brilho += max(0., s) * .3;
        }
        vec2 uv = vUv.xy / vUv.w; float dist = clamp((vP.z + 1.) * .35 + .35, .15, 1.);
        vec3 c = vec3(0.); float w = 0.;
        for (int i = -2; i <= 2; i++) { float g = 1. - abs(float(i)) * .3; c += texture2D(tDiffuse, uv + n * vec2(.012, .03) * dist + vec2(float(i) * .0016, 0.)).rgb * g; w += g; }
        c = c / w * .5 * uForca;
        c += vec3(1.) * brilho * .25 * uForca;
        float longe = smoothstep(9., 2.5, length(p * vec2(.55, 1.)));
        gl_FragColor = vec4(c * longe, 0.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  };
  const m = new Reflector(new THREE.PlaneGeometry(16, 11), { shader, textureWidth: 1024 * resolucao * 2, textureHeight: 640 * resolucao * 2, clipBias: 0.001, multisample: 0 });
  // o reflexo é borrado e ondulado: com a placa apertada, refazê-lo quadro sim, quadro não, não se nota
  const reflete = m.onBeforeRender; let par = 0, calmo = false;
  m.onBeforeRender = function (...a) { if (calmo && par++ % 2) return; reflete.apply(this, a); };
  m.rotation.x = -Math.PI / 2;
  Object.assign(m.material, { transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  m.material.uniforms.uOndas.value = ondas;
  let vez = 0;
  return { malha: m, calma(sim) { calmo = sim; }, u: m.material.uniforms, onda(x, z, t, forca = 1) { ondas[vez++ % NO].set(x, z, t, forca); } };
}
