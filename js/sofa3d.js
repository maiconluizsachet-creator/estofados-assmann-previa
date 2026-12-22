/* Estofados Assmann · cenas 3D (Three.js)
   1. topo: sofá que troca de tecido e segue o mouse
   2. "por dentro": as camadas do assento se separam com o scroll
   3. "monte o seu": sofá com modelo, largura e tecido escolhidos
   O sofá é uma ilustração; não é a cópia exata de um modelo do catálogo. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const lerp = (a, b, k) => a + (b - a) * k;
// suavização pelo tempo real: igual em tela de 60 Hz, 120 Hz ou computador lento
let F = 1; const ease = n => 1 - (1 - n) ** F;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- peças ---------- */
// caixa de cantos arredondados, com almofada (puff) e capitonê (tuft) na face escolhida
function pad(w, h, d, { r = .05, puff = 0, axis = 'y', nx = 0, ny = 0, tuft = .03 } = {}) {
  const dense = nx > 0 || puff > 0;
  const s = n => Math.max(6, Math.round(n * (dense ? 34 : 14)));
  let g = new THREE.BoxGeometry(w, h, d, s(w), s(h), s(d));
  g.deleteAttribute('uv'); g.deleteAttribute('normal');
  g = mergeVertices(g, 1e-4);
  const p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
  const H = new THREE.Vector3(w / 2, h / 2, d / 2);
  r = Math.min(r, H.x, H.y, H.z);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    c.set(clamp(v.x, -H.x + r, H.x - r), clamp(v.y, -H.y + r, H.y - r), clamp(v.z, -H.z + r, H.z - r));
    v.sub(c); if (v.lengthSq() > 0) v.setLength(r); v.add(c);
    if (dense) {
      const top = axis === 'y' ? v.y > 0 : v.z > 0;
      const a = v.x / H.x, b = axis === 'y' ? v.z / H.z : v.y / H.y;
      const dome = Math.max(0, 1 - a ** 4) * Math.max(0, 1 - b ** 4);
      let o = puff * dome;
      if (nx) {
        const W = w / nx, B = (axis === 'y' ? d : h) / ny;
        const gx = (v.x + H.x) / W, gb = (axis === 'y' ? v.z + H.z : v.y + H.y) / B;
        const fx = Math.abs(gx - Math.round(gx)) * W, fb = Math.abs(gb - Math.round(gb)) * B;
        const inX = Math.round(gx) > 0 && Math.round(gx) < nx, inB = Math.round(gb) > 0 && Math.round(gb) < ny;
        if (inX && inB) o -= tuft * 1.25 * Math.exp(-(fx * fx + fb * fb) / .0016);
        if (inX) o -= tuft * .5 * Math.exp(-fx * fx / .00035) * dome;
        if (inB) o -= tuft * .5 * Math.exp(-fb * fb / .00035) * dome;
      }
      if (top) { if (axis === 'y') v.y += o; else v.z += o; }
    }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

const WHITE = new THREE.Color('#fff');
const fabric = color => new THREE.MeshPhysicalMaterial({ color, roughness: .9, sheen: .55, sheenRoughness: .5, sheenColor: new THREE.Color(color).lerp(WHITE, .25), envMapIntensity: .38 });
function paint(m, hex) { m.userData.to = new THREE.Color(hex); }
function easePaint(m) {
  if (!m.userData.to) return;
  m.color.lerp(m.userData.to, ease(.09)); m.sheenColor.copy(m.color).lerp(WHITE, .25);
}

/* sofá: tipo 'reto' | 'retratil' | 'chaise', largura em metros */
function sofa(mat, { W = 2.4, tipo = 'reto' } = {}) {
  const G = new THREE.Group(), feet = new THREE.MeshStandardMaterial({ color: '#3b2a20', roughness: .5 });
  const add = (g, x, y, z, m = mat, par = G) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const arm = .2, D = .98, inner = W - arm * 2, n = inner > 2.35 ? 3 : inner < 1.25 ? 1 : 2, mw = inner / n;
  // costas e braços
  add(pad(inner + .02, .62, .16, { r: .04 }), 0, .41, -D / 2 + .08);
  [-1, 1].forEach(s => {
    if (tipo === 'chaise' && s === 1) return;
    const x = s * (W / 2 - arm / 2);
    add(pad(arm, .54, D, { r: .045 }), x, .33, 0);
    add(pad(arm + .06, .12, D * .96, { r: .055, puff: .025 }), x, .635, .01);
  });
  if (tipo === 'chaise') add(pad(arm, .5, D * .5, { r: .045 }), W / 2 - arm / 2, .31, -D / 4);
  const seats = [];
  for (let i = 0; i < n; i++) {
    const last = tipo === 'chaise' && i === n - 1;
    const x = -inner / 2 + mw * (i + .5), S = new THREE.Group(); S.position.x = x; G.add(S);
    const dep = last ? 1.55 : D - .2, w = last ? mw + arm - .012 : mw - .012, sx = last ? arm / 2 : 0;
    const z = -D / 2 + .18 + dep / 2;
    add(pad(w, .24, dep, { r: .025 }), sx, .2, z, mat, S);
    add(pad(w + .004, .17, dep + .03, { r: .06, puff: .03, nx: 3, ny: last ? 5 : 3, tuft: .022 }), sx, .405, z + .015, mat, S);
    if (!last) seats.push(S);
    // encosto
    const B = new THREE.Group(); B.position.set(x, .46, -D / 2 + .17); G.add(B);
    add(pad(mw - .02, .52, .2, { r: .075, puff: .05, axis: 'z', nx: 4, ny: 3, tuft: .032 }), 0, .27, .09, mat, B);
    B.rotation.x = tipo === 'retratil' ? -.34 : -.16;
  }
  const f = new THREE.CylinderGeometry(.028, .02, .085, 16), zz = D / 2 - .1;
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => add(f, a * (W / 2 - .1), .043, tipo === 'chaise' && a > 0 && b > 0 ? 1.13 : b * zz, feet));
  G.userData = { seats, open: tipo === 'retratil' ? 1 : 0, k: 0 };
  return G;
}

