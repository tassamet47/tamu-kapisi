// Oyun durumu ve ekonomi. DOM'a dokunmaz; node ile de çalışır.
import { K, D, BOSS, BOLUM, ZINDAN, RB, NAD, KATIL, STAT } from './veri.js?v=11';
import { Savas, anaGuc } from './savas.js?v=11';
export const A = { can: 5.2, vur: 1.35, zin: { suru: [1.3, 1], fiz: [1.1, 1], buyu: [1, 1], kabuk: [.7, .8], karasu: [1.2, .3] }, sev: 1.058, dus: 1.076, dusT: .5, odul: 1.05, mal: 1.08, malA: 26, malO: 9, altin: 24, ozut: 9, yil: .13, esya: .55, dMax: 12 * 3600, tur: 24 };
export const CARP = { f: () => 1 }; // albüm sayfaları ve etkinlik haftası altını artırır
export const YERLER = ['hikaye', ...Object.keys(ZINDAN)];
const yeniKah = () => ({ s: 1, y: 0, p: 0, e: [null, null, null], ha: 0, ho: 0, ht: 0 });
export const bos = () => ({ v: 1, altin: 120, ozut: 40, ruh: 0, tas: 0, toz: 0, kah: { aybars: yeniKah(), sungur: yeniKah(), ece: yeniKah() }, kat: Object.fromEntries(YERLER.map(y => [y, 0])), yer: 'hikaye', ilerle: 1, ekip: {}, canta: [], eid: 1, son: Date.now(), gor: 0, cag: 0, sans: 0, ses: 1, hiz: 1, oto: 1, eri: 0, okundu: {}, savas: 0, vur: 0, dok: 0, sen: { ad: 'Sen', ten: 0, sac: 0, renk: 0, e: {}, c: [] } });
export let S = bos();
export const kur = s => { if (s && s.vur === undefined && s.gor > 0) s.gor++; S = Object.assign(bos(), s || {}); S.kat = Object.assign(bos().kat, S.kat); S.hiz = Math.min(2, S.hiz); S.sen = Object.assign(bos().sen, S.sen); if (!S.sen.c.length) { const a = senYap('kilic', 1, 0), b = senYap('migfer', 2, 1); a.lv = b.lv = 1; S.sen.c.push(a, b); S.sen.e.kilic = a.id; } for (const k of Object.keys(S.kah)) if (!K[k]) delete S.kah[k]; return S; };
export const G = l => A.sev ** (l - 1);
export const sinir = h => 20 + h.y * 20;
export const malSev = l => ({ altin: Math.round(A.malA * A.mal ** (l - 1)), ozut: Math.round(A.malO * A.mal ** (l - 1)) });
export const malYuk = y => Math.round(4 * 2.1 ** y);
export const parca = y => [2, 3, 5, 8, 12, 18][y] ?? 25; // yıldız için gereken ruh parçası
// eşya -------------------------------------------------
export const TUR = { silah: ['Kılıç', 'Asa', 'Yay'], zirh: ['Zırh', 'Kaftan'], tilsim: ['Nazarlık', 'Muska', 'Tüy'] }, SLOT = ['silah', 'zirh', 'tilsim'];
export const EK = { sg: ['Saldırı Gücü', '%', .06], bg: ['Büyü Gücü', '%', .06], sh: ['Saldırı Hızı', '%', .035], can: ['Can', '%', .06], krit: ['Kritik', '', 3], zirh: ['Zırh', '', 5], dir: ['Büyü Direnci', '', 5] };
export function esyaYap(tur, lv, r = Math.random, enaz = 0) { let n = 0, q = r() * 100; const b = Math.min(12, lv * .08); n = q < .6 + b * .15 ? 4 : q < 4 + b * .5 ? 3 : q < 16 + b ? 2 : q < 48 + b ? 1 : 0; n = Math.max(n, enaz); const t = r() * TUR[tur].length | 0, ek = [], ha = Object.keys(EK).filter(k => tur === 'silah' ? !['zirh', 'dir', 'can'].includes(k) : tur === 'zirh' ? !['sg', 'bg'].includes(k) : true); for (let i = 0; i < n; i++) { const k = ha.splice(r() * ha.length | 0, 1)[0]; ek.push([k, +(EK[k][2] * (.8 + r() * .5) * (1 + n * .18)).toFixed(EK[k][2] < 1 ? 3 : 0)]); } return { id: S.eid++, tur, t, lv, n, ek, a: 0 }; }
export function esyaAna(e) { const g = G(e.lv) * NAD[e.n][2] * A.esya * (1 + e.a * .06), b = {}; if (e.tur === 'silah') { if (e.t === 0) b.sg = 80 * g; else if (e.t === 1) b.bg = 92 * g; else { b.sg = 58 * g; b.shy = .05 + e.n * .02; } } else if (e.tur === 'zirh') { b.can = (e.t ? 480 : 620) * g; b[e.t ? 'dir' : 'zirh'] = 6 + e.n * 4; } else { if (e.t === 0) { b.can = 260 * g; b.sg = 26 * g; b.bg = 30 * g; } else if (e.t === 1) { b.bg = 56 * g; b.can = 120 * g; } else { b.sg = 50 * g; b.can = 120 * g; } } return b; }
export const esya = id => S.canta.find(e => e.id === id);
export const takan = id => Object.keys(S.kah).find(k => S.kah[k].e.includes(id));
export function statlar(k, h = S.kah[k], tak) { // tak: denenecek eşya listesi
  const v = K[k], b = RB[v.rol], g = G(h.s) * (1 + (v.n - 1) * .11) * (1 + h.y * .05) * (1 + (h.p || 0) * A.yil), s = { can: b.can * g, sg: b.sg * g, bg: b.bg * g, sh: b.sh, zirh: b.zirh, dir: b.dir, krit: b.krit }, y = {};
  for (const e of tak || h.e.map(esya)) { if (!e) continue; const a = esyaAna(e); for (const q in a) q === 'shy' ? y.sh = (y.sh || 0) + a.shy : s[q] += a[q]; for (const [q, x] of e.ek) EK[q][1] ? y[q] = (y[q] || 0) + x : s[q] += x; }
  for (const q in y) s[q] *= 1 + y[q]; return s;
}
export const guc = (s, rol) => Math.round((s[anaGuc(rol)] * s.sh * (1 + s.krit * .007) * 5 + s.can * .55 * (1 + (s.zirh + s.dir) / 220)) / 5);
export const kahGuc = k => guc(statlar(k), K[k].rol);
export function enIyi(k) { // boştaki ve üstündeki eşyalardan en güçlü takım
  const h = S.kah[k], bosta = S.canta.filter(e => { const t = takan(e.id); return !t || t === k; }), sec = [null, null, null]; for (let tur = 0; tur < 2; tur++) SLOT.forEach((sl, i) => { let en = -1; for (const e of [null, ...bosta.filter(e => e.tur === sl)]) { const d = sec.slice(); d[i] = e; const g = guc(statlar(k, h, d), K[k].rol); if (g > en) { en = g; sec[i] = e; } } }); return sec.map(e => e?.id ?? null);
}
export const tozDeger = e => Math.max(1, Math.round((1 + e.n * e.n) * (1 + e.lv * .12))), malArt = e => Math.round((4 + e.n * 4) * (1 + e.lv * .1) * 1.35 ** e.a);
export function boz(e) { S.toz += tozDeger(e) + (e.a ? Math.round(malArt({ ...e, a: 0 }) * e.a * .6) : 0); S.canta = S.canta.filter(x => x !== e); }
export function yerlestir(e) { // çanta doluysa en zayıf boştaki bozulur
  S.canta.push(e); if (S.canta.length > 80) { const z = S.canta.filter(x => !takan(x.id) && !x.kil).sort((a, b) => a.n * 14 + a.lv - b.n * 14 - b.lv)[0]; if (z) boz(z); } }
