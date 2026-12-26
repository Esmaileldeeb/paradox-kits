/* Paradox Hub — how every kit goes together (mm, z up, same coordinates as the .scad files).
 *   P(file, at, rot, opts)  a printed part from /files/3d/<kit>/stl/<file>.stl
 *   E(type, at, rot, opts)  an electronic part from parts.js; `comp` ties it to a component id in the circuit
 *   G(name, at, rot, kids)  a joint: everything inside moves together
 * opts: ex = where the part goes in the exploded view, lv = level it arrives in, color, clip = [minX, maxX] keep only this slice of the STL
 * rot is in degrees and works like OpenSCAD rotate([x, y, z]).
 */
const P = (file, at = [0, 0, 0], rot = [0, 0, 0], o = {}) => ({ file, at, rot, ...o });
const E = (type, at = [0, 0, 0], rot = [0, 0, 0], o = {}) => ({ type, at, rot, ...o });
const G = (name, at, rot, kids, o = {}) => ({ name, at, rot, kids, ...o });
const DK = '#22303f', WH = '#eef2f6', GR = '#8fa1b3';

export const KITS = {
  'g1-bee': {
    ground: -8, wire: 0, view: [1.25, 0.5, 0.95],
    items: [
      P('chassis', [0, 0, 0], [0, 0, 0], { color: DK }),
      P('shell', [0, 0, 3], [0, 0, 0], { stripes: [[-50.1, -40.9], [-30.1, -20.9]], ex: [0, 0, 95] }),
      ...[[1, 50, -90], [-1, -50, 90]].map(([s, x, r], i) => G('wheel' + i, [x, 0, 20], [0, r, 0], [P('wheel', [0, 0, 0], [0, 0, 0], { color: DK })], { ex: [s * 45, 0, 0], spin: s })),
      E('stepper', [31, 0, 20], [90, 0, 90], { comp: 'stepR', motor: 1 }), E('stepper', [-31, 0, 20], [90, 0, -90], { comp: 'stepL', motor: 1 }),
      E('uln', [-27, 38, 8], [0, 0, 180], { comp: 'stepL', lift: 22 }), E('uln', [27, 38, 8], [0, 0, 0], { comp: 'stepR', lift: 22 }),
      E('nano', [0, 40, 5], [0, 0, 180], { board: 1, ex: [0, 0, 34] }),
      E('aa4', [0, -44.5, 5], [0, 0, 0], { comp: 'battery', ex: [0, -70, 0] }), E('caster', [0, -56, 0], [0, 0, 90], { h: 8, small: 1, ex: [0, 0, -30] }),
      E('buzzer', [0, -14, 3], [0, 0, 0], { comp: 'buzzer', ex: [0, 0, 20] }),
      ...[-17, 17].map((x, i) => E('led', [x, 62.4, 31], [-60, 0, 0], { comp: i ? undefined : 'eyes', color: '#38bdf8', ex: [0, 40, 95] })),
      ...[['fwd', 0, 34, 0, '#2f9e44', 50.5], ['back', 0, -14, 180, '#1c7ed6', 54], ['left', -24, 10, 90, '#7048e8', 52.5], ['right', 24, 10, -90, '#e8590c', 52.5], ['go', 0, 10, 0, '#f8fafc', 54.6], ['clear', 0, -38, 180, '#e03131', 49.4]].flatMap(([id, x, y, r, color, z]) => [E('button', [x, y, z - 10], [0, 0, 0], { comp: id, ex: [0, 0, 72] }), P('button_cap', [x, y, z - 3.5], [0, 0, r], { color, ex: [0, 0, 125] })]),
      P('flower_token', [112, 78, -8], [0, 0, 0], { color: '#ff7eb6', lv: 2 }), P('rock_token', [-118, 52, -4], [0, 0, 20], { color: GR, lv: 2 }),
      P('pen_holder', [0, -103, 0], [0, 0, 0], { color: WH, lv: 3, ex: [0, -60, 0] }), E('marker', [0, -103, 5], [0, 0, 0], { lv: 3, ex: [0, -60, 50] })
    ]
  },
  'g2-circuit-garden': {
    view: [-0.75, -1.1, 1.0],
    items: [
      P('tray', [0, 0, 0], [0, 0, 0], { color: '#2f7d4f' }),
      P('battery_tile', [54, 29, 2], [0, 0, 0], { color: WH, ex: [0, 0, 40] }), E('aa2', [54, 29, 5.2], [0, 0, 0], { ex: [0, 0, 75] }),
      ...[[2, 0], [3, 0], [2, 1], [3, 2], [2, 2], [1, 2], [0, 2], [0, 1], [3, 1]].map(([i, j], n) => P('tile', [29 + i * 50, 29 + j * 50, 2], [0, 0, 0], { color: ['#ffd43b', '#74c0fc', '#ff922b', '#74c0fc', '#ffd43b', '#ffd43b', '#b197fc', '#74c0fc', '#ff8787'][n], ex: [0, 0, 40], lv: n === 2 ? 2 : 1 })),
      E('tape', [0, 0, 8.7], [0, 0, 0], { path: [[92, 29], [179, 29], [179, 129], [29, 129], [29, 54]], ex: [0, 0, 46], loop: 1 }), E('tape', [0, 0, 8.7], [0, 0, 0], { path: [[129, 34], [129, 124]], ex: [0, 0, 46], lv: 2 }),      // the fan sits on its own branch, in parallel with the LED
      E('led', [179, 79, 9], [0, 0, 0], { color: '#ff3b3b', ex: [0, 0, 75], name: { en: 'LED tile', ar: 'بلاطة الليد' } }), E('switchTile', [29, 129, 9], [0, 0, 0], { ex: [0, 0, 75], name: { en: 'Switch tile', ar: 'بلاطة المفتاح' } }), E('button', [79, 129, 9], [0, 0, 0], { ex: [0, 0, 75], name: { en: 'Push-button tile', ar: 'بلاطة زر الضغط' } }),
      E('motor130', [129, 79, 21], [0, 0, 0], { lv: 2, ex: [0, 0, 75], name: { en: 'Fan motor', ar: 'محرك المروحة' } }), G('fan', [129, 79, 36], [0, 0, 0], [P('propeller', [0, 0, 0], [0, 0, 0], { color: '#12b886' })], { lv: 2, ex: [0, 0, 105], spin: 2 }),
      P('storage_box', [2, 178, 0], [0, 0, 0], { color: WH, lv: 3 })
    ]
  },
  'g3-light-sound': {
    view: [0.55, -1.2, 0.85],
    items: [
      P('base_board', [0, 0, 0], [0, 0, 0], { color: WH }), E('breadboard', [35.7, 47.7, 3], [0, 0, 0], { ex: [0, 0, 30] }), E('nano', [89.2, 44.7, 3], [0, 0, 0], { board: 1, ex: [0, 0, 45] }),
      P('traffic_light', [116, 38, 3], [0, 0, 0], { color: DK, ex: [0, 0, 55] }),
      ...[['green', 18, '#22e36b'], ['yellow', 38, '#ffc800'], ['red', 58, '#ff3b3b']].map(([id, z, color]) => E('led', [127, 40, 3 + z], [90, 0, 0], { comp: id, color, ex: [0, -35, 55], blink: id })),
      E('buzzer', [24, 55, 12], [0, 0, 0], { comp: 'buzzer', ex: [0, 0, 60] }),
      ...[['btnA', 6, '#1c7ed6'], ['btnB', 36, '#e8590c']].flatMap(([id, x, color]) => [E('button', [x + 10, -30, 0], [0, 0, 0], { comp: id, lv: 2 }), P('key_cap', [x, -50, 6], [0, 0, 0], { color, lv: 2, ex: [0, 0, 30] })]),
      E('pot', [88, -30, 0], [0, 0, 180], { comp: 'knob', lv: 3 }), P('knob', [88, -30, 10], [0, 0, 0], { color: '#7048e8', lv: 3, ex: [0, 0, 30] }),
      E('ldr', [132, -30, 0], [0, 0, 180], { comp: 'light', lv: 3 }),
      E('rgb', [-52, 48, 5], [0, 0, 0], { comp: 'rgb', lv: 3 }), P('lamp_shade', [-52, 48, 8], [0, 0, 0], { color: '#ffffff', lv: 3, ex: [0, 0, 50], shade: 1 })
    ]
  },
  'g4-robo-pet': {
    ground: -35.5, wire: 0.2, view: [1.2, -0.75, 0.45],
    items: [
      P('body', [0, 0, 0], [0, 0, 0]), P('lid', [0, 0, 58.2], [0, 0, 0], { color: '#ffd8a8', ex: [-20, 0, 80] }),
      ...[20, 100].flatMap(x => [12, 58].map(y => P('leg', [x, y, 3], [180, 0, 0], { color: '#ffd8a8', ex: [0, 0, -40] }))),
      E('nano', [76, 24, 4], [0, 0, 0], { board: 1, ex: [0, -75, 20] }), E('aa4', [36, 40, 2.6], [0, 0, 0], { comp: 'battery', ex: [0, 0, 55] }), E('buzzer', [80, 58, 3], [0, 0, 0], { comp: 'voice', ex: [0, 70, 10] }),
      E('ldr', [24, 35, 51], [0, 0, 180], { comp: 'light', lv: 3, ex: [-15, 0, 105] }),
      E('servo', [103, 35, 60.2], [0, 0, 90], { comp: 'head', ex: [0, 0, 35] }),
      G('head', [103, 40.5, 70.6], [0, 0, 90], [
        P('head', [-28, -24, 0]), P('ear', [-24, -6, 46], [90, 0, 0], { color: '#ffd8a8', ex: [0, 0, 35] }), P('ear', [24, -6, 46], [90, 0, 0], { color: '#ffd8a8', mirror: 1, ex: [0, 0, 35] }),
        E('ultrasonic', [0, -14, 22], [0, 0, 0], { comp: 'sonar', lv: 2, ex: [0, 55, 0] }), ...[['eyeL', -14], ['eyeR', 14]].map(([id, x]) => E('led', [x, -21, 37], [90, 0, 0], { comp: id, color: '#38bdf8', ex: [0, 45, 12] })),
        E('button', [0, 8.3, 38], [0, 0, 0], { comp: 'pat', lv: 2, ex: [0, 0, 40] }), P('pat_cap', [0, 8.3, 46], [0, 0, 0], { color: '#ff7eb6', lv: 2, ex: [0, 0, 60] })
      ], { ex: [30, 0, 70], sweep: ['z', 26, 1.1] }),
      E('servo', [0, 35, 34], [-90, 0, 90], { comp: 'tail', ex: [-40, 0, 0] }),
      G('tail', [-10.6, 40.5, 34], [90, 0, -90], [P('tail', [0, 0, 0], [0, 0, 0], { color: '#ffd8a8' })], { ex: [-75, 0, 0], sweep: ['z', 28, 3] }),
      P('bowl', [205, 35, -35.5], [0, 0, 90], { color: '#1c7ed6', lv: 3 })
    ]
  },
  'g5-rover': {
    ground: -18.5, view: [1.05, -0.95, 0.72],
    items: [
      P('chassis', [0, 0, 0]), P('top_deck', [0, 0, 33.2], [0, 0, 0], { ex: [0, 0, 60] }),
      ...[[13.4, 0], [96.6, 1]].map(([y, i]) => E('ttmotor', [35, y, 13.95], [0, 0, 0], { ex: [0, i ? 26 : -26, 0], motor: 1 })), P('motor_clamp', [47.6, 23, 3.2], [0, 0, 0], { color: DK, ex: [0, 0, 26] }), P('motor_clamp', [47.6, 83, 3.2], [0, 0, 0], { color: DK, ex: [0, 0, 26] }),
      ...[[-14.5, -1], [124.5, 1]].map(([y, s]) => E('wheel65', [35, y, 13.95], [0, 0, 0], { ex: [0, s * 62, 0], spin: 1.6 })), E('caster', [142, 55, 0], [0, 0, 0], { ex: [0, 0, -30] }),
      E('motors', [98, 55, 8.2], [0, 0, 180], { comp: 'drive', ex: [0, 0, 18] }), E('li2', [59, 50, 36.4], [0, 0, 0], { comp: 'battery', ex: [0, 0, 100] }), E('nano', [137, 45.5, 38.3], [0, 0, 0], { board: 1, ex: [0, 0, 100] }),
      E('buzzer', [112, 94, 36.2], [0, 0, 0], { comp: 'horn', ex: [0, 0, 90] }), E('led', [157, 92, 40], [0, 90, 0], { comp: 'headlight', color: '#fff3a3', ex: [30, 0, 60] }),
      P('sonar_mount', [160, 80, 3.2], [0, 0, -90], { color: DK, lv: 2, ex: [45, 0, 0] }), E('ultrasonic', [160, 55, 17.2], [0, 0, 90], { comp: 'sonar', lv: 2, ex: [80, 0, 0] }),
      P('ir_bracket', [146, 25, 0], [180, 0, 90], { color: DK, lv: 3, ex: [45, 0, -28] }), ...[['lineL', 67], ['lineR', 43]].map(([id, y]) => E('ir', [163, y, -11], [0, 0, 90], { comp: id, lv: 3, ex: [75, 0, -28] }))
    ]
  },
  'g6-weather': {
    leads: [['pump', 'NO', 'pumpMotor', '+', '#e5383b'], ['pump', 'GND', 'pumpMotor', '−', '#1f2937']], view: [-0.35, -1.25, 0.6],
    items: [
      P('base_box', [0, 0, 0]), P('lid', [0, 0, 45], [0, 0, 0], { color: WH, ex: [0, 0, 60] }), E('lcd', [55, 40, 38], [0, 0, 0], { comp: 'lcd', ex: [0, 0, 90] }), E('nano', [22, 43.5, 6.2], [0, 0, 0], { board: 1, ex: [0, 0, 28] }), E('buzzer', [84, 18, 3], [0, 0, 0], { comp: 'buzzer', ex: [0, 0, 25] }),
      E('led', [10, 10, 43.5], [0, 0, 0], { comp: 'alert', color: '#ff3b3b', ex: [0, 0, 80] }), E('led', [22, 10, 43.5], [0, 0, 0], { comp: 'ok', color: '#22e36b', ex: [0, 0, 80] }), E('ldr', [88, 72, 48], [0, 0, 180], { comp: 'sun', ex: [0, 0, 80] }),
      ...[0, 1, 2, 3, 4].map(i => P('screen_ring', [205, 60, 24 + i * 14.2], [0, 0, 0], { color: WH, ex: [0, 0, i * 16] })), P('screen_roof', [205, 60, 95.4], [0, 0, 0], { ex: [0, 0, 110] }),
      ...[0, 120, 240].map(a => E('rod', [205 + 42 * Math.cos(a * Math.PI / 180), 60 + 42 * Math.sin(a * Math.PI / 180), 0], [0, 0, 0], { h: 113 })), E('dht', [205, 58.6, 78], [0, 0, 0], { comp: 'air', ex: [0, 0, 75] }), E('rain', [62, -45, 0], [0, 0, 0], { comp: 'rain' }),
      E('pot_plant', [-85, 40, 0], [0, 0, 0], { lv: 2 }), P('soil_stake', [-115, 28, 60], [0, 0, 0], { color: WH, lv: 2, ex: [0, 0, 60] }), E('soil', [-100, 31.4, 92], [0, 0, 0], { comp: 'soil', lv: 2, ex: [0, 0, 90] }),
      E('bottle', [-30, 140, 0], [0, 0, 0], { lv: 3 }), P('pump_holder', [-85, 128, 14], [0, 0, 180], { color: DK, lv: 3 }), E('relay', [70, 58, 3], [0, 0, 0], { comp: 'pump', lv: 3, ex: [0, 60, 20] }), E('pump', [-85, 128, 4], [0, 0, 0], { id: 'pumpMotor', lv: 3, name: { en: 'Water pump', ar: 'مضخة ماء' } })
    ]
  },
  'g7-smart-home': {
    wire: 0.08, view: [0.8, -1.15, 0.62],
    items: [
      P('floor', [0, 0, 0], [0, 0, 0], { color: '#c9b79c' }), P('wall_door', [6, 6, 2], [0, 0, 0], { color: WH, ex: [0, -70, 0] }),
      P('wall_window', [9.2, 9.3, 2], [0, 0, 90], { color: WH, ex: [-70, 0, 0] }), P('wall_window', [214.2, 9.3, 2], [0, 0, 90], { color: WH, ex: [70, 0, 0] }), P('wall_window', [111.6, 9.3, 2], [0, 0, 90], { color: WH, ex: [0, 0, 50] }),
      G('door', [69.5, 17.3, 3], [0, 0, 0], [P('door', [-4, -8, 0], [0, 0, 0], { color: '#e8590c' })], { ex: [0, -100, 0], swing: ['z', 75] }), E('servo', [64, 17.3, 96], [180, 0, 0], { comp: 'door', ex: [0, -70, 30] }),
      G('roofF', [2, 3, 111], [35, 0, 0], [P('roof')], { ex: [0, -55, 85] }),
      G('roofB', [218, 161, 111], [35, 0, 180], [P('roof'), E('fan', [108, 50, -12], [0, 0, 0], { comp: 'fan', lv: 3 }), G('fan', [108, 50, 4], [0, 0, 0], [P('fan_blades', [0, 0, 0], [0, 0, 0], { color: DK })], { lv: 3, spin: 3 })], { ex: [0, 55, 85] }),
      E('esp32', [187.2, 80.7, 9], [0, 0, 0], { board: 1, ex: [0, 0, 26] }),
      E('led', [8, 39.3, 92], [0, 90, 0], { comp: 'living', color: '#fde047', ex: [-55, 0, 0] }), E('led', [110.6, 39.3, 92], [0, 90, 0], { comp: 'bedroom', color: '#fda4af', ex: [0, 0, 50] }), E('led', [212, 39.3, 92], [0, -90, 0], { comp: 'kitchen', color: '#ffffff', ex: [55, 0, 0] }),
      E('button', [46, 11.5, 62], [90, 0, 0], { comp: 'bell', ex: [0, -70, 0] }), E('lcd', [169.5, 14.5, 84], [90, 0, 0], { comp: 'lcd', ex: [0, -90, 0] }),
      E('ldr', [150, 28, 7], [0, 0, 0], { comp: 'daylight', ex: [0, 0, 20] }), P('pir_mount', [14, 112, 72], [0, 0, 0], { color: DK, lv: 2, ex: [-40, 0, 25] }), E('pir', [42, 140, 74], [180, 0, 0], { comp: 'motion', lv: 2, ex: [-40, 0, 25] }),
      E('gas', [150, 135, 7], [0, 0, 0], { comp: 'gas', lv: 2, ex: [0, 40, 10] }), E('buzzer', [135, 100, 8], [0, 0, 0], { comp: 'siren', lv: 2, ex: [0, 0, 30] }), E('dht', [80, 145, 12], [0, 0, 0], { comp: 'climate', lv: 3, ex: [0, 40, 10] })
    ]
  },
  'g8-robot-arm': {
    view: [1.15, 0.1, 0.5],
    items: [
      P('base_box', [0, 0, 0], [0, 0, 0], { color: DK }), P('base_lid', [55, 55, 50], [180, 0, 0], { ex: [0, 0, 55] }), E('bearing', [55, 55, 43.2], [0, 0, 0], { ex: [0, 0, 80] }), E('servo', [49.5, 55, 31.5], [0, 0, 0], { comp: 'base', ex: [0, 0, 26] }),
      E('esp32', [33.1, 30.75, 6.3], [0, 0, -90], { board: 1, ex: [-90, 0, 0] }), E('servodriver', [55, 84, 7], [0, 0, 180], { comp: 'servodrv', ex: [0, 95, 20] }), E('buzzer', [90, 24, 3], [0, 0, 0], { comp: 'beeper', lv: 3, ex: [0, -70, 0] }),
      G('yaw', [55, 55, 51.6], [0, 0, 0], [
        P('turntable'), E('servo', [-16, 0, 30], [-90, 0, 90], { comp: 'shoulder', ex: [40, 0, 0] }),
        G('shoulder', [-31, 5.5, 30], [90, 0, 90], [
          P('upper_arm', [0, 0, 0], [0, 0, 0], { color: WH }), E('servo', [80, 0, 17.1], [0, 0, 0], { comp: 'elbow', ex: [0, 0, 30] }),
          G('elbow', [85.5, 0, 32.4], [180, 0, 0], [
            P('forearm', [0, 0, 0], [0, 0, 0]), E('servo', [80, 0, 17.1], [0, 0, 90], { comp: 'grip', ex: [0, 0, 30] }),
            G('jawA', [80, 5.5, 32.3], [180, 0, 14], [P('jaw', [0, 0, 0], [0, 0, 0], { color: '#ff922b' })], { ex: [30, 14, 45], sweep: ['z', 12, 1.6] }),
            G('jawB', [80, -11, 27.3], [0, 0, -14], [P('jaw', [0, 0, 0], [0, 0, 0], { color: '#ff922b' })], { ex: [30, -14, 45], sweep: ['z', 12, 1.6] })
          ], { pose: -62, sweep: ['z', 18, 0.7], ex: [30, 0, -40] })
        ], { pose: 72, sweep: ['z', 10, 0.7], ex: [30, 0, -40] })
      ], { ex: [0, 0, 115], sweep: ['z', 35, 0.45] }),
      E('psu', [35, 160, 0], [0, 0, 0], { comp: 'psu' }),
      P('controller_box', [125, 10, 30], [180, 0, 0], { color: DK, lv: 2, ex: [0, 0, 40] }), E('joystick', [155, -20, 11], [0, 0, 0], { comp: 'joy1x', lv: 2 }), E('joystick', [215, -20, 11], [0, 0, 0], { comp: 'joy2x', lv: 2 }), E('button', [185, -20, 23], [0, 0, 0], { comp: 'grab', lv: 2 }),
      P('pick_station', [125, 60, 0], [0, 0, 0], { color: WH, lv: 3 }), E('ultrasonic', [192, 85, 34], [0, 0, -90], { comp: 'sonar', lv: 3, ex: [40, 0, 0] }), E('cube', [150, 85, 2.2], [0, 0, 0], { lv: 3 }),
      P('bin', [-70, 135, 0], [0, 0, 0], { color: '#1c7ed6', lv: 3 }), P('bin', [-70, 68, 0], [0, 0, 0], { color: '#2f9e44', lv: 3 })
    ]
  },
  'g9-autobot': {
    ground: -18.5, view: [1.1, -0.9, 0.72],
    items: [
      P('chassis', [0, 0, 0]), ...[[13.4, 0], [106.6, 1]].map(([y, i]) => E('ttmotor', [35, y, 13.95], [0, 0, 0], { ex: [0, i ? 26 : -26, 0], motor: 1 })), ...[[-14.5, -1], [134.5, 1]].map(([y, s]) => E('wheel65', [35, y, 13.95], [0, 0, 0], { ex: [0, s * 62, 0], spin: 2.2 })), E('caster', [150, 60, 0], [0, 0, 0], { ex: [0, 0, -30] }),
      E('motors', [84, 60, 8.2], [0, 0, 0], { comp: 'drive', ex: [0, 0, 40] }), E('esp32', [127.2, 59.7, 7.2], [0, 0, 0], { board: 1, ex: [0, 0, 60] }), P('battery_tray', [52.5, 17.5, 30.2], [0, 0, 90], { color: DK, ex: [0, 0, 50] }), E('li2', [28, 60, 32.4], [0, 0, 90], { comp: 'battery', ex: [0, 0, 85] }), E('buck', [122, 16, 3.4], [0, 0, 0], { comp: 'buck', ex: [0, -40, 20] }),
      E('led', [118, 106, 6], [0, 0, 0], { comp: 'status', color: '#22d3ee', ex: [0, 0, 40] }), E('buzzer', [134, 104, 3.6], [0, 0, 0], { comp: 'beeper', ex: [0, 0, 40] }),
      P('sensor_bar', [170, 95, 0], [180, 0, -90], { color: DK, ex: [40, 0, -30] }), ...[['irL', 72], ['irC', 60], ['irR', 48]].map(([id, y]) => E('irA', [157, y, -11.5], [0, 0, 90], { comp: id, ex: [70, 0, -30] })),
      P('bumper', [115, 60, -9], [0, 0, -60], { color: WH, lv: 2, ex: [75, 0, 0] }), P('sonar_mount', [168, 85, 3.2], [0, 0, -90], { color: DK, lv: 3, ex: [45, 0, 25] }), E('ultrasonic', [168, 60, 17.2], [0, 0, 90], { comp: 'sonar', lv: 3, ex: [80, 0, 25] })
    ]
  },
  'g10-vision-ai': {
    view: [-0.7, -1.2, 0.5],
    items: [
      P('camera_stand', [-125, 100, 0], [0, 0, 0], { color: DK }), E('webcam', [-90, 134, 178], [0, 0, 0], { name: { en: 'Webcam', ar: 'كاميرا ويب' } }), E('rgb', [-70, 30, 4], [0, 0, 0], { comp: 'status' }), P('diffuser', [-70, 30, 7], [0, 0, 0], { color: '#ffffff', shade: 1, ex: [0, 0, 25] }),
      E('esp32', [-35, -45, 0], [0, 0, 0], { board: 1 }), E('buzzer', [15, -62, 0], [0, 0, 0], { comp: 'beeper' }), E('psu', [70, -45, 0], [0, 0, 0], { comp: 'psu' }),
      P('pan_base', [-140, 60, 34], [180, 0, 0], { color: DK, lv: 2 }), E('servo', [-115.5, 30, 34], [0, 0, 0], { comp: 'pan', lv: 2, ex: [0, 0, 30] }),
      G('pan', [-110, 30, 44.6], [0, 0, 0], [
        P('tilt_bracket', [0, 0, 0], [0, 0, 0], { clip: [-99, 45] }), E('servo', [35.6, 0, 24.5], [0, -90, 0], { comp: 'tilt', ex: [40, 0, 0] }),
        G('tilt', [0, 0, 30], [0, 0, 0], [P('tilt_bracket', [-79.5, 7, -23], [90, 0, 0], { clip: [45, 200] }), E('espcam', [0, 5, 0], [90, 0, 0], { name: { en: 'ESP32-CAM', ar: 'كاميرا ESP32-CAM' } })], { sweep: ['x', 16, 1.3], ex: [0, -30, 25] })
      ], { lv: 2, ex: [0, 0, 65], sweep: ['z', 32, 0.8] }),
      P('bin_body', [0, 0, 0], [0, 0, 0], { color: WH, lv: 3 }), P('hopper', [0, 0, 150.2], [0, 0, 0], { lv: 3, ex: [0, 0, 100] }),
      G('flap', [100, 5, 124], [0, 0, 0], [P('flap', [-31, 130, 0], [0, 0, -90], { color: '#ff922b' })], { lv: 3, ex: [0, 0, 60], pose: 0, sweep: ['y', 30, 1] }), E('servo', [94.5, -2.6, 124], [-90, 0, 0], { comp: 'flap', lv: 3, ex: [0, -40, 0] }),
      E('ultrasonic', [100, 27, 180.2], [0, 0, 180], { comp: 'detector', lv: 3, ex: [0, -50, 100] }), E('lcd', [100, -4, 72], [90, 0, 0], { comp: 'lcd', lv: 3, ex: [0, -50, 0] })
    ]
  }
};