/* ---------- palco: câmera, luz, sombra e laço que só roda na tela ---------- */
function stage(canvas, { fov = 28, shadow = .62 } = {}) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(innerWidth < 700 ? 1.6 : 2, devicePixelRatio || 1));
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .98;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, 1, .1, 60);
  scene.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
  const key = new THREE.DirectionalLight('#fff4e6', 2.1); key.position.set(-2.6, 4.6, 3.4); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 7; key.shadow.bias = -.0006; key.shadow.normalBias = .02;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
  const rim = new THREE.DirectionalLight('#ffd9cf', 1.1); rim.position.set(3.5, 2.2, -2.5);
  scene.add(key, rim);
  // sombra de contato: mancha macia no chão, sem borda dura
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), gr = x.createRadialGradient(128, 128, 10, 128, 128, 128);
  [[0, 1], [.45, .72], [.75, .22], [1, 0]].forEach(([o, al]) => gr.addColorStop(o, `rgba(24,14,10,${al})`)); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: shadow, depthWrite: false, toneMapped: false }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = .003; scene.add(floor);
  const S = { R, scene, cam, floor, canvas, asp: 1, on: false, frame: null };
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; R.setSize(w, h, false); S.asp = cam.aspect = w / h; cam.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(canvas); size();
  let t0 = 0;
  const loop = t => { if (!S.on) return; F = clamp((t - t0) / 16.7, .2, 9); t0 = t; if (S.frame) S.frame(t / 1000); R.render(scene, cam); requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { const was = S.on; S.on = e.isIntersecting; if (S.on && !was) requestAnimationFrame(loop); }).observe(canvas);
  return S;
}
// arrastar para girar (o scroll vertical continua livre)
function drag(el) {
  const d = { x: 0 }; let last = null;
  el.addEventListener('pointerdown', e => { last = e.clientX; });
  addEventListener('pointermove', e => { if (last === null) return; d.x += (e.clientX - last) * .008; last = e.clientX; });
  addEventListener('pointerup', () => { last = null; }); addEventListener('pointercancel', () => { last = null; });
  return d;
}

