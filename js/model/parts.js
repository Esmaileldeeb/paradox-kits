/* Paradox Hub — electronic parts for the 3D viewer, built from simple shapes at real size (mm, z up).
 * make(type, opts) returns a THREE.Group. group.userData:
 *   terms  { TRIG: Vector3, … }  where wires attach — same names as CIRCUIT.netlist()
 *   glow   [material]            lights up while the kit is switched on
 *   spin   [object, axis]        turns while the kit is switched on
 */
import * as THREE from '../../vendor/three/three.module.min.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cache = new Map();
export const mat = (color, o = {}) => { const k = color + JSON.stringify(o); if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...o })); return cache.get(k); };
const M = {
  pcbBlue: mat('#0b5d9a', { roughness: 0.45 }), pcbGreen: mat('#177245', { roughness: 0.45 }), pcbBlack: mat('#141b24', { roughness: 0.45 }), pcbRed: mat('#a61e22', { roughness: 0.45 }),
  black: mat('#1b2027'), chip: mat('#12161b', { roughness: 0.35 }), steel: mat('#c9d1da', { metalness: 0.85, roughness: 0.3 }), gold: mat('#d9a93a', { metalness: 0.8, roughness: 0.35 }),
  white: mat('#f3f5f7'), servo: mat('#1f5fd0', { roughness: 0.4 }), yellow: mat('#f2b807', { roughness: 0.45 }), rubber: mat('#20242a', { roughness: 0.9 }), copper: mat('#c77b3c', { metalness: 0.7, roughness: 0.4 })
};
const mesh = (g, m, x = 0, y = 0, z = 0, r) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); if (r) o.rotation.set(...r.map(a => a * Math.PI / 180)); o.castShadow = o.receiveShadow = true; return o; };
// box from its bottom centre
const box = (w, d, h, m, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, d, h), m, x, y, z + h / 2);
// cylinder along z from its bottom centre; axis: 'x' | 'y' lays it down (then x,y,z is the centre)
function cyl(r, h, m, x = 0, y = 0, z = 0, axis = 'z', r2 = r, seg = 32) { const g = new THREE.CylinderGeometry(r2, r, h, seg); if (axis === 'z') { g.rotateX(Math.PI / 2); return mesh(g, m, x, y, z + h / 2); } if (axis === 'x') g.rotateZ(Math.PI / 2); return mesh(g, m, x, y, z); }
const group = (kids, ud = {}) => { const g = new THREE.Group(); g.add(...kids.filter(Boolean)); g.userData = { terms: {}, ...ud }; return g; };
const pinsRow = (n, x0, y0, z, dx, dy, m = M.gold) => Array.from({ length: n }, (_, i) => box(0.7, 0.7, 6, m, x0 + dx * i, y0 + dy * i, z));
const rowTerms = (names, x0, y0, z, dx, dy) => Object.fromEntries(names.map((n, i) => [n, V(x0 + dx * i, y0 + dy * i, z)]));

function board(w, d, pcb, L, R, chips) {
  const p = 2.54, n = L.length, y0 = -(n - 1) * p / 2, xo = w / 2 - 1.4, t = {};
  const kids = [box(w, d, 1.6, pcb), box(2.4, n * p, 2.2, M.black, -xo, 0, 1.6), box(2.4, n * p, 2.2, M.black, xo, 0, 1.6), ...chips];
  // L / R as listed in circuit.js; seen from above with USB towards −y
  L.forEach((a, i) => { t['L' + a] = V(R.flip ? -xo : xo, (R.flip ? -1 : 1) * (y0 + i * p), 4); kids.push(cyl(0.7, 0.5, M.gold, t['L' + a].x, t['L' + a].y, 3.7, 'z', 0.7, 8)); });
  R.forEach((a, i) => { t['R' + a] = V(R.flip ? xo : -xo, (R.flip ? -1 : 1) * (y0 + i * p), 4); kids.push(cyl(0.7, 0.5, M.gold, t['R' + a].x, t['R' + a].y, 3.7, 'z', 0.7, 8)); });
  return group(kids, { terms: t });
}
function lcdTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d');
  x.fillStyle = '#1743c4'; x.fillRect(0, 0, 512, 160); x.fillStyle = '#e8f1ff'; x.font = '600 58px ui-monospace, Consolas, monospace'; x.fillText('PARADOX HUB', 26, 68); x.fillText('24\u00B0C   55%', 26, 134);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const glowMat = c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.12, roughness: 0.25, transparent: true, opacity: 0.93 });
