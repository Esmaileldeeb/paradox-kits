/* Paradox Hub — interactive 3D viewer (three.js, works offline)
 *   openKit(el, kit, opts)   the assembled kit with its circuit
 *   openPart(el, url, opts)  one printed part
 * Both return { dispose(), … }. Loaded on demand by js/viewer3d.js.
 */
import { THREE, V, make, mat } from './parts.js';
import { KITS } from './kits.js';
import { OrbitControls } from '../../vendor/three/OrbitControls.js';
import { STLLoader } from '../../vendor/three/STLLoader.js';
import { RoomEnvironment } from '../../vendor/three/RoomEnvironment.js';
import { toCreasedNormals } from '../../vendor/three/BufferGeometryUtils.js';

const rad = a => a * Math.PI / 180;
// small display mesh written by showcase/build.js: counts, origin, size, 16-bit corners, triangles
function unpack(b) {
  const h = new DataView(b), n = h.getUint32(0, true), m = h.getUint32(4, true), q = new Uint16Array(b, 32, n * 3), p = new Float32Array(n * 3);
  for (let i = 0; i < p.length; i++) p[i] = h.getFloat32(8 + (i % 3) * 4, true) + q[i] / 65535 * h.getFloat32(20 + (i % 3) * 4, true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, 32 + n * 6, m), 1)); return g;
}
const partUrl = (kit, file) => (window.PX_SHOWCASE ? `models/${kit}/${file}.bin` : `/files/3d/${kit}/stl/${file}.stl`);
const stlCache = new Map();
const stl = url => { if (!stlCache.has(url)) { const p = fetch(url).then(r => { if (!r.ok) throw new Error(url + ' ' + r.status); return r.arrayBuffer(); }).then(b => toCreasedNormals(url.endsWith('.bin') ? unpack(b) : new STLLoader().parse(b), rad(32))); p.catch(() => stlCache.delete(url)); stlCache.set(url, p); } return stlCache.get(url); };