/* ---------- 1. topo ---------- */
function hero() {
  const cv = document.getElementById('hero3d'); if (!cv) return;
  const S = stage(cv), mat = fabric('#B5532F'), G = sofa(mat, { W: 2.45 });
  S.scene.add(G); G.add(S.floor); S.floor.scale.set(3.3, 1.9, 1);
  const d = drag(cv), m = { x: 0, y: 0 }, c = { x: 0, y: 0 };
  addEventListener('pointermove', e => { m.x = e.clientX / innerWidth - .5; m.y = e.clientY / innerHeight - .5; }, { passive: true });
  addEventListener('as:tecido', e => paint(mat, e.detail));
  let born = null;
  S.frame = t => {
    if (born === null) born = t;
    easePaint(mat); const e = 1 - (1 - Math.min(1, (t - born) * .8)) ** 3;
    c.x = lerp(c.x, m.x, ease(.05)); c.y = lerp(c.y, m.y, ease(.05));
    G.rotation.y = -.42 + Math.sin(t * .35) * .12 + c.x * .5 + d.x + (1 - e) * -1.1;
    const open = .5 - .5 * Math.cos(Math.max(0, t % 14 - 5) / 9 * Math.PI * 2); // o assento abre e fecha de tempos em tempos
    G.userData.seats.forEach((s, i) => { s.position.z = lerp(s.position.z, (i ? open : 0) * .3, ease(.06)); });
    const mob = S.asp < .9, dist = mob ? 11 : clamp(9.8 / S.asp, 5.75, 8.4);
    S.cam.position.set(0, 1.55 - c.y * .5, dist); S.cam.lookAt(0, mob ? .42 : .52, 0);
  };
}

