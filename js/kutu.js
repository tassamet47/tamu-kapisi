// Parça kutusu: bütün nesneler kodla çizilir, dosya indirilmez.
import * as T from 'three';
const C = new T.Color(), V = new T.Vector3(), Mx = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler();
export class B {
  constructor() { this.p = []; this.n = []; this.c = []; this.f = []; }
  tri(a, b, c, col, t = 0, e = 0) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z); if (l < 1e-9) return; x /= l; y /= l; z /= l;
    C.set(col); this.p.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) { this.n.push(x, y, z); this.c.push(C.r, C.g, C.b); this.f.push(t, e); }
  }
  quad(a, b, c, d, col, t, e) { this.tri(a, b, c, col, t, e); this.tri(a, c, d, col, t, e); }
  // halkaları birleştir: her halka [[x,z]...], y
  loft(r, col, o = {}) {
    const N = r[0].p.length;
    for (let k = 0; k < r.length - 1; k++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = r[k], b = r[k + 1]; this.quad([a.p[i][0], a.y, a.p[i][1]], [a.p[j][0], a.y, a.p[j][1]], [b.p[j][0], b.y, b.p[j][1]], [b.p[i][0], b.y, b.p[i][1]], col, o.t, o.e); }
    const l = r.at(-1); for (let i = 1; i < N - 1; i++) this.tri([l.p[0][0], l.y, l.p[0][1]], [l.p[i][0], l.y, l.p[i][1]], [l.p[i + 1][0], l.y, l.p[i + 1][1]], o.top || col, o.top ? 0 : o.t, o.e);
    return this;
  }
  box(x, y, z, w, h, d, col, o = {}) {
    const r = o.r ?? Math.min(w, h, d) * .13, W = w / 2, D = d / 2, k = o.k ?? 1; // k: üst daralma
    const ring = (s, i) => { const a = W * s - i, b = D * s - i; return [[-a + r, -b], [-a, -b + r], [-a, b - r], [-a + r, b], [a - r, b], [a, b - r], [a, -b + r], [a - r, -b]].map(q => [x + q[0], z + q[1]]); };
    if (r <= 0) { const q = s => [[-W, -D], [-W, D], [W, D], [W, -D]].map(a => [x + a[0] * s, z + a[1] * s]); return this.loft([{ y, p: q(1) }, { y: y + h, p: q(k) }], col, o); }
    return this.loft([{ y, p: ring(1, 0) }, { y: y + h - r, p: ring(k, 0) }, { y: y + h, p: ring(k, r * .8) }], col, o);
  }
  cyl(x, y, z, r, h, col, o = {}) {
    const n = o.n || 10, r2 = o.r2 ?? r, ph = o.ph ?? (n === 4 ? Math.PI / 4 : 0), ring = R => Array.from({ length: n }, (_, i) => { const a = -i / n * Math.PI * 2 + ph; return [x + Math.cos(a) * R, z + Math.sin(a) * R]; });
    return this.loft([{ y, p: ring(r) }, { y: y + h, p: ring(Math.max(r2, .001)) }], col, o);
  }
  cone(x, y, z, r, h, col, o = {}) { return this.cyl(x, y, z, r, h, col, { ...o, r2: 0 }); }
  // yuvarlak, sy: basıklık, half: yarım küre
  ball(x, y, z, r, col, o = {}) {
    const n = o.n || 9, m = o.half ? 3 : (o.m || 5), sy = o.sy ?? 1, R = []; const a0 = o.half ? 0 : -Math.PI / 2;
    for (let i = 0; i <= m; i++) { const a = a0 + (Math.PI / 2 - a0) * i / m, q = Math.max(Math.cos(a) * r, .001); R.push({ y: y + Math.sin(a) * r * sy, p: Array.from({ length: n }, (_, k) => { const b = -k / n * Math.PI * 2 + (i % 2) * .0; return [x + Math.cos(b) * q, z + Math.sin(b) * q]; }) }); }
    return this.loft(R, col, o);
  }
  gable(x, y, z, w, h, d, col, o = {}) { // sırt x ekseni boyunca
    const W = w / 2, D = d / 2, a = [x - W, y, z - D], b = [x + W, y, z - D], c = [x + W, y, z + D], e = [x - W, y, z + D], l = [x - W, y + h, z], r = [x + W, y + h, z];
    this.quad(e, c, r, l, col, o.t, o.e); this.quad(b, a, l, r, col, o.t, o.e); this.tri(a, e, l, o.side || col, o.st ?? o.t, 0); this.tri(c, b, r, o.side || col, o.st ?? o.t, 0); return this;
  }
  win(x, y, z, w, h, f, col, e = 0) { // f: 0 +z, 1 +x, 2 -z, 3 -x
    const s = w / 2, P = [[[-s, 0], [s, 0]], [[0, s], [0, -s]], [[s, 0], [-s, 0]], [[0, -s], [0, s]]][f], a = P[0], b = P[1];
    this.quad([x + a[0], y, z + a[1]], [x + b[0], y, z + b[1]], [x + b[0], y + h, z + b[1]], [x + a[0], y + h, z + a[1]], col, 0, e); return this;
  }
  wins(x, z, w, d, y, h, nx, ny, col, e = 0, k = .55) { // dört cepheye pencere ızgarası
    for (let f = 0; f < 4; f++) { const L = f % 2 ? d : w, D = (f % 2 ? w : d) / 2 + .03, g = L * .88 / nx; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const u = -L * .44 + g * (i + .5), q = h / ny, yy = y + q * j + q * (1 - k) / 2; const p = [[u, D], [D, -u], [-u, -D], [-D, u]][f]; this.win(x + p[0], yy, z + p[1], g * .62, q * k, f, col, (i * 7 + j * 5 + f) % 3 ? e : e * .25); } }
    return this;
  }
  mv(i0, dx, dy, dz, rx = 0, ry = 0, rz = 0, s = 1) { // i0'dan sonrasını dönüştür
    Mx.compose(new T.Vector3(dx, dy, dz), Q.setFromEuler(E.set(rx, ry, rz)), new T.Vector3(s, s, s)); for (let i = i0; i < this.p.length; i += 3) { V.fromArray(this.p, i).applyMatrix4(Mx).toArray(this.p, i); V.fromArray(this.n, i).applyQuaternion(Q).toArray(this.n, i); } return this;
  }
  get i() { return this.p.length; }
  geo() { const g = new T.BufferGeometry(), a = (n, d, s) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(d), s)); a('position', this.p, 3); a('normal', this.n, 3); a('color', this.c, 3); a('fx', this.f, 2); return g; }
}