function stage(el, { transparent = false, shadows = true, dpr } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: transparent });
  renderer.setPixelRatio(dpr || Math.min(devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = shadows; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
  const canvas = renderer.domElement; canvas.className = 'v3-canvas'; el.appendChild(canvas);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 5, 6000);
  const pm = new THREE.PMREMGenerator(renderer); const env = pm.fromScene(new RoomEnvironment(), 0.04); scene.environment = env.texture; scene.environmentIntensity = 0.42; pm.dispose();
  const sun = new THREE.DirectionalLight('#fff7ea', 1.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.6; scene.add(sun, sun.target, new THREE.HemisphereLight('#ffffff', '#8fa6bf', 0.45));
  const root = new THREE.Group(); root.rotation.x = -Math.PI / 2; scene.add(root);           // OpenSCAD z-up -> three.js y-up
  const ctl = new OrbitControls(cam, canvas); ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.maxPolarAngle = Math.PI * 0.62;
  let on = true, need = 2; const ticks = new Set(), clock = new THREE.Clock();
  const invalidate = (n = 2) => { need = Math.max(need, n); };
  ctl.addEventListener('change', () => invalidate());
  const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); invalidate(); };
  const ro = new ResizeObserver(size); ro.observe(el); size();
  const loop = () => { if (!on) return; requestAnimationFrame(loop); const dt = Math.min(clock.getDelta(), 0.05); if (document.hidden) return; let busy = false; ticks.forEach(f => { if (f(dt)) busy = true; }); ctl.update(); if (busy || need > 0) { need--; renderer.render(scene, cam); } };
  function frame(obj, dir, fill = 1) {
    obj.updateWorldMatrix(true, true); const b = new THREE.Box3().setFromObject(obj); if (b.isEmpty()) return; const c = b.getCenter(V(0, 0, 0)), mid = c.clone(), d = dir.clone().normalize();
    // fit the real points of the model, so flat and lopsided kits fill the picture too
    const pts = []; obj.traverseVisible(o => { if (!o.isMesh || !o.geometry.attributes.position || o.isInstancedMesh) return; const p = o.geometry.attributes.position, step = Math.max(1, Math.floor(p.count / 400)); for (let i = 0; i < p.count; i += step) pts.push(V(0, 0, 0).fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); });
    cam.position.copy(c).add(d); cam.lookAt(c); cam.updateMatrixWorld(); const q = cam.quaternion.clone(), qi = q.clone().invert(), ty = Math.tan(rad(cam.fov / 2)), tx = ty * cam.aspect, v = V(0, 0, 0); let dist = 0;
    for (let k = 0; k < 5; k++) {
      dist = 0; for (const p of pts) { v.copy(p).sub(c).applyQuaternion(qi); dist = Math.max(dist, Math.abs(v.x) / tx + v.z, Math.abs(v.y) / ty + v.z); }
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of pts) { v.copy(p).sub(c).applyQuaternion(qi); const w = dist - v.z; x0 = Math.min(x0, v.x / w); x1 = Math.max(x1, v.x / w); y0 = Math.min(y0, v.y / w); y1 = Math.max(y1, v.y / w); }
      c.add(V((x0 + x1) / 2 * dist, (y0 + y1) / 2 * dist, 0).applyQuaternion(q));
    }
    dist *= 1.08 / fill; ctl.target.copy(c); cam.position.copy(c).addScaledVector(d, dist); cam.near = dist / 50; cam.far = dist * 20; cam.updateProjectionMatrix(); ctl.minDistance = dist * 0.15; ctl.maxDistance = dist * 3;
    const r = b.getSize(V(0, 0, 0)).length() / 2; sun.target.position.copy(mid); sun.position.copy(mid).add(V(-0.32, 1.75, 0.5).multiplyScalar(r * 1.6)); const s = sun.shadow.camera; s.left = s.bottom = -r * 1.25; s.right = s.top = r * 1.25; s.near = 1; s.far = r * 5; s.updateProjectionMatrix(); invalidate(4);
    return { b, r, c: mid };
  }
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.2 })); floor.receiveShadow = true; scene.add(floor);
  loop();
  return { renderer, scene, cam, ctl, root, ticks, invalidate, frame, floor, size, canvas, dispose() { on = false; ro.disconnect(); ctl.dispose(); env.dispose(); scene.traverse(o => { if (o.userData.own) o.geometry.dispose(); }); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); } };
}