/* ---------- 2. por dentro ---------- */
class Helix extends THREE.Curve {
  getPoint(t, o = new THREE.Vector3()) { const a = t * Math.PI * 2 * 5; return o.set(Math.cos(a) * .058, (t - .5) * .16, Math.sin(a) * .058); }
}
function layers(root) {
  const L = [], W = 1.5, D = 1.15;
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .75, ...o });
  const layer = y => { const g = new THREE.Group(); g.userData = { y }; g.position.y = y; root.add(g); L.push(g); return g; };
  const box = (g, w, h, d, x, y, z, m, r = .012) => { const o = new THREE.Mesh(pad(w, h, d, { r }), m); o.position.set(x, y, z); g.add(o); };
  // estrutura de eucalipto
  const wood = std('#C08A55', { roughness: .6 }), wood2 = std('#A97343', { roughness: .6 });
  let g = layer(.16);
  [-1, 1].forEach(s => {
    box(g, W, .2, .055, 0, 0, s * (D / 2 - .03), wood); box(g, .055, .2, D - .1, s * (W / 2 - .03), 0, 0, wood2);
    [-1, 1].forEach(q => box(g, .07, .3, .07, s * (W / 2 - .09), -.02, q * (D / 2 - .1), wood2));
  });
  box(g, .06, .12, D - .1, 0, .02, 0, wood2);
  // percintas elásticas trançadas
  g = layer(.275); const st = std('#2B2A2E', { roughness: .9 }), st2 = std('#C4141B', { roughness: .85 });
  for (let i = 0; i < 6; i++) box(g, .13, .012, D, -W / 2 + .16 + i * (W - .32) / 5, (i % 2) * .006, 0, st, .005);
  for (let i = 0; i < 5; i++) box(g, W, .012, .11, 0, .012 + (i % 2) * .006, -D / 2 + .15 + i * (D - .3) / 4, st2, .005);
  // molas ensacadas
  g = layer(.38);
  const nx = 9, nz = 7, N = nx * nz, M = new THREE.Matrix4(); let k = 0;
  const coil = new THREE.InstancedMesh(new THREE.TubeGeometry(new Helix(), 90, .0055, 6), std('#D7DADF', { metalness: .9, roughness: .25 }), N);
  const bag = new THREE.InstancedMesh(new THREE.CylinderGeometry(.072, .072, .165, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#fff', transparent: true, opacity: .32, side: THREE.DoubleSide, roughness: 1, depthWrite: false }), N);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { M.setPosition(-W / 2 + .1 + i * (W - .2) / (nx - 1), 0, -D / 2 + .1 + j * (D - .2) / (nz - 1)); coil.setMatrixAt(k, M); bag.setMatrixAt(k++, M); }
  coil.frustumCulled = bag.frustumCulled = false; g.add(coil, bag);
  // espuma, fibra e tecido
  g = layer(.545); g.add(new THREE.Mesh(pad(W, .14, D, { r: .03 }), std('#E9C96A', { roughness: 1 })));
  g = layer(.655); g.add(new THREE.Mesh(pad(W + .01, .07, D + .01, { r: .034, puff: .02, nx: 7, ny: 5, tuft: .02 }), std('#FFFFFF', { roughness: 1 })));
  g = layer(.73); const mat = fabric('#B5532F'); g.add(new THREE.Mesh(pad(W + .05, .1, D + .05, { r: .05, puff: .05, nx: 4, ny: 3, tuft: .035 }), mat));
  root.traverse(o => { if (o.isMesh && o !== bag) o.castShadow = o.receiveShadow = true; });
  return { L, mat };
}
function inside() {
  const cv = document.getElementById('ins3d'), sec = document.getElementById('por-dentro'); if (!cv) return;
  const S = stage(cv, { fov: 26, shadow: .9 }), root = new THREE.Group(); S.scene.add(root); root.add(S.floor); S.floor.scale.set(2.5, 2.1, 1);
  S.R.toneMappingExposure = 1.05;
  const { L, mat } = layers(root);
  addEventListener('as:tecido', e => paint(mat, e.detail));
  const li = [...sec.querySelectorAll('li')]; let p = 0, cur = -1;
  S.frame = t => {
    easePaint(mat);
    const r = sec.getBoundingClientRect(); p = lerp(p, clamp(-r.top / (r.height - innerHeight), 0, 1), ease(.12));
    const ex = clamp(p / .1, 0, 1) * (1 - clamp((p - .92) / .08, 0, 1)), e = ex * ex * (3 - 2 * ex);
    const a = clamp(Math.floor((p - .04) / .9 * 6), 0, 5);
    if (a !== cur) { cur = a; li.forEach((x, i) => x.classList.toggle('on', i === a)); }
    const mob = innerWidth <= 860;
    L.forEach((g, i) => {
      const y = g.userData.y + e * i * (mob ? .24 : .3), act = i === a && e > .5;
      g.position.y = lerp(g.position.y, y, ease(.2));
      g.position.z = lerp(g.position.z, act ? .34 : 0, ease(.09)); g.position.x = lerp(g.position.x, act ? -.1 : 0, ease(.09));
    });
    root.rotation.y = -.55 + p * .9 + Math.sin(t * .4) * .04;
    const mid = .45 + e * (mob ? .6 : .78);
    S.cam.position.set(0, mid + 1.75, mob ? 7.4 : clamp(7.6 / S.asp + 1.2, 6.8, 9)); S.cam.lookAt(0, mid, 0);
  };
}

/* ---------- 3. monte o seu ---------- */
function config() {
  const cv = document.getElementById('cfg3d'); if (!cv) return;
  const S = stage(cv, { shadow: .6 }), mat = fabric('#B5532F'), d = drag(cv);
  let G = null, W = 2.4, key = '', timer;
  const build = o => {
    const k = o.tipo + o.w; if (k === key) return; key = k;
    const old = G; G = sofa(mat, { W: o.w / 100, tipo: o.tipo }); W = o.w / 100;
    if (old) { S.scene.remove(old); old.traverse(x => { if (x.geometry && x !== S.floor) x.geometry.dispose(); }); }
    G.add(S.floor); S.floor.scale.set(W * 1.32, o.tipo === 'reto' ? 1.9 : 2.7, 1); S.floor.position.z = o.tipo === 'reto' ? 0 : .25; S.scene.add(G);
  };
  addEventListener('as:cfg', e => { paint(mat, e.detail.cor); clearTimeout(timer); timer = setTimeout(() => build(e.detail), 60); });
  const first = window.AS_CFG || { tipo: 'reto', w: 240, cor: '#B5532F' };
  build(first); paint(mat, first.cor);
  let dist = 7;
  S.frame = t => {
    easePaint(mat); const u = G.userData;
    u.k = lerp(u.k, u.open, ease(.07)); u.seats.forEach(s => { s.position.z = u.k * .42; });
    G.rotation.y = -.45 + Math.sin(t * .4) * .1 + d.x;
    dist = lerp(dist, (2.3 + W * 1.5) * clamp(1.35 / S.asp, .95, 1.6), ease(.08));
    S.cam.position.set(0, 1.75, dist); S.cam.lookAt(0, .42, .1);
  };
}

[hero, inside, config].forEach(f => { try { f(); } catch (e) { console.warn('3D indisponível:', e); document.documentElement.classList.add('no3d'); } });