// ekip -------------------------------------------------
export const AURA = { 2: .06, 3: .13, 4: .2, 5: .3 };
export function ekip(y = S.yer) { let e = (S.ekip[y] || S.ekip.hikaye || []).filter(k => S.kah[k]); if (!e.length) e = oner(y); return e.slice(0, 5); }
export function uyum(y, k) { return y !== 'hikaye' && K[k].e.includes(ZINDAN[y].e); }
export function oner(y) { const L = Object.keys(S.kah).map(k => ({ k, r: K[k].rol, g: kahGuc(k) * (uyum(y, k) ? 1.6 : 1) })).sort((a, b) => b.g - a.g), al = f => { const i = L.findIndex(f); return i < 0 ? null : L.splice(i, 1)[0].k; }; const s = [al(x => x.r === 'kalkan'), al(x => x.r === 'destek')]; while (s.length < 5 && L.length) s.push(al(() => true)); while (s.filter(Boolean).length < 5 && L.length) s.push(al(() => true)); return s.filter(Boolean).slice(0, 5); }
export function auralar(e) { const c = {}; for (const k of e) c[K[k].el] = (c[K[k].el] || 0) + 1; return Object.entries(c).filter(x => x[1] > 1).map(([el, n]) => ({ el, n, v: AURA[n] })); }
export function birlik(e) { const canB = 1 + senBon().can, au = Object.fromEntries(auralar(e).map(a => [a.el, a.v])); return e.map(k => { const v = K[k], s = statlar(k), x = 1 + (au[v.el] || 0); s.can *= x * canB; s.sg *= x; s.bg *= x; return { k, ad: v.ad, el: v.el, rol: v.rol, on: RB[v.rol].on, o: anaGuc(v.rol), s, b: v.b[2], p: v.p[1] }; }); }
// düşman -----------------------------------------------
const tohum = n => () => { n |= 0; n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const durak = kat => { const b = (kat - 1) / 10 | 0; return { b, bi: b % 10, d: (kat - 1) % 10 + 1, boss: kat % 10 === 0, son: b >= 10 }; };
export function dusmanlar(y, kat) {
  const z = ZINDAN[y], d = durak(kat), B = BOLUM[d.bi], r = tohum(kat * 31 + YERLER.indexOf(y) * 977), hv = z ? z.d : B.d, el = z ? z.el : B.el, es = z ? kat + z.ac * .8 : kat, L = A.dusT * A.dus ** (es - 1) * (es < 6 ? .62 + es * .063 : 1) * (z && kat < 8 ? .44 + kat * .07 : 1);
  const boss = !z && d.boss, k = boss ? B.boss : z ? hv[(kat - 1) % hv.length] : hv[r() * hv.length | 0], v = boss ? BOSS[k] : D[k], R = RB[v.rol], w = z ? A.zin[z.kural] : [1, 1], o = anaGuc(v.rol), g = 90 * v.s * L * A.vur * w[1] * (boss ? .92 : 1);
  return [{ k, ad: z?.kural === 'suru' ? 'Kırk Cin' : v.ad, el, rol: v.rol, on: boss || v.on, o, m: v.m, boss: v.boss, s: { can: 760 * (boss ? v.c * 1.12 : A.can * HK[v.rol] * v.c) * L * w[0], sg: g, bg: g, sh: 1, zirh: R.zirh * .7, dir: R.dir * .7, krit: 5 }, b: v.b || [['tek', 'hasar', { o, x: 1.6 }], ['hepsi', 'hasar', { o, x: .55 }]], p: v.p }];
}
const HK = { kalkan: 1.15, savasci: 1.05, nisanci: .95, buyucu: .95, destek: .9 };
export const savasKur = (y, kat, e = ekip(y), r) => { const s = new Savas(birlik(e), dusmanlar(y, kat), ZINDAN[y]?.kural || '', r); s.halkaV = dokHasar(s) * (1 + senBon().buyuk); s.isiK = 1 + senBon().krit; return s; };
// ödül -------------------------------------------------
export function odul(y, kat) { const z = ZINDAN[y], es = z ? kat + z.ac * .8 : kat, g = A.odul ** es, o = { altin: Math.round(A.altin * g * (z ? .45 : 1)), ozut: Math.round(A.ozut * g * (z ? 0 : .55)) }; if (y === 'pazar') o.ozut = Math.round(A.ozut * g * 2.4); if (y === 'karasu') o.tas = .5 + kat * .035; if (z && ['silah', 'tilsim', 'zirh'].includes(z.ver)) { o.esya = z.ver; o.sans = .34; } else if (!z) { o.esya = SLOT[kat % 3]; o.sans = .06; } return o; }
export const seviyeE = (y, kat) => ZINDAN[y] ? Math.round(kat + ZINDAN[y].ac * .8) : Math.max(1, Math.round(kat * .9));
export function topla(y, kat, n = 1, r = Math.random) { // n galibiyetlik kazanç
  const o = odul(y, kat), c = { altin: Math.round(o.altin * n * CARP.f()), ozut: o.ozut * n, tas: 0, esya: [], toz: 0 }; if (o.tas) { const t = o.tas * n; c.tas = Math.floor(t) + (r() < t % 1 ? 1 : 0); } if (o.sans) { let m = o.sans * n; m = Math.floor(m) + (r() < m % 1 ? 1 : 0); const g = Math.min(m, 24); for (let i = 0; i < g; i++) c.esya.push(esyaYap(o.esya, seviyeE(y, kat), r)); c.toz = Math.round((m - g) * tozDeger({ n: .7, lv: seviyeE(y, kat) })); } S.altin += c.altin; S.ozut += c.ozut; S.tas += c.tas; S.toz += c.toz; for (const e of c.esya) yerlestir(e); { let m = (y === 'hikaye' ? .045 : .025) * n; m = Math.min(8, Math.floor(m) + (r() < m % 1 ? 1 : 0)); c.sen = []; for (let i = 0; i < m; i++) c.sen.push(senKoy(senYap(null, seviyeE(y, kat), -1, r))); } return c; }
export function kazan(y, kat, r) { const c = topla(y, kat, 1, r), ilk = kat > S.kat[y]; if (ilk) { S.kat[y] = kat; c.ilk = 1; c.ruh = y === 'hikaye' ? (kat % 10 ? 6 : 40) : kat % 5 ? 2 : 15; S.ruh += c.ruh; if (y === 'hikaye' && kat % 10 === 0) c.ozel = senKoy(senYap(null, kat, -1, r, 2)); if (y === 'hikaye') { const k = KATIL[kat]; if (k) c.kah = ekle(k); } } return c; }
export function ekle(k) { if (S.kah[k]) { S.kah[k].pr = (S.kah[k].pr || 0) + 1; return { k, yeni: 0 }; } S.kah[k] = yeniKah(); for (const y in S.ekip) if (S.ekip[y].length < 5) S.ekip[y].push(k); return { k, yeni: 1 }; }
export const CAG = 60;
export function cagir(r = Math.random) { S.ruh -= CAG; S.cag++; S.sans++; let n = r() * 100 < 5 ? 3 : r() * 100 < 28 ? 2 : 1; if (S.sans >= 10 && n < 2) n = 2; if (S.cag % 40 === 0) n = 3; if (n > 1) S.sans = 0; const L = Object.keys(K).filter(k => K[k].n === n), yk = L.filter(k => !S.kah[k]), P = yk.length && r() < .5 ? yk : L; return ekle(P[r() * P.length | 0]); }
export function sevAt(k, n = 1) { const h = S.kah[k]; let i = 0; for (; i < n; i++) { const m = malSev(h.s); if (h.s >= sinir(h) || S.altin < m.altin || S.ozut < m.ozut) break; S.altin -= m.altin; S.ozut -= m.ozut; h.ha += m.altin; h.ho += m.ozut; h.s++; } return i; }
export function yuksel(k) { const h = S.kah[k], m = malYuk(h.y); if (h.s < sinir(h) || S.tas < m) return false; S.tas -= m; h.ht += m; h.y++; return true; }
export function yildiz(k) { const h = S.kah[k], m = parca(h.p); if ((h.pr || 0) < m) return false; h.pr -= m; h.p++; return true; }
export function sifirla(k) { const h = S.kah[k]; S.altin += h.ha; S.ozut += h.ho; S.tas += h.ht; h.ha = h.ho = h.ht = 0; h.s = 1; h.y = 0; }
// oyuncunun kendi kahramanı ------------------------------
export const SSLOT = ['kilic', 'migfer', 'zirh', 'pelerin'];
export const SAD = { kilic: ['Kılıç', ['Köy Kılıcı', 'Demir Pusat', 'Gökbörü Kılıcı', 'Kor Pusatı', 'Gün Kıran']], migfer: ['Miğfer', ['Deri Başlık', 'Demir Miğfer', 'Tuğlu Miğfer', 'Kartal Miğferi', 'Buzul Boynuzu']], zirh: ['Zırh', ['Keçe Yelek', 'Halka Zırh', 'Ak Zırh', 'Ejder Pulu', 'Gök Zırhı']], pelerin: ['Pelerin', ['Yün Pelerin', 'Avcı Pelerini', 'Alaca Pelerin', 'Alev Pelerini', 'Yıldız Pelerini']] };
export const SET = { kilic: ['vur', 'Darbe hasarı', [.08, .15, .25, .4, .6]], migfer: ['krit', 'Ateşin ısınma hızı', [.02, .04, .06, .09, .13]], zirh: ['can', 'Ekibin canı', [.02, .04, .06, .09, .13]], pelerin: ['buyuk', 'Darbenin son vuruşu', [.15, .3, .5, .8, 1.2]] };
export const senAd = e => SAD[e.tur][1][e.n], senDeger = e => SET[e.tur][2][e.n] * (e.tur === 'migfer' ? 1 : 1 + e.lv * .005) * (1 + e.a * .05);
export function senYap(tur, lv, n = -1, r = Math.random, enaz = 0) { if (n < 0) { const q = r() * 100, b = Math.min(10, lv * .08); n = Math.max(enaz, q < 1 + b * .15 ? 4 : q < 5 + b * .5 ? 3 : q < 18 + b ? 2 : q < 50 + b ? 1 : 0); } return { id: S.eid++, tur: tur || SSLOT[r() * 4 | 0], lv, n, a: 0 }; }
export const senEsya = id => S.sen.c.find(e => e.id === id), senTakili = e => S.sen.e[e.tur] === e.id;
export function senBon() { const b = { vur: 0, krit: 0, can: 0, buyuk: 0 }; for (const t of SSLOT) { const e = senEsya(S.sen.e[t]); if (e) b[SET[t][0]] += senDeger(e); } return b; }
export function senKoy(e) { S.sen.c.push(e); if (S.sen.c.length > 32) { const z = S.sen.c.filter(x => !senTakili(x) && x !== e).sort((a, b) => senDeger(a) / SET[a.tur][2][0] - senDeger(b) / SET[b.tur][2][0])[0]; senBoz(z); } return e; }
export function senBoz(e) { S.toz += tozDeger(e) + (e.a ? Math.round(malArt({ ...e, a: 0 }) * e.a * .6) : 0); S.sen.c = S.sen.c.filter(x => x !== e); }
export const senIyi = () => S.sen.c.some(e => { const t = senEsya(S.sen.e[e.tur]); return !t || senDeger(e) > senDeger(t); });
const TEN = ['#e8b88f', '#c98f66', '#8f5f42', '#f3cba8'], RENK = ['#2a1c16', '#8a4a22', '#e0b03a', '#d8dce8', '#c8372c', '#2f7fb8'], SAC = ['kisa', 'uzun', 'orgu', 'alev', 'topuz', 'sakal', 'kel']; export const GOR = { ten: TEN, renk: RENK, sac: SAC };
export function senModel() { const s = S.sen, n = t => senEsya(s.e[t])?.n ?? -1, z = n('zirh'), p = n('pelerin'), k = n('kilic'), g = { ten: TEN[s.ten], sac: [SAC[s.sac], RENK[s.renk]], ust: ['#8a7a62', '#6b5540', '#5f6876', '#e8e4da', '#8f1f26', '#1d2f6b'][z + 1], ust2: ['#5a4a38', '#c9a35a', '#a9b0bd', '#3f7fb8', '#ffcf5a', '#8af4ff'][z + 1], bas: '', sm: n('migfer'), zn: z }; if (z > 0) g.omuz = [0, '#a9b0bd', '#3f7fb8', '#ffcf5a', '#8af4ff'][z]; if (k >= 0) g.sil = 'ks' + k; if (p >= 0) { g.pel = ['#7a765f', '#3f6f3f', '#a8432c', '#e8492f', '#2b2f8f'][p]; g.pelk = ['#5f5b48', '#c9a35a', '#ffcf5a', '#ffd86a', '#8af4ff'][p]; if (p > 2) g.pele = 1; } return ['insansi', g]; }
// çevrimdışı -------------------------------------------
export function uzakta(simdi = Date.now()) { const sn = Math.min(A.dMax, Math.max(0, (simdi - S.son) / 1000)), y = S.kat[S.yer] ? S.yer : 'hikaye', kat = S.kat[y]; if (sn < 60 || !kat) return null; const n = Math.floor(sn / A.tur * .5); if (!n) return null; return { sn, n, y, kat, c: topla(y, kat, n), dolu: sn >= A.dMax }; }
// dokunuş: ekibin ortalama gücünün bir payı, altınla büyür
export const VMAX = 60, dokPay = (n = S.vur) => .2 * (1 + n * .035), vurMal = () => Math.round(60 * 1.15 ** S.vur), dokHasar = sv => { const L = sv.u.filter(u => !u.y); return L.reduce((a, u) => a + u.a[u.o], 0) / L.length * dokPay() * (1 + senBon().vur); };
export function vurAt() { const m = vurMal(); if (S.vur >= VMAX || S.altin < m) return false; S.altin -= m; S.vur++; return true; }
export const acik = y => y === 'hikaye' || S.kat.hikaye >= ZINDAN[y].ac;
// görevler ---------------------------------------------
export const GOREV = [
  ['Bir kahramanın seviyesini 3\'e çıkar', s => Math.max(...Object.values(s.kah).map(h => h.s)), 3, { ruh: 20 }], ['Ateşi 20 kez elden ele ver', s => s.dok, 20, { ruh: 20, altin: 80 }], ['Hikâyede 4. durağı geç', s => s.kat.hikaye, 4, { ruh: 40 }], ['Bir kahraman çağır', s => s.cag, 1, { ruh: 60 }], ['Hikâyede 6. durağı geç, Cin Pazarı açılsın', s => s.kat.hikaye, 6, { ozut: 120 }], ['Cin Pazarı\'nda 3. kata çık', s => s.kat.pazar, 3, { ruh: 60 }], ['İlk bölümü bitir', s => s.kat.hikaye, 10, { ruh: 60, altin: 600 }],
  ['Demirkazık Ocağı\'nda 3. kata çık', s => s.kat.ocak, 3, { toz: 40, ruh: 30 }], ['Bir kahramana 3 eşya tak', s => Math.max(...Object.values(s.kah).map(h => h.e.filter(Boolean).length)), 3, { ruh: 60 }], ['Albastı Kuyusu\'nda 5. kata çık', s => s.kat.kuyu, 5, { ruh: 80 }], ['Bir eşyayı 3 kez güçlendir', s => Math.max(0, ...s.canta.map(e => e.a)), 3, { toz: 80 }], ['8 kahraman topla', s => Object.keys(s.kah).length, 8, { ruh: 60 }], ['Yedi Başlı Sırt\'ta 5. kata çık', s => s.kat.sirt, 5, { ruh: 80 }], ['Kara Su\'da 5. kata çık', s => s.kat.karasu, 5, { ruh: 80, tas: 5 }], ['Bir kahramanı yükselt', s => Math.max(...Object.values(s.kah).map(h => h.y)), 1, { ruh: 80 }], ['Tepegöz\'ü devir', s => s.kat.hikaye, 50, { ruh: 150 }], ['Her zindanda 25. kata çık', s => Math.min(...Object.keys(ZINDAN).map(z => s.kat[z])), 25, { ruh: 200 }], ['15 kahraman topla', s => Object.keys(s.kah).length, 15, { ruh: 150 }], ['Erlik Han\'ı devir', s => s.kat.hikaye, 100, { ruh: 600 }], ['Sonsuz nöbette 150. durağa ulaş', s => s.kat.hikaye, 150, { ruh: 600 }]];
export function gorevAl() { const g = GOREV[S.gor]; if (!g || g[1](S) < g[2]) return null; for (const k in g[3]) S[k] += g[3][k]; S.gor++; return g[3]; }
