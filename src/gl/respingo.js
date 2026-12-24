// Respingos: gotas d'água que voam quando uma lata sai da água, dá um giro ou troca de sabor.
import * as THREE from 'three';
const N = 110, G = -4.6;
export function respingo() {
  const malha = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.04, metalness: 0.25, transparent: true, opacity: 0.82, envMapIntensity: 1.5 }), N);
  malha.frustumCulled = false; malha.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const g = Array.from({ length: N }, () => ({ v: 0 })), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Vector3(), cima = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), pos = new THREE.Vector3();
  let vez = 0, vivas = 0;
  const zera = () => { m.makeScale(0, 0, 0); for (let i = 0; i < N; i++) malha.setMatrixAt(i, m); malha.instanceMatrix.needsUpdate = true; };
  zera(); malha.visible = false;
  return {
    malha,
    /** joga n gotas de um anel em volta de (x, y, z); forca 1 = altura de uma lata pequena */
    joga(x, y, z, n, forca = 1, raio = 0.3) {
      for (let k = 0; k < n; k++) {
        const o = g[vez++ % N], a = Math.random() * Math.PI * 2, f = (0.45 + Math.random() * 0.75) * forca;
        Object.assign(o, { v: 1, x: x + Math.cos(a) * raio, y, z: z + Math.sin(a) * raio, vx: Math.cos(a) * f * 0.85, vy: (1.3 + Math.random() * 1.5) * f, vz: Math.sin(a) * f * 0.7, t: 0.008 + Math.random() ** 2 * 0.032 });
      }
      malha.visible = true;
    },
    quadro(dt, chaoY) {
      if (!malha.visible) return; vivas = 0;
      g.forEach((o, i) => {
        if (o.v) { o.vy += G * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (o.y < chaoY && o.vy < 0) o.v = 0; else vivas++; }
        const s = o.v ? o.t : 0, est = o.v ? 1 + Math.min(1.1, Math.hypot(o.vx, o.vy) * 0.28) : 0;
        if (o.v) q.setFromUnitVectors(cima, dir.set(o.vx, o.vy, o.vz).normalize());
        malha.setMatrixAt(i, m.compose(pos.set(o.x || 0, o.y || 0, o.z || 0), q, e.set(s, s * est, s)));
      });
      malha.instanceMatrix.needsUpdate = true; if (!vivas) malha.visible = false;
    },
  };
}
