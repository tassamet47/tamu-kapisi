// Savaş motoru: görselden bağımsız. Olaylar ol[] dizisine yazılır, sahne onları oynatır.
import { YENER, RB } from './veri.js?v=12';
// Tek ateş (kut) elden ele dolaşır: tutan ısınır, elden verince ısısı kadar güçlü becerisi çıkar. Düşman gerilince ateşi tutana vurur;
// ateş kalkandaysa vuruş tutulur ve düşman sendeler. Ateş herkesin elinden geçince halka tamamlanır, kapının bekçisi iner.
export const ATES = { isi: 52, dogal: 1.6, vur: 3, yara: 1, guc: 1.3, soguk: 35, kor: 1.1, yak: .05, geril: 1.6, ez: 4, acik: 2.4, acikX: 1.5, halka: 13, oto: 82, otoTut: .4, otoIsi: .5, sade: .45 };
export class Savas {
  constructor(a, b, kural = '', rnd = Math.random) { this.r = rnd; this.kural = kural; this.t = 0; this.bitti = 0; this.ol = []; this.oto = true; this.sure = kural === 'karasu' ? 90 : 60; this.dokT = 0; this.gk = 1; this.el = 0; this.halkaV = 0; this.isiK = 1; this.halkaN = 0; this.tutN = 0; this.verN = 0; this.u = [...a.map((u, i) => this.kur(u, 0, i)), ...b.map((u, i) => this.kur(u, 1, i))];
    for (const u of this.u) { const au = u.p.aura; if (au) for (const d of this.u) if (d.y === u.y) for (const s in au) s === 'en' ? d.enh += au.en : s === 'zirh' || s === 'dir' ? d.a[s] += au[s] : s === 'can' ? (d.max = d.hp = d.max * (1 + au.can)) : d.ap[s] = (d.ap[s] || 0) + au[s]; }
    for (const u of this.u) if (u.p.bas) this.uygula(u, u.p.bas); this.gecti = new Set(); this.isiT = 0; const ilk = this.can(0); this.kut = ilk.length ? { u: ilk[ilk.length >> 1], t: 0, kor: 0 } : null;
  }
  kur(k, y, i) { const s = k.s, u = { ...k, y, i, max: s.can, hp: s.can, a: { ...s }, ap: {}, en: 20 + this.r() * 15, enh: 0, bf: [], dots: [], kal: 0, kalt: 0, ser: 0, say: 0, yg: 0, tt: .4 + this.r() * .9, p: k.p || {}, dir: 0, hasarT: 0, iyiT: 0, alT: 0 }; if (u.p.ben) for (const q in u.p.ben) q === 'sh' ? u.a.sh *= 1 + u.p.ben.sh : u.a[q] += u.p.ben[q]; if (y && this.kural === 'kabuk') u.kab = u.kabM = 50; return u; }
  st(u, s) { let v = 0; for (const b of u.bf) if (b.s === s) v += b.v; const yz = s === 'zirh' || s === 'dir'; if (yz) return Math.max(0, u.a[s] + v); let k = 1 + v + (u.ap[s] || 0); if (s === 'sh' && u.p.yig) k += u.yg * u.p.yig[1]; if (s === 'sh' && u.p.yarali && u.hp < u.max / 2) k += u.p.yarali; return u.a[s] * Math.max(.25, k); }
  can(y) { return this.u.filter(u => u.y === y && u.hp > 0); }
  hedef(u, tip) {
    const D = this.can(1 - u.y), F = this.can(u.y); if (tip === 'ben') return [u]; if (tip === 'dost') return F; if (tip === 'hepsi') return D; if (tip === 'dz3') return F.sort((a, b) => a.hp / a.max - b.hp / b.max).slice(0, 3);
    if (!D.length) return []; if (tip === 'zayif') return [D.reduce((a, b) => b.hp / b.max < a.hp / a.max ? b : a)]; if (tip === 'rast') return [D[this.r() * D.length | 0]];
    const arka = tip === 'arka' || u.p.arka, kis = D.find(d => d.kis > 0); if (kis && !arka) return [kis]; const q = D.filter(d => !!d.on !== !!arka), P = q.length ? q : D; if (u.hd && P.includes(u.hd) && tip !== 'arka') return [u.hd]; return [u.hd = P[this.r() * P.length | 0]];
  }
  vur(u, d, o, x, e = {}, bas = 0) {
    if (d.hp <= 0) return 0; const kr = this.r() * 100 < u.a.krit; let def = this.st(d, o === 'sg' ? 'zirh' : 'dir') * (1 - Math.max(e.del || 0, u.p.del || 0)), v = this.st(u, o) * x * 100 / (100 + def) * (.92 + this.r() * .16) * (kr ? 1.7 : 1); if (YENER[u.el] === d.el) v *= 1.3; else if (YENER[d.el] === u.el) v *= .85;
    if (d.y) { if (this.kural === 'fiz' && o === 'bg') v *= .25; if (this.kural === 'buyu' && o === 'sg') v *= .25; if (this.kural === 'suru') v *= e.alan ? 3 : .5; if (e.az && d.hp < d.max / 2) v *= 1 + e.az; if (u.p.yavas && d.bf.some(b => b.s === 'sh' && b.v < 0)) v *= 1 + u.p.yavas; } if (e.boss && d.boss) v *= 1 + e.boss; if (u.p.dolu && d.hp > d.max / 2) v *= 1 + u.p.dolu;
    if (d.kab > 0) { d.kab--; v *= .03; if (d.kab <= 0) { d.kabt = 6; this.ol.push({ k: 'kirildi', d }); } } else if (d.kabM) v *= 1.8;
    this.ol.push({ k: 'vur', u, d, v, kr, o, bas }); v = this.hasar(d, v, u); if (e.em) this.iyi(u, u, v * e.em); d.en += d.y ? 4 : ATES.yara; if (d.p.diken && bas) { const w = this.st(d, 'sg') * d.p.diken; this.hasar(u, w, d); } if (d.hp <= 0 && e.kill) u.en += e.kill; return v;
  }
  hasar(d, v, u) {
    if (d.hp <= 0) return 0; if (d.acik > 0) v *= ATES.acikX; if (d.p.sag && d.hp < d.max / 2) v *= 1 - d.p.sag; const v0 = v; if (d.kal > 0) { const k = Math.min(d.kal, v); d.kal -= k; v -= k; } d.hp -= v; d.alT += v0; if (u) u.hasarT += v0;
    if (d.hp <= 0) { d.hp = 0; d.bf = []; d.dots = []; d.kal = 0; this.ol.push({ k: 'oldu', d }); if (u?.p.kill && u.hp > 0) this.uygula(u, u.p.kill); } return v0;
  }
  iyi(u, d, v) { if (d.hp <= 0) return; const e = Math.min(v, d.max - d.hp); d.hp += e; u.iyiT += e; if (e > d.max * .01) this.ol.push({ k: 'iyi', u, d, v: e }); }
  uygula(u, op, bas) {
    for (const [t, k, e0] of op) { const e = this.gk === 1 ? e0 : { ...e0, ...(e0.x && k !== 'dirilt' ? { x: e0.x * (k === 'kalkanc' ? Math.min(1.25, this.gk) : this.gk) } : {}) };
      if (k === 'hasar') { const n = e.n || 1; for (let i = 0; i < n; i++) for (const d of this.hedef(u, t)) this.vur(u, d, e.o, e.x, t === 'hepsi' ? { ...e, alan: 1 } : e, bas); continue; }
      if (k === 'dirilt') { if (u.dirildi) continue; const d = this.u.find(x => x.y === u.y && x.hp <= 0); if (d) { u.dirildi = 1; d.hp = d.max * e.x; d.en = 30; this.ol.push({ k: 'dirildi', d }); } continue; }
      for (const d of this.hedef(u, t)) { if (d.hp <= 0) continue;
        if (k === 'iyi') this.iyi(u, d, this.st(u, 'bg') * e.x); else if (k === 'kalkan' || k === 'kalkanc') { const v = k === 'kalkan' ? this.st(u, 'bg') * e.x : d.max * e.x; d.kal = Math.max(d.kal, v); d.kalt = e.d; u.iyiT += v * .5; this.ol.push({ k: 'kalkan', d }); }
        else if (k === 'buff') { d.bf = d.bf.filter(b => !(b.s === e.s && b.u === u)); d.bf.push({ ...e, u, t: e.d }); this.ol.push({ k: e.v > 0 ? 'guc' : 'zaaf', d, s: e.s }); } else if (k === 'sersem') { d.ser = Math.max(d.ser, d.y ? e.d * .5 : e.d); this.ol.push({ k: 'sersem', d }); }
        else if (k === 'dot' || k === 'hot') { d.dots = d.dots.filter(b => !(b.u === u && b.k === k && b.r === e.r)); d.dots.push({ k, u, t: e.d, r: e.r, v: this.st(u, e.o || 'bg') * e.x * (k === 'dot' && d.y ? (this.kural === 'fiz' && e.o === 'bg' || this.kural === 'buyu' && e.o === 'sg' ? .25 : this.kural === 'suru' ? (t === 'hepsi' ? 3 : .5) : 1) : 1) }); } else if (k === 'enerji') d.en += e.v; else if (k === 'kis') { d.kis = e.d; this.ol.push({ k: 'kis', d }); } }
    }
  }
  beceri(u, g = 1) { u.en = 0; this.ol.push({ k: 'beceri', u, g }); this.gk = u.y ? 1 : g * ATES.guc; this.uygula(u, u.b); this.gk = 1; u.tt = Math.max(u.tt, .7); }
  // ateşi ver: önceki tutan becerisini bırakır
  ver(h, el) {
    const k = this.kut; if (!k || this.bitti || !h || h.y || h.hp <= 0 || k.t < .18) return 0; const o = k.u, tek = this.can(0).length < 2; if (o === h && !tek) return 0; if (el) this.el = 5;
    const g = Math.min(100, o.en) / 100, at = o.hp > 0 && o.en >= ATES.soguk; this.verN++; k.u = h; k.t = 0; k.kor = 0; this.ol.push({ k: 'ver', u: o, d: h, g: at ? g : 0 }); if (!at) return 1;
    this.beceri(o, g); this.gecti.add(o); this.isiT += g; const can = this.can(0); if (can.length > 1 && can.every(u => this.gecti.has(u))) this.halka(); return 2;
  }
  halka() { const g = this.isiT / Math.max(1, this.gecti.size), d = this.can(1)[0]; this.gecti.clear(); this.isiT = 0; this.halkaN++; if (!d) return; let v = this.halkaV * ATES.halka * g * (.92 + this.r() * .16); if (d.kab > 0) { d.kab = Math.max(0, d.kab - 8); if (!d.kab) { d.kabt = 6; this.ol.push({ k: 'kirildi', d }); } v *= .2; } this.ol.push({ k: 'halka', d, v, g }); this.dokT += this.hasar(d, v); }
  ezis(u) { // gerilen düşman ateşi tutana vurur
    const d = this.kut?.u; if (!d || d.hp <= 0) return; if (d.rol === 'kalkan') { this.tutN++; u.acik = ATES.acik; d.en = 100; this.ol.push({ k: 'tuttu', u, d }); this.vur(u, d, u.o, ATES.ez * .25); return; }
    this.ol.push({ k: 'ezdi', u, d }); this.vur(u, d, u.o, ATES.ez); this.beceri(u);
  }
  dusun(dt) { // kimse dokunmuyorsa ekip ateşi kendi aktarır, aceleci ve dalgın
    if (this.el > 0) { this.el -= dt; return; } const k = this.kut, o = k.u, D = this.can(0).filter(u => u !== o); if (!D.length) { if (o.en >= ATES.oto) this.ver(o); return; }
    const ger = this.can(1).find(u => u.hz > 0); if (!ger) this.niyet = undefined; else { this.niyet ??= this.r() < ATES.otoTut; if (this.niyet && ger.hz < 1) { if (o.rol === 'kalkan') return; const q = D.find(u => u.rol === 'kalkan'); if (q) { this.ver(q); return; } } }
    if (o.en < ATES.oto) return; const y = D.filter(u => !this.gecti.has(u)), L = y.length ? y : D; this.ver(L.reduce((a, b) => b.en > a.en ? b : a));
  }
  adim(dt) {
    if (this.bitti) return; this.t += dt; const sn = Math.floor(this.t) !== Math.floor(this.t - dt), fz = this.t > 40 && this.kural !== 'karasu' ? 1 + (this.t - 40) * .06 : 1;
    if (this.kut) { const k = this.kut; k.t += dt; if (k.u.hp <= 0) { const L = this.can(0); if (L.length) { k.u = L[0]; k.t = k.kor = 0; this.ol.push({ k: 'dustu', d: k.u }); } } else { k.u.en = Math.min(100, k.u.en + (ATES.isi + k.u.enh * 6) * this.isiK * (this.el > 0 ? 1 : ATES.otoIsi) * dt); if (k.u.en >= 100) { k.kor += dt; if (k.kor > ATES.kor) k.u.hp = Math.max(1, k.u.hp - k.u.max * ATES.yak * dt); } } this.dusun(dt); }
    for (const u of this.u) { if (u.hp <= 0) continue;
      u.kis = Math.max(0, (u.kis || 0) - dt); if (u.acik > 0) u.acik -= dt; if (u.kalt > 0 && (u.kalt -= dt) <= 0) u.kal = 0; for (const b of u.bf) b.t -= dt; if (u.bf.some(b => b.t <= 0)) u.bf = u.bf.filter(b => b.t > 0); if (u.kabt > 0 && (u.kabt -= dt) <= 0 && u.kabM) { u.kab = Math.round(u.kabM * .7); this.ol.push({ k: 'kabuk', d: u }); }
      if (sn) { if (u.p.yen) this.iyi(u, u, u.max * u.p.yen); for (const d of u.dots) { d.t--; if (d.k === 'hot') this.iyi(d.u, u, d.v); else { this.ol.push({ k: 'dot', d: u, v: d.v, r: d.r }); this.hasar(u, d.v, d.u); } if (u.hp <= 0) break; } u.dots = u.dots.filter(d => d.t > 0); if (u.hp > 0 && !u.y && this.kural === 'karasu') { const v = u.max * .12; this.ol.push({ k: 'dot', d: u, v, r: 'su' }); this.hasar(u, v); } if (u.hp <= 0) continue; }
      if (u.ser > 0) { u.ser -= dt; continue; } u.en = Math.min(100, u.en + (u.y ? 5 : ATES.dogal + u.enh) * dt); if (u.hz > 0) { if ((u.hz -= dt) <= 0) { u.hz = 0; u.en = 0; this.ezis(u); } continue; } if (u.acik > 0 && u.y) continue; u.tt -= dt * this.st(u, 'sh') / 1.5;
      if (u.y && u.en >= 100 && u.tt < .5) { u.hz = ATES.geril; this.ol.push({ k: 'gerildi', u }); continue; }
      if (u.tt <= 0) { const d = this.hedef(u, 'tek')[0]; if (!d) continue; u.tt = 1; u.say++; if (u.p.yig && u.yg < u.p.yig[2]) u.yg++; this.ol.push({ k: 'saldir', u, d }); this.vur(u, d, u.o, u.y ? fz : ATES.sade, {}, 1); u.en += u.y ? 12 : ATES.vur; if (u.p.her && u.say % u.p.her === 0) this.uygula(u, u.p.op); }
    }
    if (!this.can(1).length) this.bitti = 1; else if (!this.can(0).length || this.t > this.sure) this.bitti = -1;
  }
}
export const anaGuc = rol => rol === 'buyucu' || rol === 'destek' ? 'bg' : 'sg';
