/* Paradox Hub — kit circuits
 *   CIRCUIT.netlist(kit)  every wire of a kit, worked out from its components and pins
 *   CIRCUIT.svg(kit)      the wiring diagram drawn from that list
 *   CIRCUIT.table(kit)    the same wires as a table
 * The 3D viewer (js/model/viewer.js) draws its wires from the same netlist, so both always agree.
 */
(function () {
  const mt = (en, ar) => ({ en, ar });
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // real pin order, seen from above with the USB port at the top (Nano) / bottom (ESP32 DevKit V1, 30 pins)
  const BOARDS = {
    nano: { name: 'Arduino Nano', usb: 'top', L: ['D13', '3V3', 'AREF', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', '5V', 'RST', 'GND', 'VIN'], R: ['D12', 'D11', 'D10', 'D9', 'D8', 'D7', 'D6', 'D5', 'D4', 'D3', 'D2', 'GND', 'RST', 'RX0', 'TX1'], nets: { '5V': '5V', '3V3': '3V3', GND: 'GND', VIN: 'VIN' } },
    esp32: { name: 'ESP32 DevKit', usb: 'bottom', L: ['EN', '36', '39', '34', '35', '32', '33', '25', '26', '27', '14', '12', '13', 'GND', 'VIN'], R: ['23', '22', 'TX0', 'RX0', '21', '19', '18', '5', '17', '16', '4', '2', '15', 'GND', '3V3'], nets: { '5V': 'VIN', '3V3': '3V3', GND: 'GND', VIN: 'VIN' } }
  };
  const NETS = {
    '5V': { color: '#e5383b', name: mt('5 V', '5 فولت') }, '3V3': { color: '#f48c06', name: mt('3.3 V', '3.3 فولت') }, GND: { color: '#1f2937', name: mt('GND', 'أرضي GND') },
    VS: { color: '#c026d3', name: mt('Servo power', 'تغذية السيرفو') }, VIN: { color: '#c026d3', name: mt('Battery 6 V', 'بطارية 6 فولت') }, VBAT: { color: '#9d0208', name: mt('Battery 7.4 V', 'بطارية 7.4 فولت') }
  };
  const SIGNAL = ['#0a8f94', '#6d5ef0', '#2f9e44', '#e67700', '#1c7ed6', '#d6336c', '#087f5b', '#9c6b00', '#5f3dc4', '#c2255c', '#2b8a3e', '#1864ab'];

  // Grade 1 has no programmable components in its content file, so its fixed wiring lives here (same as ParadoxBee.ino)
  const BEE = [
    { id: 'stepL', type: 'stepper', name: mt('Left motor', 'المحرك الأيسر'), pins: { in1: 2, in2: 3, in3: 4, in4: 5 } },
    { id: 'stepR', type: 'stepper', name: mt('Right motor', 'المحرك الأيمن'), pins: { in1: 6, in2: 7, in3: 8, in4: 9 } },
    { id: 'fwd', type: 'button', name: mt('Forward', 'للأمام'), pins: { pin: 14 } }, { id: 'back', type: 'button', name: mt('Back', 'للخلف'), pins: { pin: 15 } },
    { id: 'left', type: 'button', name: mt('Left', 'يسار'), pins: { pin: 16 } }, { id: 'right', type: 'button', name: mt('Right', 'يمين'), pins: { pin: 17 } },
    { id: 'go', type: 'button', name: mt('GO', 'انطلق'), pins: { pin: 10 } }, { id: 'clear', type: 'button', name: mt('Clear', 'مسح'), pins: { pin: 11 } },
    { id: 'buzzer', type: 'buzzer', name: mt('Buzzer', 'الجرس'), pins: { pin: 12 } }, { id: 'eyes', type: 'led', color: '#38bdf8', name: mt('Eye LEDs', 'ليد العينين'), pins: { pin: 13 } }
  ];
  const components = kit => (kit.board === 'bee' ? BEE : kit.components || []);

  // terminals per part type: [label on the part, pin key or net, note]
  function terminals(c, esp, servoNet, drv) {
    const low = esp ? '3V3' : '5V';                       // ESP32 inputs only take 3.3 V
    const div = esp ? { note: '1k / 2k' } : {};
    const sensor = (out, v) => [['VCC', { net: v }], ['GND', { net: 'GND' }], [out, { key: 'pin' }]];
    switch (c.type) {
      case 'led': return [['+', { key: 'pin' }, { note: '220 Ω' }], ['−', { net: 'GND' }]];
      case 'rgb': return [['R', { key: 'r' }, { note: '220 Ω' }], ['G', { key: 'g' }, { note: '220 Ω' }], ['B', { key: 'b' }, { note: '220 Ω' }], ['−', { net: 'GND' }]];
      case 'buzzer': return [['+', { key: 'pin' }], ['−', { net: 'GND' }]];
      case 'button': return [['1', { key: 'pin' }], ['2', { net: 'GND' }]];
      case 'pot': return sensor('OUT', low);
      case 'ldr': case 'rain': case 'soil': return sensor('AO', low);
      case 'irA': return sensor('AO', low);
      case 'ir': return sensor('DO', low);
      case 'gas': return [['VCC', { net: '5V' }], ['GND', { net: 'GND' }], ['AO', { key: 'pin' }, esp ? { note: '10k / 20k' } : {}]];
      case 'dht': return [['S', { key: 'pin' }], ['+', { net: low }], ['−', { net: 'GND' }]];
      case 'pir': return sensor('OUT', '5V');
      case 'servodriver': return [['VCC', { net: low }], ['GND', { net: 'GND' }], ['SCL', { pin: esp ? 22 : 19 }], ['SDA', { pin: esp ? 21 : 18 }], ['V+', { net: 'VS' }], ['V−', { net: 'GND' }]];
      case 'relay': return [['VCC', { net: '5V' }], ['GND', { net: 'GND' }], ['IN', { key: 'pin' }], ['COM', { net: '5V' }, { note: 'NO → load' }]];
      case 'servo': if (c.pins && c.pins.ch !== undefined && drv) return [['SIG', { via: 'CH' + c.pins.ch }], ['V+', { via: 'CH' + c.pins.ch + '+', net: 'VS' }], ['GND', { via: 'CH' + c.pins.ch + '-', net: 'GND' }]];
        return [['SIG', { key: 'pin' }], ['V+', { net: servoNet }], ['GND', { net: 'GND' }]];
      case 'ultrasonic': return [['VCC', { net: '5V' }], ['TRIG', { key: 'trig' }], ['ECHO', { key: 'echo' }, div], ['GND', { net: 'GND' }]];
      case 'joyx': return [['+', { net: low }], ['GND', { net: 'GND' }], ['VRx', { key: 'pin' }]];
      case 'joyy': return [['VRy', { key: 'pin' }]];
      case 'lcd': return [['SDA', { pin: esp ? 21 : 18 }], ['SCL', { pin: esp ? 22 : 19 }], ['VCC', { net: '5V' }], ['GND', { net: 'GND' }]];
      case 'fan': return [['GATE', { key: 'pin' }, { note: 'IRLZ44N + diode' }], ['+', { net: '5V' }], ['−', { net: 'GND' }]];
      case 'stepper': return [['IN1', { key: 'in1' }], ['IN2', { key: 'in2' }], ['IN3', { key: 'in3' }], ['IN4', { key: 'in4' }], ['+', { net: 'VIN' }], ['−', { net: 'GND' }]];
      case 'motors': return [['ENA', { key: 'ena' }], ['IN1', { key: 'in1' }], ['IN2', { key: 'in2' }], ['IN3', { key: 'in3' }], ['IN4', { key: 'in4' }], ['ENB', { key: 'enb' }], ['12V', { net: 'VBAT' }], ['GND', { net: 'GND' }], ...(esp ? [['STBY', { net: '3V3' }, { note: 'TB6612 + VCC' }]] : [['5V', { net: '5V' }]])];
      default: return Object.keys(c.pins || {}).map(k => [k === 'pin' ? 'S' : k.toUpperCase(), { key: k }]).concat([['GND', { net: 'GND' }]]);
    }
  }
  const pinName = (esp, n) => (esp ? String(n) : n >= 14 ? 'A' + (n - 14) : 'D' + n);

  function netlist(kit) {
    if (kit.board === 'none') return null;
    const esp = kit.board === 'esp32', board = BOARDS[esp ? 'esp32' : 'nano'];
    let list = components(kit);
    const has = t => list.some(c => c.type === t), servos = list.filter(c => c.type === 'servo').length;
    // two servos moving together pull more current than USB gives, so they get their own supply
    const drv = list.find(c => c.type === 'servodriver'), ownPower = servos >= 2 || !!drv, servoNet = ownPower ? 'VS' : '5V';
    // the two axes of one joystick are one module: join each joyx with the joyy that follows it
    const parts = [];
    for (const c of list) { const p = parts[parts.length - 1]; if (c.type === 'joyy' && p && p.c.type === 'joyx' && !p.pair) p.pair = c; else parts.push({ c }); }
    let n = 0;
    const boxes = parts.map(({ c, pair }) => {
      const term = (cc, [t, to, extra]) => {
        const o = { t, comp: cc.id, ...(extra || {}) };
        if (to.via) { o.via = drv.id; o.at = to.via; o.color = to.net ? NETS[to.net].color : SIGNAL[n++ % SIGNAL.length]; return o; }
        if (to.net) { o.net = to.net; o.color = NETS[to.net].color; return o; }
        const v = to.key ? (cc.pins || {})[to.key] : to.pin; if (v === undefined || v === null || v === '') return null;
        o.pin = pinName(esp, Number(v)); o.color = SIGNAL[n++ % SIGNAL.length]; return o;
      };
      const terms = [c, pair].filter(Boolean).flatMap(cc => terminals(cc, esp, servoNet, drv).map(x => term(cc, x)).filter(Boolean));
      const name = pair ? mt(L2(c.name, 'en').replace(/\s*(X|x)$/, ''), L2(c.name, 'ar').replace(/\s*(أفقي|X|x)$/, '')) : c.name;
      return { id: c.id, ids: [c.id, pair && pair.id].filter(Boolean), type: c.type, name, color: c.color, terms, via: terms.some(x => x.via) ? drv.id : undefined };
    });
    const supply = (id, type, name, terms) => boxes.push({ id, ids: [id], type, name, supply: true, terms: terms.map(([t, net]) => ({ t, comp: id, net, color: NETS[net].color })) });
    if (kit.board === 'bee') supply('battery', 'aa4', mt('4 × AA battery + switch', '4 بطاريات AA + مفتاح'), [['+', 'VIN'], ['−', 'GND']]);
    if (has('motors')) { supply('battery', 'li2', mt('2 × 18650 battery + switch', 'بطاريتان 18650 + مفتاح'), [['+', 'VBAT'], ['−', 'GND']]); if (esp) supply('buck', 'buck', mt('Buck converter to 5 V', 'محوّل خفض إلى 5 فولت'), [['IN+', 'VBAT'], ['OUT+', '5V'], ['−', 'GND']]); }
    if (ownPower) esp ? supply('psu', 'psu', servos >= 4 ? mt('5 V 3 A servo supply', 'مصدر 5 فولت 3 أمبير للسيرفو') : mt('5 V 2 A servo supply', 'مصدر 5 فولت 2 أمبير للسيرفو'), [['+', 'VS'], ['−', 'GND']]) : supply('battery', 'aa4', mt('4 × AA battery pack', 'علبة 4 بطاريات AA'), [['+', 'VS'], ['−', 'GND']]);
    return { board, esp, boxes };
  }
  const L2 = (o, l) => (o && typeof o === 'object' ? o[l] || '' : String(o || ''));

  // ------------------------------------------------------------------ small part drawings (72 × 48)
  const G = {
    led: c => `<path d="M26 34V20a10 10 0 0 1 20 0v14z" fill="${c.color || '#ff3b3b'}" stroke="#334155"/><rect x="23" y="33" width="26" height="4" rx="1" fill="${c.color || '#ff3b3b'}" stroke="#334155"/><path d="M31 37v9M41 37v7" stroke="#94a3b8" stroke-width="2"/>`,
    rgb: () => `<path d="M26 32V20a10 10 0 0 1 20 0v12z" fill="#f8fafc" stroke="#334155"/><circle cx="32" cy="22" r="3.4" fill="#ff3b3b"/><circle cx="40" cy="22" r="3.4" fill="#22c55e"/><circle cx="36" cy="28" r="3.4" fill="#3b82f6"/><path d="M29 33v9M34 33v13M39 33v9M43 33v7" stroke="#94a3b8" stroke-width="1.8"/>`,
    buzzer: () => `<circle cx="36" cy="24" r="17" fill="#1f2937"/><circle cx="36" cy="24" r="12" fill="#374151"/><circle cx="36" cy="24" r="3.4" fill="#0b1220"/>`,
    button: () => `<rect x="20" y="8" width="32" height="32" rx="4" fill="#475569"/><circle cx="36" cy="24" r="10" fill="#f59f00"/><path d="M16 14h4M16 34h4M52 14h4M52 34h4" stroke="#94a3b8" stroke-width="3"/>`,
    pot: () => `<rect x="18" y="8" width="36" height="32" rx="5" fill="#1d6fb8"/><circle cx="36" cy="23" r="12" fill="#e2e8f0"/><path d="M36 23V13" stroke="#334155" stroke-width="3"/>`,
    pcb: (c, inner) => `<rect x="8" y="10" width="56" height="28" rx="3" fill="${c}"/>${inner}`,
    ldr: () => G.pcb('#1d4ed8', '<circle cx="20" cy="24" r="8" fill="#fde68a" stroke="#92400e"/><path d="M15 21h8v3h-8v3h9" fill="none" stroke="#92400e"/><rect x="40" y="17" width="14" height="14" fill="#2563eb" stroke="#dbeafe"/>'),
    ir: () => G.pcb('#1d4ed8', '<circle cx="18" cy="19" r="5" fill="#0f172a"/><circle cx="18" cy="30" r="5" fill="#93c5fd"/><rect x="38" y="17" width="16" height="13" fill="#2563eb" stroke="#dbeafe"/>'),
    rain: () => G.pcb('#334155', '<path d="M14 14v20M20 14v20M26 14v20M32 14v20M38 14v20M44 14v20M50 14v20M56 14v20" stroke="#cbd5e1" stroke-width="2"/>'),
    soil: () => `<path d="M10 15h22l26 3 6 6-6 6-26 3H10z" fill="#111827"/><rect x="14" y="20" width="10" height="8" fill="#475569"/>`,
    dht: () => `<rect x="24" y="4" width="24" height="32" rx="3" fill="#38a3dc"/><path d="M28 10h16M28 15h16M28 20h16M28 25h16M28 30h16" stroke="#0c4a6e" stroke-width="2"/><path d="M29 36v9M36 36v9M43 36v9" stroke="#94a3b8" stroke-width="2"/>`,
    gas: () => G.pcb('#1d4ed8', '<circle cx="28" cy="24" r="13" fill="#cbd5e1" stroke="#64748b"/><path d="M19 18h18M17 24h22M19 30h18M24 13v22M32 13v22" stroke="#94a3b8"/>'),
    servodriver: () => `<rect x="2" y="9" width="68" height="30" rx="3" fill="#1e3a8a"/><rect x="28" y="11" width="16" height="8" fill="#22c55e"/><rect x="29" y="21" width="14" height="5" fill="#0b1220"/>${[0, 1, 2, 3].map(g => `<rect x="${6 + g * 16}" y="28" width="12" height="9" fill="#0b1220"/><path d="M${8 + g * 16} 30h8M${8 + g * 16} 32.5h8M${8 + g * 16} 35h8" stroke="#facc15" stroke-width="1.2"/>`).join('')}`,
    relay: () => G.pcb('#1d4ed8', '<rect x="26" y="14" width="24" height="20" fill="#60a5fa"/><rect x="54" y="13" width="8" height="22" fill="#22c55e"/>'),
    pir: () => G.pcb('#15803d', '<circle cx="36" cy="24" r="13" fill="#f8fafc" stroke="#cbd5e1"/><path d="M27 18l18 12M45 18L27 30M36 11v26" stroke="#dbe4ee"/>'),
    servo: () => `<rect x="14" y="16" width="44" height="24" rx="3" fill="#2563eb"/><rect x="8" y="20" width="56" height="5" rx="1" fill="#1d4ed8"/><circle cx="46" cy="14" r="7" fill="#f8fafc" stroke="#94a3b8"/><rect x="22" y="11" width="26" height="6" rx="3" fill="#f8fafc" stroke="#94a3b8"/>`,
    ultrasonic: () => `<rect x="4" y="10" width="64" height="28" rx="3" fill="#1d4ed8"/><circle cx="20" cy="24" r="11" fill="#cbd5e1" stroke="#64748b"/><circle cx="52" cy="24" r="11" fill="#cbd5e1" stroke="#64748b"/><circle cx="20" cy="24" r="6" fill="#475569"/><circle cx="52" cy="24" r="6" fill="#475569"/>`,
    joyx: () => G.pcb('#0f172a', '<circle cx="36" cy="24" r="15" fill="#334155"/><circle cx="36" cy="24" r="9" fill="#64748b"/>'),
    lcd: () => `<rect x="3" y="6" width="66" height="36" rx="3" fill="#15803d"/><rect x="8" y="12" width="56" height="22" rx="2" fill="#1e3a8a"/><text x="12" y="22" font-size="7.5" font-family="monospace" fill="#dbeafe">PARADOX</text><text x="12" y="31" font-size="7.5" font-family="monospace" fill="#dbeafe">24C  55%</text>`,
    fan: () => `<circle cx="36" cy="24" r="21" fill="#1f2937"/><g fill="#94a3b8"><path d="M36 24c-4-9 0-17 7-16 3 6-1 12-7 16zM36 24c10 1 15 8 11 14-7 0-10-7-11-14zM36 24c-5 8-14 10-17 4 3-6 10-7 17-4z"/></g><circle cx="36" cy="24" r="4" fill="#e2e8f0"/>`,
    stepper: () => `<circle cx="36" cy="25" r="17" fill="#cbd5e1" stroke="#64748b"/><rect x="10" y="21" width="52" height="8" rx="4" fill="#cbd5e1" stroke="#64748b"/><circle cx="36" cy="17" r="4" fill="#d4a017"/><rect x="28" y="38" width="16" height="7" fill="#2563eb"/>`,
    motors: () => `<rect x="10" y="4" width="52" height="40" rx="3" fill="#b91c1c"/><rect x="22" y="7" width="28" height="16" fill="#111827"/><path d="M26 7v16M31 7v16M36 7v16M41 7v16M46 7v16" stroke="#475569" stroke-width="2"/><rect x="14" y="32" width="44" height="9" fill="#2563eb"/>`,
    aa4: () => `<rect x="6" y="6" width="60" height="36" rx="4" fill="#111827"/>${[0, 1, 2, 3].map(i => `<rect x="11" y="${9 + i * 8}" width="46" height="6.4" rx="2" fill="${i % 2 ? '#16a34a' : '#22c55e'}"/><rect x="57" y="${10.4 + i * 8}" width="3" height="3.6" fill="#cbd5e1"/>`).join('')}`,
    li2: () => `<rect x="4" y="6" width="64" height="36" rx="4" fill="#111827"/><rect x="9" y="10" width="51" height="13" rx="3" fill="#3b82f6"/><rect x="9" y="26" width="51" height="13" rx="3" fill="#3b82f6"/><rect x="60" y="14" width="3" height="5" fill="#cbd5e1"/><rect x="60" y="30" width="3" height="5" fill="#cbd5e1"/>`,
    psu: () => `<rect x="10" y="8" width="52" height="32" rx="5" fill="#1f2937"/><text x="36" y="28" text-anchor="middle" font-size="12" font-weight="700" fill="#f8fafc">5 V</text>`,
    buck: () => G.pcb('#1d4ed8', '<circle cx="24" cy="24" r="9" fill="#1f2937"/><rect x="40" y="16" width="14" height="16" fill="#2563eb" stroke="#dbeafe"/>')
  };
  G.irA = G.ir;
  const glyph = b => (G[b.type] || (() => G.pcb('#475569', '')))(b);

  // ------------------------------------------------------------------ diagram
  const W = 1000, BX = 415, BW = 170, ROW = 24, CW = 236, TOP = 34, OG = 74;
  function svg(kit) {
    if (kit.board === 'none') return loopSvg();
    const nl = netlist(kit); if (!nl || !nl.boxes.length) return '';
    const { board, boxes } = nl, ar = I18N.lang === 'ar';
    const rowOf = p => { const l = board.L.indexOf(p); return l >= 0 ? { s: 'L', i: l } : { s: 'R', i: board.R.indexOf(p) }; };
    // which side does each part sit on, and in what order
    const drv = boxes.find(b => b.type === 'servodriver'), outer = boxes.filter(b => b.via), inner = boxes.filter(b => !b.via);
    const H0 = b => Math.max(76, 38 + b.terms.length * 20), H = b => (b === drv && outer.length ? Math.max(H0(b), outer.reduce((n, x) => n + H0(x) + 14, -14)) : H0(b));
    const tot = { L: 0, R: 0 };
    for (const b of inner) { const sig = b.terms.filter(x => x.pin).map(x => rowOf(x.pin)); if (!sig.length) continue; const l = sig.filter(x => x.s === 'L').length; b.side = l * 2 >= sig.length ? 'L' : 'R'; b.key = sig.reduce((n, x) => n + x.i, 0) / sig.length; tot[b.side] += H(b) + 14; }
    const mot = drv || boxes.find(b => b.type === 'motors');
    for (const b of inner) if (!b.side) { b.side = mot ? mot.side : tot.L <= tot.R ? 'L' : 'R'; b.key = 99; tot[b.side] += H(b) + 14; }
    const nets = {}, used = {};
    const col = { L: inner.filter(b => b.side === 'L').sort((a, b) => a.key - b.key), R: inner.filter(b => b.side === 'R').sort((a, b) => a.key - b.key) };
    const boardH = board.L.length * ROW + 20, h = Math.max(tot.L, tot.R, boardH + 130) + TOP;
    const by = Math.max(TOP + 50, (h - boardH) / 2 - 10), pinY = i => by + 22 + i * ROW;
    const X = { L: { term: CW, edge: BX, d: 1 }, R: { term: W - CW, edge: BX + BW, d: -1 } };
    for (const s of ['L', 'R']) {
      let y = TOP + Math.max(0, (h - TOP - tot[s]) / 2);
      // nudge the column so that no part terminal lines up with a power pin's wire
      const rails = board[s].map((p, i) => (Object.values(board.nets).includes(p) ? pinY(i) : null)).filter(v => v !== null);
      const gap = o => { let z = y + o, m = 99; for (const b of col[s]) { b.terms.forEach((_, i) => rails.forEach(r => { m = Math.min(m, Math.abs(z + 40 + i * 20 - r)); })); z += H(b) + 14; } return Math.min(m, 9); };
      y += [0, 3, -3, 6, -6, 9, -9, 12, -12].reduce((a, o) => (y + o >= TOP - 12 && gap(o) > gap(a) + 1 ? o : a), 0);
      for (const b of col[s]) { b.y = y; b.h = H(b); b.terms.forEach((x, i) => { x.y = y + 40 + i * 20; x.side = s; }); y += b.h + 14; }
      nets[s] = [...new Set(col[s].flatMap(b => b.terms.filter(x => x.net).map(x => x.net)))];
      nets[s].forEach(n => (used[n] = (used[n] || 0) + 1));
    }
    const out = [], dots = [], wire = (d, color, ids, w = 2.6) => out.push(`<g class="w" data-c="${ids.join(' ')}"><path d="${d}" class="halo"/><path d="${d}" stroke="${color}" stroke-width="${w}"/></g>`);
    const railX = (s, n) => X[s].term + X[s].d * (12 + nets[s].indexOf(n) * 11);
    const idsOf = (n, s) => boxes.filter(b => (!s || b.side === s) && b.terms.some(x => x.net === n)).flatMap(b => b.ids);
    // servos on the driver: three straight wires each, from its channel header
    if (drv && outer.length) {
      const l = drv.side === 'L', edge = l ? 0 : W; let y = drv.y; drv.channels = [];
      for (const b of outer) {
        b.side = drv.side; b.x = l ? -OG - CW : W + OG; b.y = y; b.h = H0(b); const to = l ? b.x + CW : b.x;
        b.terms.forEach((x, i) => { x.y = y + 40 + i * 20; wire(`M${edge} ${x.y}H${to}`, x.color, [...b.ids, drv.id]); dots.push([edge, x.y, x.color]); });
        drv.channels.push({ t: b.terms[0].at, y: y + 60 }); y += b.h + 14;
      }
    }
    // power rails
    let under = 0; const bottom = by + boardH;
    for (const n of Object.keys(used)) {
      const bp = board.nets[n], c = NETS[n].color, link = {};
      for (const s of ['L', 'R']) {
        if (!nets[s].includes(n)) continue;
        const ys = col[s].flatMap(b => b.terms.filter(x => x.net === n).map(x => x.y)), x = railX(s, n);
        const i = bp ? board[s].indexOf(bp) : -1;
        if (i >= 0) { ys.push(pinY(i)); wire(`M${X[s].edge} ${pinY(i)}H${x}`, c, idsOf(n)); dots.push([x, pinY(i), c]); }
        link[s] = { x, i, ys };
      }
      // the rail's pin is on the other side of the board (or both sides share a battery): go round underneath
      const need = ['L', 'R'].filter(s => link[s] && link[s].i < 0);
      if (need.length && (bp || need.length === 2)) {
        const uy = bottom + (board.usb === 'bottom' ? 38 : 14) + under++ * 11;
        if (bp && !(need.length === 2)) {
          const s = need[0], o = s === 'L' ? 'R' : 'L', oi = board[o].indexOf(bp), ox = X[o].edge - X[o].d * (8 + under * 5);
          if (link[o]) { wire(`M${link[o].x} ${uy}H${link[s].x}`, c, idsOf(n)); link[o].ys.push(uy); dots.push([link[o].x, uy, c]); } else wire(`M${X[o].edge} ${pinY(oi)}H${ox}V${uy}H${link[s].x}`, c, idsOf(n));
          link[s].ys.push(uy);
        } else { wire(`M${link.L.x} ${uy}H${link.R.x}`, c, idsOf(n)); link.L.ys.push(uy); link.R.ys.push(uy); }
      }
      for (const s of ['L', 'R']) if (link[s]) {
        const { x, ys } = link[s]; if (ys.length > 1) wire(`M${x} ${Math.min(...ys)}V${Math.max(...ys)}`, c, idsOf(n));
        col[s].forEach(b => b.terms.filter(t => t.net === n).forEach(t => { wire(`M${X[s].term} ${t.y}H${x}`, c, b.ids); dots.push([x, t.y, c]); }));
      }
    }
    // signals: each gets its own vertical lane, ordered so that wires do not cross without need
    let over = 0;
    for (const s of ['L', 'R']) {
      const inner = X[s].edge - X[s].d * 14, outer = railX(s, nets[s][nets[s].length - 1]) + X[s].d * 12, sig = [];
      col[s].forEach(b => b.terms.filter(t => t.pin).forEach(t => { const r = rowOf(t.pin); if (r.i < 0) return; sig.push({ b, t, r, y1: r.s === s ? pinY(r.i) : TOP - 8 + over * 0, far: r.s !== s }); }));
      const up = sig.filter(x => x.t.y < x.y1 - 1).sort((a, b) => a.y1 - b.y1), down = sig.filter(x => x.t.y > x.y1 + 1).sort((a, b) => b.y1 - a.y1);
      const lanes = Math.max(up.length, down.length); [up, down].forEach((g, k) => g.forEach((x, i) => { x.x = inner + (outer - inner) * (i + (k ? 0.75 : 0.25)) / lanes; }));
      for (const x of sig) {
        const { t, b } = x;
        if (x.far) { const o = X[x.r.s], y0 = pinY(x.r.i), oy = by - 14 - over++ * 9; wire(`M${o.edge} ${y0}H${o.edge - o.d * 8}V${oy}H${x.x ?? inner}V${t.y}H${X[s].term}`, t.color, b.ids); }
        else wire(x.x === undefined ? `M${X[s].edge} ${x.y1}H${X[s].term}` : `M${X[s].edge} ${x.y1}H${x.x.toFixed(1)}V${t.y}H${X[s].term}`, t.color, b.ids);
      }
    }
    const usedPins = new Map(); boxes.forEach(b => b.terms.forEach(x => x.pin && usedPins.set(x.pin, x.color)));
    Object.keys(used).forEach(n => board.nets[n] && usedPins.set(board.nets[n], NETS[n].color));
    const pins = ['L', 'R'].map(s => board[s].map((p, i) => { const c = usedPins.get(p), x = X[s].edge - (s === 'L' ? 0 : 14); return `<rect x="${x}" y="${pinY(i) - 7}" width="14" height="14" rx="3" fill="${c || '#cbd5e1'}"/><text x="${s === 'L' ? x + 20 : x - 6}" y="${pinY(i) + 4.5}" text-anchor="${s === 'L' ? 'start' : 'end'}" class="pin${c ? ' on' : ''}">${nl.esp && /^\d+$/.test(p) ? 'IO' + p : p}</text>`; }).join('')).join('');
    const uy = board.usb === 'top' ? by - 10 : by + boardH - 12;
    const boxSvg = b => {
      const l = b.side === 'L', x = b.x ?? (l ? 0 : W - CW), tx = l ? x + CW : x, gx = b.channels ? x + CW / 2 - 36 : l ? x + 12 : x + CW - 84, room = 26;
      const nm = L(b.name), nmS = nm.length > room ? nm.slice(0, room - 1) + '…' : nm;
      return `<g class="part" data-c="${b.ids.join(' ')}" tabindex="0" role="button" aria-label="${esc(nm)}"><title>${esc(nm)}</title><rect x="${x + 1}" y="${b.y}" width="${CW - 2}" height="${b.h}" rx="10" class="box"/>
        <text x="${x + CW / 2}" y="${b.y + 21}" text-anchor="middle" class="nm">${esc(nmS)}</text><g transform="translate(${gx} ${b.y + 30 + (b.h - 38 - 48) / 2})">${glyph(b)}</g>${(b.channels || []).map(c => `<text x="${l ? x + 10 : x + CW - 10}" y="${c.y + 4.5}" text-anchor="${l ? 'start' : 'end'}" class="tm">${c.t}</text>`).join('')}
        ${b.terms.map(t => `<circle cx="${tx}" cy="${t.y}" r="4.5" fill="${t.color}" stroke="#fff" stroke-width="1.5"/><text x="${tx + (l ? -10 : 10)}" y="${t.y + 4.5}" text-anchor="${l ? 'end' : 'start'}" class="tm">${l && t.note ? `<tspan class="nt">${t.note}  </tspan>` : ''}${t.t}${!l && t.note ? `<tspan class="nt">  ${t.note}</tspan>` : ''}</text>`).join('')}</g>`;
    };
    const wide = outer.length ? OG + CW : 0, x0 = wide && drv.side === 'L' ? -wide : 0;
    return `<svg class="circuit${wide ? ' wide' : ''}" viewBox="${x0} 0 ${W + wide} ${Math.ceil(h + 8)}" direction="ltr" role="img" aria-label="${ar ? 'مخطط التوصيل' : 'Wiring diagram'}">
      <g class="wires">${out.join('')}</g>${dots.map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${c}"/>`).join('')}
      <g><rect x="${BX}" y="${by}" width="${BW}" height="${boardH}" rx="10" fill="${nl.esp ? '#16202e' : '#0b5d8a'}"/><rect x="${BX + BW / 2 - 17}" y="${uy}" width="34" height="22" rx="3" fill="#cbd5e1"/><text x="${BX + BW / 2}" y="${uy + 15}" text-anchor="middle" class="usb">USB</text>${boxes.some(b => b.type === 'buck' || (b.type === 'motors' && !nl.esp)) || used.VIN ? '' : `<text x="${BX + BW / 2}" y="${board.usb === 'top' ? uy - 24 : uy + 40}" text-anchor="middle" class="usbn">${ar ? 'الطاقة من كابل USB' : 'powered by the USB cable'}</text>`}
        <rect x="${BX + BW / 2 - 26}" y="${by + boardH / 2 - 26}" width="52" height="52" rx="4" fill="${nl.esp ? '#cbd5e1' : '#10263b'}"/>${pins}<text x="${BX + BW / 2}" y="${by - (board.usb === 'top' ? 52 : 18)}" text-anchor="middle" class="nm">${board.name}</text></g>
      ${boxes.map(boxSvg).join('')}</svg>`;
  }

  // Grade 2: no board, just the closed loop the children build with tiles
  function loopSvg() {
    const M = (en, a) => (I18N.lang === 'ar' ? a : en), part = (x, y, g, nm) => `<g><rect x="${x}" y="${y}" width="150" height="96" rx="14" class="box"/><g transform="translate(${x + 39} ${y + 12})">${g}</g><text x="${x + 75}" y="${y + 82}" text-anchor="middle" class="nm">${nm}</text></g>`;
    const sw = '<rect x="10" y="14" width="52" height="22" rx="6" fill="#475569"/><rect x="36" y="10" width="18" height="30" rx="5" fill="#f59f00"/>', mo = '<circle cx="36" cy="24" r="19" fill="#cbd5e1" stroke="#64748b"/><path d="M36 24L20 12M36 24l19-6M36 24l-2 20" stroke="#0a8f94" stroke-width="7" stroke-linecap="round"/><circle cx="36" cy="24" r="4" fill="#1f2937"/>', aa = `<rect x="4" y="8" width="64" height="32" rx="5" fill="#111827"/><rect x="9" y="12" width="52" height="10" rx="3" fill="#22c55e"/><rect x="9" y="26" width="52" height="10" rx="3" fill="#16a34a"/>`;
    const p = (d, c) => `<path d="${d}" class="halo"/><path d="${d}" stroke="${c}" stroke-width="7" stroke-linejoin="round"/>`;
    return `<svg class="circuit" viewBox="0 0 1000 470" direction="ltr" role="img" aria-label="${M('Closed loop diagram', 'مخطط الدائرة المغلقة')}">
      <g class="wires" fill="none">${p('M190 250V90H300M450 90H580M730 90H850V210', '#c2732b')}${p('M655 138V200', '#c2732b')}${p('M190 330V430H850V306M655 296V430', '#7a4a21')}</g><circle cx="655" cy="430" r="7" fill="#7a4a21"/>
      ${part(115, 240, aa, M('Battery 3 V', 'بطارية 3 فولت'))}${part(300, 42, sw, M('Switch', 'مفتاح'))}${part(580, 42, G.button(), M('Push button', 'زر ضغط'))}${part(580, 200, mo, M('Fan motor', 'محرك المروحة'))}${part(775, 210, G.led({ color: '#ff3b3b' }), M('LED', 'ليد'))}
      <text x="175" y="232" class="pm" fill="#c2732b">+</text><text x="175" y="362" class="pm" fill="#7a4a21">−</text>
      <g fill="#c2732b"><path d="M238 80l16 10-16 10zM510 80l16 10-16 10z"/></g><g fill="#7a4a21"><path d="M500 420l-16 10 16 10z"/></g></svg>`;
  }

  function table(kit) {
    const nl = netlist(kit); if (!nl) return '';
    const to = x => (x.via ? x.at.slice(0, -1).match(/^CH\d+$/) && /[+-]$/.test(x.at) ? x.at.slice(0, -1) : x.at : x.pin ? (nl.esp ? 'GPIO' + x.pin : x.pin) : L(NETS[x.net].name));
    return `<div class="wire-list">${nl.boxes.map(b => `<button type="button" class="wire-part" data-c="${b.ids.join(' ')}"><b>${esc(L(b.name))}</b><span dir="ltr">${b.terms.map(x => `<i style="--w:${x.color}"></i>${esc(x.t)} <em><bdi>${x.t === 'GND' ? '' : esc(to(x))}</bdi></em>`).join('<br>')}</span></button>`).join('')}</div>`;
  }

  // click or hover a part: only its wires stay bright
  function interactive(root) {
    let locked = null;
    const all = () => root.querySelectorAll('.circuit .w, .circuit .part, .wire-part');
    const show = c => { root.classList.toggle('focus', !!c); const ids = c ? c.split(' ') : []; all().forEach(e => e.classList.toggle('hot', ids.some(i => e.dataset.c.split(' ').includes(i)))); };
    root.querySelectorAll('.circuit .part, .wire-part').forEach(e => {
      const pick = () => { locked = locked === e.dataset.c ? null : e.dataset.c; show(locked); };
      e.addEventListener('mouseenter', () => { if (!locked) show(e.dataset.c); }); e.addEventListener('mouseleave', () => { if (!locked) show(null); });
      e.addEventListener('click', pick); e.addEventListener('keydown', ev => { if (e.tagName !== 'BUTTON' && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); pick(); } });
    });
  }
  window.CIRCUIT = { netlist, svg, table, interactive, components, NETS };
})();