const bulb = (m, x = 0, y = 0, z = 0) => [cyl(2.9, 1, m, x, y, z), cyl(2.5, 4.6, m, x, y, z + 1), mesh(new THREE.SphereGeometry(2.5, 24, 12), m, x, y, z + 5.6)];
const sensorBoard = (w, d, pcb, kids, names) => group([box(w, d, 1.6, pcb), ...kids, ...pinsRow(names.length, -w / 2 - 1, -(names.length - 1) * 1.27, 1.6, 0, 2.54).map(p => { p.rotation.y = Math.PI / 2; p.position.z = 2.4; return p; })], { terms: rowTerms(names, -w / 2 - 3, -(names.length - 1) * 1.27, 2.4, 0, 2.54) });

const MAKE = {
  nano: (o, B) => board(18, 45, M.pcbBlue, B.L, B.R, [box(8, 9, 4, M.steel, 0, -19.5, 1.6), box(7, 7, 1, M.chip, 0, 3, 1.6), box(4, 6, 1.4, M.steel, 0, -8, 1.6), ...bulb(mat('#22c55e', { emissive: '#22c55e', emissiveIntensity: 0.6 }), 0, 14, -2)]),
  esp32: (o, B) => board(28.5, 51.5, M.pcbBlack, B.L, Object.assign([...B.R], { flip: true }), [box(8, 6, 2.8, M.steel, 0, -23, 1.6), box(18, 17, 3, M.steel, 0, 11, 1.6), box(18, 6, 0.8, M.pcbBlack, 0, 22.6, 1.6), box(5, 5, 1, M.chip, 0, -8, 1.6), box(4, 3, 2, M.white, -8, -21, 1.6), box(4, 3, 2, M.white, 8, -21, 1.6)]),
  // 28BYJ-48: shaft along +z from the mounting face, motor body offset 8 mm in +y
  stepper: () => group([cyl(14, 19, M.steel, 0, 8, -19), box(42, 7, 1, M.steel, 0, 8, -1), cyl(4.5, 1.6, M.steel), cyl(2.5, 9, M.gold), box(15, 6, 17, M.servo, 0, 24, -18)], { terms: { M: V(0, 28, -10) } }),
  uln: () => { const n = ['IN1', 'IN2', 'IN3', 'IN4', '+', '−']; return group([box(31, 35, 1.6, M.pcbGreen), box(8, 19, 4, M.chip, -2, 0, 1.6), box(6, 14, 7, M.white, 9, 0, 1.6), ...[0, 1, 2, 3].map(i => box(1.6, 1, 0.8, mat('#ff3b3b', { emissive: '#ff2020', emissiveIntensity: 0.5 }), -10 + i * 3, 14.5, 1.6)), ...pinsRow(6, -13, -6.4, 1.6, 0, 2.54)], { terms: { ...rowTerms(n, -13, -6.4, 8, 0, 2.54), M: V(9, 0, 9) } }); },
  // SG90: tabs rest on z = 0, body hangs below, shaft up at x = +5.5
  servo: () => group([box(22.8, 12.4, 22.7, M.servo, 0, 0, -16), box(32.4, 12.4, 2.4, M.servo), cyl(6, 4, M.servo, 5.5, 0, 6.7), cyl(3, 4, M.servo, -1.5, 0, 6.7), cyl(2.3, 3, M.white, 5.5, 0, 10.6)], { terms: { SIG: V(-11.6, 2, -13), 'V+': V(-11.6, 0, -13), GND: V(-11.6, -2, -13) } }),
  // HC-SR04 facing −y, transducers from y = 0 to −12
  ultrasonic: () => group([box(45, 1.6, 20, M.pcbBlue, 0, 0.8, -10), ...[-13, 13].flatMap(x => [cyl(8, 12, M.steel, x, -6, 0, 'y'), cyl(6.4, 0.6, M.black, x, -12, 0, 'y')]), cyl(1.6, 6, M.steel, 0, -1.6, 7, 'x'), ...pinsRow(4, -3.8, 3, -9, 2.54, 0)], { terms: rowTerms(['VCC', 'TRIG', 'ECHO', 'GND'], -3.8, 4, -10, 2.54, 0) }),
  // TT gear motor: shaft along y through the origin, body towards +x
  ttmotor: () => group([box(37, 18.8, 22.5, M.yellow, 7, 0, -11.25), cyl(11.2, 18.8, M.yellow, 25.5, 0, 0, 'y'), cyl(10, 22, M.steel, 46, 0, 0, 'x'), box(3, 16, 16, M.white, 57.5, 0, -8), cyl(2.7, 37, M.white, 0, 0, 0, 'y')], { terms: { A: V(58.5, 3, 4), B: V(58.5, -3, 4) } }),
  wheel65: () => { const g = group([mesh(new THREE.TorusGeometry(25.5, 7, 16, 56).scale(1, 1, 1.75), M.rubber, 0, 0, 0, [90, 0, 0]), cyl(21, 17, M.yellow, 0, 0, 0, 'y'), cyl(6, 20, M.yellow, 0, 0, 0, 'y'), ...[0, 60, 120, 180, 240, 300].map(a => cyl(4.6, 17.4, M.black, 13 * Math.cos(a * Math.PI / 180), 0, 13 * Math.sin(a * Math.PI / 180), 'y'))]); g.userData.spin = [g, 'y']; return g; },
  // ball caster hanging from z = 0
  caster: o => { const h = o.h || 18.5, r = 7.5; return group([box(12, 30, 2, M.steel, 0, 0, -2), cyl(9.5, h - r - 2, M.black, 0, 0, -(h - r)), mesh(new THREE.SphereGeometry(r, 32, 20), M.steel, 0, 0, -(h - r))]); },
  motors: () => { const top = ['ENA', 'IN1', 'IN2', 'IN3', 'IN4', 'ENB']; return group([box(43, 43, 1.6, M.pcbRed), ...[-10, -6, -2, 2, 6, 10].map(x => box(1.6, 14, 24, M.black, x, 10, 1.6)), box(23, 4, 26, M.black, 0, 10, 1.6), box(16, 5, 12, M.chip, 0, 1.6, 1.6), box(15, 8, 10, M.servo, -12, -16.5, 1.6), box(8, 11, 10, M.servo, -17, 4, 1.6), box(8, 11, 10, M.servo, 17, 4, 1.6), cyl(5, 11, M.black, 14, 15, 1.6), cyl(5, 11, M.black, -15, 15, 1.6), ...pinsRow(6, 1.5, -18.5, 1.6, 3, 0)], { terms: { ...rowTerms(top, 1.5, -18.5, 8, 3, 0), ...rowTerms(['12V', 'GND', '5V'], -17, -21, 6, 5, 0), STBY: V(13, -21, 6), A1: V(-21.5, 1, 6), A2: V(-21.5, 7, 6), B1: V(21.5, 1, 6), B2: V(21.5, 7, 6) } }); },
  li2: () => group([box(77, 41, 3, M.black), box(3, 41, 17, M.black, -37, 0, 0), box(3, 41, 17, M.black, 37, 0, 0), ...[-9.8, 9.8].flatMap((y, i) => [cyl(9.2, 65, mat(i ? '#2f7de1' : '#2f7de1', { roughness: 0.35 }), 0, y, 12, 'x'), cyl(4, 3, M.steel, i ? 34 : -34, y, 12, 'x')])], { terms: { '+': V(-38.5, 9, 5), '−': V(-38.5, -9, 5) } }),
  aa4: () => group([box(58, 31, 2, M.black), box(2, 31, 27, M.black, -28.5, 0, 0), box(2, 31, 27, M.black, 28.5, 0, 0), ...[-7.4, 7.4].flatMap(y => [9, 22.5].flatMap(z => [cyl(7, 38, mat('#2ea44f', { roughness: 0.35 }), -6, y, z, 'x'), cyl(7, 11, M.copper, 18.4, y, z, 'x'), cyl(2.4, 2, M.steel, 25, y, z, 'x')]))], { terms: { '+': V(-29.5, 8, 6), '−': V(-29.5, -8, 6) } }),
  aa2: () => group([box(58, 32, 2, M.black), box(2, 32, 13, M.black, -28.5, 0, 0), box(2, 32, 13, M.black, 28.5, 0, 0), ...[-7.6, 7.6].flatMap(y => [cyl(7, 38, mat('#2ea44f', { roughness: 0.35 }), -6, y, 9, 'x'), cyl(7, 11, M.copper, 18.4, y, 9, 'x')])]),
  psu: () => group([box(70, 40, 26, M.black), box(71, 14, 0.8, M.servo, 0, 0, 25.6), cyl(3, 12, M.steel, 40, 0, 12, 'x')], { terms: { '+': V(35.5, 8, 12), '−': V(35.5, -8, 12) } }),
  buck: () => group([box(43, 21, 1.6, M.pcbBlue), cyl(5.5, 8, M.steel, -12, 0, 1.6), cyl(5.5, 8, M.steel, 14, 0, 1.6), box(11, 11, 7, M.black, 2, 0, 1.6)], { terms: { 'IN+': V(-20, 8, 2), 'OUT+': V(20, 8, 2), '−': V(20, -8, 2) } }),
  led: o => { const m = glowMat(o.color || '#ff3b3b'); return group([...bulb(m), box(0.5, 0.5, 6, M.steel, -1.27, 0, -6), box(0.5, 0.5, 5, M.steel, 1.27, 0, -5)], { terms: { '+': V(-1.27, 0, -6), '−': V(1.27, 0, -5) }, glow: [m] }); },
  rgb: () => { const m = glowMat('#8f6bff'); return group([...bulb(m), ...[-3, -1, 1, 3].map(x => box(0.5, 0.5, 6, M.steel, x * 0.8, 0, -6))], { terms: rowTerms(['R', '−', 'G', 'B'], -2.4, 0, -6, 1.6, 0), glow: [m], rgb: true }); },
  buzzer: () => group([cyl(6, 9.5, M.black), cyl(1.2, 0.2, M.chip, 0, 0, 9.5), box(0.5, 0.5, 4, M.steel, -3.2, 0, -4), box(0.5, 0.5, 4, M.steel, 3.2, 0, -4)], { terms: { '+': V(-3.2, 0, -1), '−': V(3.2, 0, -1) } }),
  button: () => group([box(12, 12, 3.6, M.chip), cyl(3.4, 3, M.black, 0, 0, 3.6), box(3.4, 3.4, 4, M.black, 0, 0, 5)], { terms: { 1: V(-6.5, -2.5, 0.6), 2: V(6.5, 2.5, 0.6) } }),
  pot: () => group([box(17, 17, 7, M.pcbBlue), cyl(8, 2, M.steel, 0, 0, 7), cyl(3, 13, M.white, 0, 0, 8), ...pinsRow(3, -5, -10, 0, 5, 0)], { terms: { VCC: V(-5, -10, 3), OUT: V(0, -10, 3), GND: V(5, -10, 3) } }),
  ldr: () => sensorBoard(30, 14, M.pcbBlue, [cyl(2.6, 3, mat('#e9b36b'), 15, 0, 1.6), cyl(1.8, 0.2, mat('#7a2e12'), 15, 0, 4.7), box(6.5, 6.5, 5, M.servo, 2, 0, 1.6), box(5, 4, 1.2, M.chip, -7, 0, 1.6)], ['VCC', 'GND', 'AO']),
  // line sensor module, standing, looking down
  irA: () => group([box(10.5, 1.6, 26, M.pcbBlue, 0, 0, 0), box(10, 6, 5, M.chip, 0, 1.5, -4.5), cyl(1.9, 1, mat('#7fb2ff'), -2.4, 1.5, -5), cyl(1.9, 1, M.black, 2.4, 1.5, -5), box(4, 3, 4, M.servo, 0, 2, 12)], { terms: { VCC: V(-2.5, 0, 27), GND: V(0, 0, 27), AO: V(2.5, 0, 27), DO: V(2.5, 0, 27) } }),
  dht: () => { const kids = [box(15.5, 1.6, 28, M.pcbBlack, 0, 0.8, 0), box(12, 5.5, 15.5, mat('#3aa5de'), 0, -2.7, 10)]; for (let i = 0; i < 5; i++) kids.push(box(8.5, 0.6, 1.2, mat('#0c4a6e'), 0, -5.4, 12 + i * 2.6)); return group([...kids, ...pinsRow(3, -2.54, 0, -5, 2.54, 0)], { terms: { S: V(-2.54, 0, -5), '+': V(0, 0, -5), '−': V(2.54, 0, -5) } }); },
  // LCD 1602 with I2C backpack, screen towards +z
  lcd: () => { const s = new THREE.MeshStandardMaterial({ map: lcdTexture(), emissive: '#ffffff', emissiveIntensity: 0.35, roughness: 0.25 }); s.emissiveMap = s.map; const f = mesh(new THREE.PlaneGeometry(64.5, 15.5), s, 0, 0, 8.7); return group([box(80, 36, 1.6, M.pcbGreen), box(71, 24, 7, M.black, 0, 0, 1.6), f, box(42, 19, 1.4, M.pcbBlack, -12, 0, -3), box(6, 6, 5, M.servo, -14, 0, -7)], { terms: rowTerms(['GND', 'VCC', 'SDA', 'SCL'], -36, -3.8, -3, 0, 2.54) }); },
  rain: () => group([box(54, 40, 1.6, M.pcbBlack), ...Array.from({ length: 10 }, (_, i) => box(2.2, i % 2 ? 32 : 32, 0.3, M.steel, -22.5 + i * 5, i % 2 ? 2 : -2, 1.6))], { terms: { VCC: V(26, -3, 2), GND: V(26, 0, 2), AO: V(26, 3, 2) } }),
  // capacitive soil sensor, standing, tip down
  soil: () => group([box(23, 1.6, 70, M.pcbBlack, 0, 0, -28), mesh(new THREE.CylinderGeometry(0.1, 16.2, 14, 4).rotateX(-Math.PI / 2).rotateZ(Math.PI / 4).scale(1, 0.07, 1), M.pcbBlack, 0, 0, -35), box(9, 3, 7, M.chip, 0, -1.6, 24), box(8, 5, 6, M.white, 0, -1, 37)], { terms: { VCC: V(-2.5, -1, 43), GND: V(0, -1, 43), AO: V(2.5, -1, 43) } }),
  pump: () => group([cyl(12, 40, M.white), cyl(3, 14, M.white, 0, 0, 38), cyl(4, 10, M.white, 14, 0, 32, 'x')], { terms: { '+': V(-6, 2, 41), '−': V(-6, -2, 41) } }),
  // PCA9685 board: 16 servo headers along −y, screw terminal for servo power, control pins at the −x end
  servodriver: () => { const t = rowTerms(['GND', 'SCL', 'SDA', 'VCC'], -29.5, -4, 8, 0, 2.54), kids = [box(62.5, 25.4, 1.6, M.servo), box(10, 8, 9, mat('#2f9e44'), 0, 7.5, 1.6), cyl(1.6, 0.3, M.steel, -2.5, 7.5, 10.6), cyl(1.6, 0.3, M.steel, 2.5, 7.5, 10.6), box(10, 4.4, 1.2, M.chip, 0, -0.5, 1.6), cyl(4, 9, M.black, 14, 7, 1.6), ...pinsRow(6, -29.5, -6.5, 1.6, 0, 2.54)];
    for (let i = 0; i < 16; i++) { const x = -23.5 + i * 2.9 + Math.floor(i / 4) * 1.4; kids.push(...pinsRow(3, x, -10.6, 2.4, 0, 2.54)); t['CH' + i + '-'] = V(x, -10.6, 9); t['CH' + i + '+'] = V(x, -8.06, 9); t['CH' + i] = V(x, -5.5, 9); }
    for (let g = 0; g < 4; g++) kids.push(box(10.6, 7.6, 2.4, M.black, -19.2 + g * 13, -8, 1.6));
    t['V+'] = V(-2.5, 11.5, 5); t['V−'] = V(2.5, 11.5, 5); return group(kids, { terms: t }); },
  relay: () => group([box(50, 26, 1.6, M.pcbBlue), box(19, 15.5, 15.5, mat('#3b82f6'), 2, 0, 1.6), box(8, 16, 10, mat('#2f9e44'), 20, 0, 1.6), ...pinsRow(3, -23, -2.54, 1.6, 0, 2.54)], { terms: { VCC: V(-23, -2.54, 8), GND: V(-23, 0, 8), IN: V(-23, 2.54, 8), COM: V(24.5, 0, 5), NO: V(24.5, 5, 5) } }),
  pir: () => { const d = mesh(new THREE.SphereGeometry(11.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), mat('#f7f9fb', { roughness: 0.3, transparent: true, opacity: 0.92 }), 0, 0, 3.6); return group([box(32, 24, 1.6, M.pcbGreen), box(23, 23, 2, M.white, 0, 0, 1.6), d, cyl(4, 8, M.black, -11, 5, -8)], { terms: { VCC: V(-3, -11, -3), OUT: V(0, -11, -3), GND: V(3, -11, -3) } }); },
  gas: () => sensorBoard(33, 21, M.pcbBlue, [cyl(9, 5, M.white, 5, 0, 1.6), cyl(8, 6, M.steel, 5, 0, 6.6)], ['VCC', 'GND', 'AO']),
  motor130: () => { const s = group([cyl(1, 9, M.steel, 0, 0, 12)]); return group([cyl(10, 25, M.steel, 0, 0, -13), cyl(5, 1.5, M.white, 0, 0, 12), s], { terms: { GATE: V(-8, 0, -13), '+': V(4, 0, -13.5), '−': V(-4, 0, -13.5) } }); },
  joystick: () => group([box(34, 26, 1.6, M.pcbBlack), box(17, 17, 9, M.chip, 0, 0, 1.6), cyl(3, 8, M.black, 0, 0, 10), mesh(new THREE.SphereGeometry(9.5, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2.1).rotateX(Math.PI / 2).scale(1, 1, 0.7), M.black, 0, 0, 16)], { terms: rowTerms(['GND', '+', 'VRx', 'VRy'], -16, -3.8, 2, 0, 2.54) }),
  breadboard: () => { const kids = [box(47, 35, 8.5, M.white), box(47.2, 3, 0.4, mat('#d5dbe2'), 0, 0, 8.4)]; const g = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 0.3), M.chip, 170), m = new THREE.Matrix4(); let i = 0; for (let x = 0; x < 17; x++) for (let y = 0; y < 10; y++) g.setMatrixAt(i++, m.makeTranslation(-20.3 + x * 2.54, (y < 5 ? -14 : -9.5 + 1) + y * 2.54 + (y < 5 ? 0 : 1.2), 8.5)); return group([...kids, g]); },
  espcam: () => group([box(27, 40, 1.6, M.pcbBlack), box(9, 9, 5, M.chip, 0, 3, 1.6), cyl(3.6, 4, M.black, 0, 3, 6), cyl(2.2, 0.4, mat('#4465a8', { metalness: 0.5, roughness: 0.1 }), 0, 3, 10), box(4, 3.5, 1, mat('#ffe98a', { emissive: '#ffe98a', emissiveIntensity: 0.4 }), 8, -15, 1.6), box(15, 14, 2, M.steel, 0, -11, -2)]),
  webcam: () => group([box(26, 14, 22, M.black), cyl(7, 8, M.black, 0, -9, 11, 'y'), cyl(4.6, 0.6, mat('#4465a8', { metalness: 0.5, roughness: 0.1 }), 0, -13.2, 11, 'y')]),
  bearing: () => group([mesh(new THREE.TorusGeometry(9.3, 1.8, 12, 40).scale(1, 1, 1.9), M.steel, 0, 0, 3.5), mesh(new THREE.TorusGeometry(5.3, 1.3, 12, 40).scale(1, 1, 2.6), M.steel, 0, 0, 3.5)]),
  rod: o => group([cyl(2, o.h || 100, M.steel), cyl(3.5, 3, M.steel, 0, 0, (o.h || 100) - 6, 'z', 3.5, 6)]),
  marker: () => group([cyl(6.5, 70, mat('#e5383b')), cyl(2.4, 9, M.white, 0, 0, -9), cyl(1.2, 3, M.chip, 0, 0, -11), cyl(6.8, 16, mat('#b02a2d'), 0, 0, 62)]),
  pot_plant: () => { const leaf = mat('#3f9d4a', { side: THREE.DoubleSide }), kids = [mesh(new THREE.CylinderGeometry(46, 34, 66, 40, 1, true).rotateX(Math.PI / 2), mat('#b9643f', { side: THREE.DoubleSide }), 0, 0, 33), cyl(34, 2, mat('#b9643f')), mesh(new THREE.TorusGeometry(46, 3, 10, 48), mat('#a85937'), 0, 0, 66), cyl(43.5, 2, mat('#4b3527', { roughness: 1 }), 0, 0, 56), cyl(1.8, 60, leaf, 14, 6, 56, 'z', 1.2)]; for (let i = 0; i < 9; i++) { const l = mesh(new THREE.SphereGeometry(12, 14, 8).scale(1.5, 0.75, 0.14), leaf); const p = new THREE.Group(); l.position.x = 15; p.add(l); p.position.set(14, 6, 72 + i * 5); p.rotation.set(0, -0.5, i * 2.4); kids.push(p); } return group(kids); },
  cube: o => group([box(o.s || 25, o.s || 25, o.s || 25, mat(o.color || '#e5383b'))]),
  bottle: () => group([cyl(20, 62, mat('#9ad4f5', { transparent: true, opacity: 0.55, roughness: 0.1 }), 0, 0, 0, 'z', 20), cyl(20, 18, mat('#9ad4f5', { transparent: true, opacity: 0.55, roughness: 0.1 }), 0, 0, 62, 'z', 8), cyl(9, 9, M.servo, 0, 0, 80)]),
  switchTile: () => group([box(16, 8, 5, M.black), box(6, 5, 5, M.yellow, 4, 0, 4)]),
  tape: o => { const g = o.path.slice(1).map((p, i) => { const q = o.path[i], dx = p[0] - q[0], dy = p[1] - q[1]; return box(Math.abs(dx) + 5, Math.abs(dy) + 5, 0.35, M.copper, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0); }); return group(g); }
};
MAKE.ir = MAKE.irA; MAKE.joyx = MAKE.joystick; MAKE.fan = MAKE.motor130;
export function make(type, o = {}, B) { const f = MAKE[type]; if (!f) throw new Error('unknown 3D part ' + type); return f(o, B); }
export { THREE, V };
