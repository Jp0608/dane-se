// Estúdio: o ambiente que a lata reflete. Caixa de luz larga à esquerda, vão escuro à direita do centro e uma faixa de
// recorte atrás à direita; é ele que desenha o volume do metal.
import * as THREE from 'three';

export function estudio(renderer, { intensidade = 1 } = {}) {
  const cena = new THREE.Scene();
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { uF: { value: intensidade } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: /* glsl */`
      varying vec3 vD; uniform float uF;
      float caixa(float v, float a, float b, float s){ return smoothstep(a-s, a+s, v) * (1. - smoothstep(b-s, b+s, v)); }
      void main(){
        vec3 d = normalize(vD);
        float ang = degrees(atan(d.x, d.z));           // 0 = câmera, + = direita
        float alt = degrees(asin(clamp(d.y,-1.,1.)));
        float meio = caixa(alt, -52., 58., 16.);
        float l = .035;
        l += .15 * caixa(ang, -38., 16., 14.) * caixa(alt, -40., 50., 26.);       // frente, bem de leve
        l += 2.1 * caixa(ang, -118., -56., 10.) * meio;                              // caixa larga à esquerda
        l += 1.1 * caixa(ang, -150., -128., 6.) * meio;
        l += 3.6 * caixa(ang, 98., 134., 7.) * meio;                                 // recorte atrás à direita
        l += .9 * caixa(ang, 148., 182., 10.) * meio;
        l += 2.4 * smoothstep(52., 84., alt);                                        // teto
        l += .22 * smoothstep(-30., -80., alt);                                      // chão
        vec3 cor = mix(vec3(1.,.985,.955), vec3(.94,.975,1.), smoothstep(-80.,120.,ang));
        gl_FragColor = vec4(cor * l * uF, 1.);
      }`,
  });
  cena.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), mat));
  const pm = new THREE.PMREMGenerator(renderer);
  const alvo = pm.fromScene(cena, 0.012, 0.1, 100);
  pm.dispose(); mat.dispose();
  return alvo.texture;
}

