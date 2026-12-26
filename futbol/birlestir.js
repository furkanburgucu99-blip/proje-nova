// Aynı niteliklere sahip geometrileri tek parçada toplar: tek çizim çağrısı
import * as T from '../saha/three.module.min.js';
export function mergeGeometries(l) {
  const g = new T.BufferGeometry(), ad = Object.keys(l[0].attributes); for (const k of ad) { const s = l[0].attributes[k].itemSize, n = l.reduce((a, q) => a + q.attributes[k].count, 0), A = new Float32Array(n * s); let o = 0; for (const q of l) { A.set(q.attributes[k].array, o); o += q.attributes[k].count * s; } g.setAttribute(k, new T.BufferAttribute(A, s)); }
  const I = []; let o = 0; for (const q of l) { const n = q.attributes.position.count; if (q.index) for (const i of q.index.array) I.push(i + o); else for (let i = 0; i < n; i++) I.push(i + o); o += n; q.dispose(); } g.setIndex(I); return g;
}