export async function openKit(el, kit, opts = {}) {
  const def = KITS[kit.id]; if (!def) return null;
  const st = stage(el, opts), { root, ticks, invalidate } = st;
  const plastic = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0, ...o });
  const parts = [], groups = [], glow = [], terms = {}, state = { ex: 0, exT: 0, on: false, xray: false, wires: true, level: 3, sel: null, spin: false }; let boardEl = null, dead = false;
  const rotOf = r => new THREE.Euler(rad(r[0]), rad(r[1]), rad(r[2]), 'ZYX');
  const printed = Object.fromEntries(kit.levels.flatMap((l, i) => (l.printed || []).map(p => [p.file, { ...p, level: i + 1 }])));
  const nl = window.CIRCUIT.netlist(kit), boxOf = id => nl && nl.boxes.find(b => b.ids.includes(id)), B = nl && nl.board;

  async function build(list, parent, lv = 1) {
    await Promise.all(list.map(async it => {
      const holder = new THREE.Group(); holder.position.set(...it.at); holder.rotation.copy(rotOf(it.rot)); const level = Math.max(lv, it.lv || 1);
      const rec = { it, holder, home: V(...it.at), ex: V(...(it.ex || [0, 0, 0])), level, name: it.name }; parent.add(holder);
      if (it.kids) {
        const inner = new THREE.Group(); holder.add(inner); rec.inner = inner; groups.push(rec);
        if (it.pose) inner.rotation.z = rad(it.pose);
        await build(it.kids, inner, level); return;
      }
      if (it.file) {
        let g = await stl(partUrl(kit.id, it.file)); if (dead) return;
        if (it.clip) { const p = g.attributes.position, n = g.attributes.normal, a = [], b = []; for (let i = 0; i < p.count; i += 3) { const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3; if (x >= it.clip[0] && x < it.clip[1]) for (let j = i; j < i + 3; j++) { a.push(p.getX(j), p.getY(j), p.getZ(j)); b.push(n.getX(j), n.getY(j), n.getZ(j)); } } g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b, 3)); }
        const m = plastic(it.color || kit.color, it.shade ? { transparent: true, opacity: 0.72 } : {}); if (it.mirror) m.side = THREE.DoubleSide;
        let mats = m;
        if (it.stripes) { const p = g.attributes.position, hit = [], rest = []; for (let i = 0; i < p.count; i += 3) { const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3; (it.stripes.some(([a, b]) => y > a && y < b) ? hit : rest).push(i, i + 1, i + 2); } g = g.clone(); g.setIndex([...rest, ...hit]); g.addGroup(0, rest.length, 0); g.addGroup(rest.length, hit.length, 1); rec.mat2 = plastic('#22262d'); mats = [m, rec.mat2]; }
        const o = new THREE.Mesh(g, mats); o.castShadow = o.receiveShadow = true; if (it.mirror) holder.scale.x = -1; holder.add(o); rec.printed = printed[it.file] || { name: { en: it.file, ar: it.file } }; rec.mat = m; rec.shade = it.shade;
      } else {
        const o = make(it.type, it, B); if (it.small) o.scale.setScalar(it.h / 18.5 < 0.6 ? 0.5 : 1); holder.add(o); rec.el = o; const t = o.userData;
        if (t.glow) t.glow.forEach(m => glow.push({ m, id: it.blink || it.comp, rgb: t.rgb }));
        if (it.board) boardEl = o; if (it.comp && !it.motor) terms[it.comp] = o; if (it.id) terms[it.id] = o;
        if (it.type === 'wheel65') { rec.inner = o; groups.push(rec); }
        const bx = it.comp && boxOf(it.comp); rec.box = bx; rec.name = rec.name || (bx && bx.name) || (it.board && { en: B.name, ar: B.name });
      }
      holder.traverse(c => { c.userData.rec = rec; }); parts.push(rec);
    }));
  }
  await build(def.items, root); if (dead) return null;

  // ---- wires: same netlist as the diagram
  const wireRoot = new THREE.Group(); root.add(wireRoot); let wires = [];
  const boardTerm = p => { const t = boardEl.userData.terms; return t['L' + p] || t['R' + p]; };
  const wmat = new Map(), wireMat = c => { if (!wmat.has(c)) wmat.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 })); return wmat.get(c); };
  const inRoot = (o, v) => root.worldToLocal(o.localToWorld(v.clone()));
  function wirePath(a, b, i, lift) { const d = a.distanceTo(b), up = Math.min(6 + d * 0.16, 34) * (def.wire ?? 1) + lift + (i % 5) * 1.3 * (def.wire ?? 1), s = ((i % 7) - 3) * 0.7, m1 = a.clone().lerp(b, 0.22), m2 = a.clone().lerp(b, 0.78); m1.z = Math.max(a.z, b.z * 0.6 + a.z * 0.4) + up; m2.z = Math.max(b.z, a.z * 0.6 + b.z * 0.4) + up * 0.7; m1.x += s; m2.y += s; return new THREE.CatmullRomCurve3([a, a.clone().add(V(0, 0, 4)), m1, m2, b.clone().add(V(0, 0, 1.5)), b], false, 'centripetal'); }
  function buildWires() {
    wires.forEach(w => { w.mesh.geometry.dispose(); wireRoot.remove(w.mesh); }); wires = []; if (!nl || !boardEl) return; root.updateWorldMatrix(true, true);
    const src = {}, ends = []; const shown = id => { const r = parts.find(p => p.it.comp === id && !p.it.motor); return r && r.level <= state.level; };
    // where each off-board power net starts
    for (const b of nl.boxes) if (b.supply && terms[b.id]) for (const x of b.terms) if (x.net && !(x.net in nl.board.nets) && !src[x.net]) src[x.net] = { o: terms[b.id], v: terms[b.id].userData.terms[x.t], id: b.id };
    let i = 0;
    for (const b of nl.boxes) { const o = terms[b.id]; if (!o || !shown(b.id)) continue;
      for (const x of b.terms) { const v = o.userData.terms[x.t]; if (!v) continue; if (x.via) { const d = terms[x.via]; if (d && d.userData.terms[x.at]) ends.push([inRoot(d, d.userData.terms[x.at]), inRoot(o, v), x.color, [...b.ids, x.via]]); continue; } const pin = x.pin || nl.board.nets[x.net]; let from;
        if (pin && boardTerm(pin)) from = inRoot(boardEl, boardTerm(pin)); else if (src[x.net] && src[x.net].o !== o) from = inRoot(src[x.net].o, src[x.net].v); else continue;
        ends.push([from, inRoot(o, v), x.color, b.ids]); } }
    for (const [c, a, to, b, color] of def.leads || []) if (terms[c] && terms[to] && shown(c)) ends.push([inRoot(terms[c], terms[c].userData.terms[a]), inRoot(terms[to], terms[to].userData.terms[b]), color, [c]]);
    // motor leads: driver outputs to the motors themselves
    const mot = parts.filter(p => p.it.motor);
    if (mot.length && terms.drive) mot.forEach((m, k) => ['A', 'B'].forEach((s, j) => ends.push([inRoot(terms.drive, terms.drive.userData.terms[(k ? 'B' : 'A') + (j + 1)]), inRoot(m.el, m.el.userData.terms[s]), j ? '#1f2937' : '#e5383b', ['drive']])));
    else mot.forEach(m => { const u = terms[m.it.comp]; if (u) ends.push([inRoot(u, u.userData.terms.M), inRoot(m.el, m.el.userData.terms.M), '#e67700', [m.it.comp]]); });
    for (const [a, b, c, ids] of ends) { const g = new THREE.TubeGeometry(wirePath(a, b, i++, 0), 28, 0.62, 6); const mesh = new THREE.Mesh(g, wireMat(c)); mesh.castShadow = true; mesh.userData.own = true; wireRoot.add(mesh); wires.push({ mesh, ids, c }); }
    paint();
  }

  // ---- looks: selection, x-ray, levels
  const dimM = new THREE.MeshStandardMaterial({ color: '#b8c4d1', transparent: true, opacity: 0.12, depthWrite: false }), hotM = new Map();
  function paint() {
    const sel = state.sel, ids = sel && sel.box ? sel.box.ids : sel && sel.it.comp ? [sel.it.comp] : null;
    for (const p of parts) { p.holder.visible = p.level <= state.level;
      if (p.mat) { const isSel = sel === p, ghost = state.xray || !!(ids && !isSel), tr = ghost || !!p.shade; if (p.mat.transparent !== tr) { p.mat.transparent = tr; p.mat.needsUpdate = true; if (p.mat2) p.mat2.needsUpdate = true; } p.mat.opacity = ghost ? 0.16 : p.shade ? 0.72 : 1; p.mat.depthWrite = !ghost; p.mat.emissive.set(isSel ? '#0fb9be' : '#000'); p.mat.emissiveIntensity = isSel ? 0.35 : 0; p.holder.children[0].castShadow = !ghost; if (p.mat2) for (const k of ['transparent', 'opacity', 'depthWrite']) p.mat2[k] = p.mat[k]; } }
    groups.forEach(g => { if (g.it.kids) g.holder.visible = g.level <= state.level; });
    wireRoot.visible = state.wires; wires.forEach(w => { const hot = !ids || w.ids.some(x => ids.includes(x)); w.mesh.material = hot ? wireMat(w.c) : dimM; w.mesh.scale.setScalar(1); });
    invalidate(3);
  }

  // ---- motion
  const moved = () => { for (const p of [...parts, ...groups]) p.holder.position.copy(p.home).addScaledVector(p.ex, state.ex); };
  // where the camera should stand once the parts have moved to v, keeping the angle the student chose
  let goal = null; st.ctl.addEventListener('start', () => { goal = null; });
  function aim(v) { const cur = state.ex, p0 = st.cam.position.clone(), t0 = st.ctl.target.clone(), w = wireRoot.visible; state.ex = v; moved(); wireRoot.visible = false; const g = st.frame(root, p0.clone().sub(t0), opts.fill || 1); wireRoot.visible = w; if (g) { st.floor.position.set(g.c.x, def.ground ?? 0, g.c.z); st.floor.scale.setScalar(g.r * 3); } goal = { p: st.cam.position.clone(), t: st.ctl.target.clone() }; st.cam.position.copy(p0); st.ctl.target.copy(t0); state.ex = cur; moved(); }
  let time = 0, wireT = 0;
  const loopItem = def.items.find(i => i.loop), beads = []; if (loopItem) { const pts = [...loopItem.path, [29, 54], [29, 29]].map(p => V(p[0], p[1], 10.6)); const c = new THREE.CurvePath(); pts.slice(1).forEach((p, i) => c.add(new THREE.LineCurve3(pts[i], p))); for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1.9, 12, 8), new THREE.MeshStandardMaterial({ color: '#ffe066', emissive: '#ffd43b', emissiveIntensity: 1.4 })); m.visible = false; root.add(m); beads.push([m, c, i / 16]); } }
  const moving = groups.some(g => g.it.sweep || g.it.swing);
  ticks.add(dt => {
    let busy = false;
    if (goal) { const f = Math.min(1, dt * 6); st.cam.position.lerp(goal.p, f); st.ctl.target.lerp(goal.t, f); if (st.cam.position.distanceTo(goal.p) < 0.5) goal = null; busy = true; }
    if (Math.abs(state.ex - state.exT) > 0.001) { state.ex += (state.exT - state.ex) * Math.min(1, dt * 7); if (Math.abs(state.ex - state.exT) <= 0.001) state.ex = state.exT; moved(); busy = true; if (state.wires) { wireT += dt; if (wireT > 0.08 || state.ex === state.exT) { wireT = 0; buildWires(); } } }
    if (state.spin) { const a = dt * 0.35, o = st.cam.position.clone().sub(st.ctl.target).applyAxisAngle(V(0, 1, 0), a); st.cam.position.copy(st.ctl.target).add(o); busy = true; }
    if (state.on) {
      time += dt; busy = true;
      for (const g of groups) { const i = g.inner; if (g.it.spin) i.rotation[g.it.kids ? 'z' : 'y'] += dt * 5 * g.it.spin; if (g.it.sweep) { const [ax, amp, f] = g.it.sweep; i.rotation[ax] = rad((ax === 'z' && g.it.pose || 0) + Math.sin(time * f * 2) * amp); } if (g.it.swing) i.rotation[g.it.swing[0]] = rad(g.it.swing[1]) * (0.5 - 0.5 * Math.cos(time * 1.1)); }
      const ph = time % 6, order = { red: ph < 2.6, yellow: ph >= 5, green: ph >= 2.6 && ph < 5 };
      glow.forEach(({ m, id, rgb }) => { if (rgb) { m.emissive.setHSL((time * 0.12) % 1, 0.9, 0.55); m.color.copy(m.emissive); } m.emissiveIntensity = id in order ? (order[id] ? 2.4 : 0.05) : rgb ? 2 : 1.5 + Math.sin(time * 3) * 0.7; });
      beads.forEach(([m, c, o]) => { m.visible = state.ex < 0.02; c.getPointAt(1 - (o + time * 0.09) % 1, m.position); });
      if (moving && state.wires) { wireT += dt; if (wireT > 0.1) { wireT = 0; buildWires(); } }
    }
    return busy;
  });

  // ---- pointer: hover label + click to select
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(); let down = null, hoverT = 0;
  const hit = e => { const r = st.canvas.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(mouse, st.cam); const h = ray.intersectObjects(parts.filter(p => p.holder.visible && !(p.mat && (state.xray || p.mat.opacity < 0.2))).map(p => p.holder), true)[0]; return h ? h.object.userData.rec : null; };
  st.canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  st.canvas.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { const p = hit(e); api.select(p && (p.name || p.printed) ? (p === state.sel ? null : p) : null); } down = null; });
  st.canvas.addEventListener('pointermove', e => { if (e.buttons || performance.now() - hoverT < 60) return; hoverT = performance.now(); const p = hit(e); opts.onHover && opts.onHover(p && infoOf(p), e); st.canvas.style.cursor = p ? 'pointer' : 'grab'; });
  st.canvas.addEventListener('pointerleave', () => opts.onHover && opts.onHover(null));
  const infoOf = p => ({ rec: p, name: p.name || (p.printed && p.printed.name), printed: p.printed && p.it.file ? { ...p.printed, file: p.it.file } : null, box: p.box, level: p.level });

  const view = () => { const [x, y, z] = def.view; return V(x, z, -y); };
  const ground = () => { const g = st.frame(root, view(), opts.fill || 1); if (!g) return; st.floor.position.set(g.c.x, def.ground ?? 0, g.c.z); st.floor.scale.setScalar(g.r * 3); };
  moved(); buildWires(); paint(); ground();
  const api = {
    state, parts, dispose() { dead = true; st.dispose(); },
    list: () => { const seen = new Set(); return parts.filter(p => p.name || p.printed).map(infoOf).filter(i => { const k = (i.printed ? 'p' + i.printed.file : 'e' + (i.box ? i.box.id : i.name.en)); if (seen.has(k)) return false; seen.add(k); return true; }).sort((a, b) => !!a.printed - !!b.printed || a.level - b.level); },
    explode(v) { state.exT = v; aim(v); invalidate(); }, power(v) { state.on = v; if (!v) { glow.forEach(g => { g.m.emissiveIntensity = 0.12; }); beads.forEach(b => { b[0].visible = false; }); } invalidate(3); }, xray(v) { state.xray = v; paint(); }, wires(v) { state.wires = v; if (v) buildWires(); paint(); }, spin(v) { state.spin = v; },
    level(v) { state.level = v; if (state.sel && state.sel.level > v) api.select(null); paint(); buildWires(); ground(); }, reset() { goal = null; ground(); },
    select(p) { state.sel = p || null; paint(); opts.onSelect && opts.onSelect(p ? infoOf(p) : null); },
    selectComp(id) { const p = parts.find(x => x.it.comp === id && !x.it.motor); api.select(p || null); },
    settle(v) { goal = null; state.ex = state.exT = v; moved(); buildWires(); ground(); }, image: () => { st.renderer.render(st.scene, st.cam); return st.canvas.toDataURL('image/png'); }, stage: st
  };
  return api;
}

export async function openPart(el, url, { color = '#0fb9be', ...opts } = {}) {
  const st = stage(el, opts), g = await stl(url), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.6 })); m.castShadow = m.receiveShadow = true; st.root.add(m);
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(g, 35), new THREE.LineBasicMaterial({ color: '#0e2a4e', transparent: true, opacity: 0.16 })); e.userData.own = true; st.root.add(e);
  const f = st.frame(st.root, V(0.8, 0.75, 1.1), opts.fill || 0.92); st.floor.position.set(f.c.x, f.b.min.y - 0.05, f.c.z); st.floor.scale.setScalar(f.r * 3); const s = f.b.getSize(V(0, 0, 0));
  return { size: [s.x, s.z, s.y], dispose: st.dispose, image: () => { st.renderer.render(st.scene, st.cam); return st.canvas.toDataURL('image/png'); } };
}
export const hasModel = id => id in KITS;
