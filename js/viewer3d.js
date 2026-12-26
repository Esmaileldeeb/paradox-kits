/* Paradox Hub — "3D & circuit" tab: controls and parts list around the 3D viewer, linked to the wiring diagram.
 * The viewer itself (js/model/*, three.js) is loaded only when someone opens it. */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MODELS = ['g1-bee', 'g2-circuit-garden', 'g3-light-sound', 'g4-robo-pet', 'g5-rover', 'g6-weather', 'g7-smart-home', 'g8-robot-arm', 'g9-autobot', 'g10-vision-ai'];
  const has = k => MODELS.includes(k.id);
  const show = !!window.PX_SHOWCASE, base = show ? '' : '/';          // the customer showcase runs from a sub-folder and offers no downloads
  const poster = k => `${base}img/kits/${k.id}.webp`;
  let live = null, turn = 0;
  const lib = () => import(new URL(base + 'js/model/viewer.js', document.baseURI).href);
  function close() { turn++; if (live) { live.dispose(); live = null; } }

  function html(k) {
    const circuit = CIRCUIT.svg(k), list = CIRCUIT.table(k), notes = I18N.LA(k.wiring);
    const chk = (id, label, on) => `<label class="v3-chk"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}><span>${label}</span></label>`;
    return `${has(k) ? `<section class="v3" id="v3">
        <div class="v3-stage" id="v3Stage"><img class="v3-poster" src="${poster(k)}" alt="${esc(L(k.name))}"><div class="v3-msg" id="v3Msg">${t('v3_loading')}</div><div class="v3-tip hidden" id="v3Tip"></div></div>
        <div class="v3-bar"><button class="btn primary" id="v3Power" aria-pressed="false">${t('v3_on')}</button>
          <label class="v3-range"><span>${t('v3_explode')}</span><input type="range" id="v3Ex" min="0" max="100" value="0"></label>
          ${chk('v3Xray', t('v3_xray'))}${CIRCUIT.netlist(k) ? chk('v3Wires', t('v3_wires'), true) : ''}${chk('v3Spin', t('v3_spin'))}
          <label class="v3-lv"><span>${t('level')}</span><select class="input" id="v3Lv">${k.levels.map((_, i) => `<option value="${i + 1}" ${i === k.levels.length - 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label>
          <button class="btn ghost" id="v3Reset">${t('v3_reset')}</button><button class="btn ghost" id="v3Full">${t('v3_full')}</button></div>
        <aside class="v3-side"><div id="v3Info" class="v3-info"><p>${t('v3_hint')}</p></div><div id="v3List" class="v3-list"></div></aside>
      </section>` : `<div class="callout tip">${t('v3_none')}</div>`}
      <section class="circuit-sec" id="circuit"><div class="circuit-head"><h2>${t('circuit_title')}</h2><p>${k.board === 'none' ? t('circuit_loop') : t('circuit_hint')}</p></div>
        ${circuit ? `<div class="circuit-scroll">${circuit}</div>` : ''}${list}
        ${notes.length ? `<div class="circuit-notes"><h3>${t('wiring_notes')}</h3><ul>${notes.map(w => `<li>${w}</li>`).join('')}</ul></div>` : ''}</section>`;
  }

  async function mount(k) {
    const $ = s => document.querySelector(s), sec = $('#circuit'); if (sec) CIRCUIT.interactive(sec);
    if (!has(k) || !$('#v3Stage')) return;
    close(); const me = turn, stageEl = $('#v3Stage'), tip = $('#v3Tip'); let v;
    const info = i => {
      document.querySelectorAll('#v3List button').forEach(b => b.classList.toggle('on', !!i && b._k === key(i)));
      if (!i) { $('#v3Info').innerHTML = `<p>${t('v3_hint')}</p>`; return; }
      const p = i.printed, b = i.box;
      $('#v3Info').innerHTML = `<h3>${esc(L(i.name))}</h3><div class="v3-kind">${p ? t('v3_printed') : t('v3_electronic')}${I18N.lang === 'ar' ? '،' : ','} ${t('level')} ${i.level}</div>
        ${p && p.note ? `<p>${esc(L(p.note))}</p>` : ''}${p ? `<p>${[p.grams ? `${p.grams} g` : '', p.hours ? `${p.hours} h` : '', p.qty > 1 ? `×${p.qty}` : ''].filter(Boolean).join(', ')}</p>${show ? '' : `<a class="btn sm" href="/files/3d/${k.id}/stl/${p.file}.stl">${t('download')} STL</a>`}` : ''}
        ${b ? `<ul class="v3-pins" dir="ltr">${b.terms.map(x => `<li><i style="--w:${x.color}"></i><b>${esc(x.t)}</b><span>${esc(x.pin ? (k.board === 'esp32' ? 'GPIO' + x.pin : x.pin) : L(CIRCUIT.NETS[x.net].name))}</span></li>`).join('')}</ul>` : ''}`;
    };
    const key = i => (i.printed ? 'p' + i.printed.file : 'e' + (i.box ? i.box.id : i.name.en));
    try {
      const m = await lib(); if (me !== turn) return;
      v = await m.openKit(stageEl, k, { fill: 0.96, onSelect: info, onHover: (i, e) => { tip.classList.toggle('hidden', !i || !i.name); if (i && i.name && e) { const r = stageEl.getBoundingClientRect(); tip.textContent = L(i.name); tip.style.left = Math.min(e.clientX - r.left + 14, r.width - 150) + 'px'; tip.style.top = e.clientY - r.top + 16 + 'px'; } } });
      if (me !== turn) { v && v.dispose(); return; }
    } catch (e) { console.warn('3D viewer:', e.message); const msg = $('#v3Msg'); if (msg && me === turn) { stageEl.querySelector('.v3-canvas')?.remove(); msg.textContent = t('v3_fail'); $('#v3').classList.add('off'); } return; }
    live = v; stageEl.classList.add('ready');
    const list = $('#v3List'), items = v.list(), sect = (title, a) => { if (!a.length) return; const h = document.createElement('h4'); h.textContent = title; list.appendChild(h); a.forEach(i => { const b = document.createElement('button'); b.type = 'button'; b._k = key(i); b.textContent = L(i.name); b.onclick = () => v.select(v.state.sel === i.rec ? null : i.rec); list.appendChild(b); }); };
    sect(t('v3_electronics'), items.filter(i => !i.printed)); sect(t('v3_prints'), items.filter(i => i.printed));
    $('#v3Power').onclick = e => { const on = !v.state.on; v.power(on); e.target.textContent = on ? t('v3_off') : t('v3_on'); e.target.setAttribute('aria-pressed', on); };
    $('#v3Ex').oninput = e => v.explode(e.target.value / 100); $('#v3Xray').onchange = e => v.xray(e.target.checked); $('#v3Spin').onchange = e => v.spin(e.target.checked);
    if ($('#v3Wires')) $('#v3Wires').onchange = e => v.wires(e.target.checked);
    $('#v3Lv').onchange = e => v.level(+e.target.value); $('#v3Reset').onclick = () => { $('#v3Ex').value = 0; v.select(null); v.settle(0); };
    $('#v3Full').onclick = () => { const el = $('#v3'); document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen && el.requestFullscreen().catch(() => {}); };
    // choosing a part in the diagram also shows it in the model
    if (sec) sec.querySelectorAll('.circuit .part, .wire-part').forEach(e => e.addEventListener('click', () => v.selectComp(e.dataset.c.split(' ')[0])));
  }

  // one printed part in a window
  async function part(k, file, name) {
    APP.modal(`<h2>${esc(name)}</h2><div class="part3d" id="part3d"><div class="v3-msg">${t('v3_loading')}</div></div><p class="muted" id="partSize"></p><div class="row"><a class="btn primary" href="/files/3d/${k.id}/stl/${file}.stl">${t('download')} STL</a><button class="btn ghost" id="partClose">${t('close')}</button></div>`);
    const card = document.querySelector('#modalCard'), el = card.querySelector('#part3d'); card.classList.add('wide'); let v = null, gone = false;
    const end = () => { gone = true; if (v) v.dispose(); card.classList.remove('wide'); mo.disconnect(); };
    const mo = new MutationObserver(() => { if (document.querySelector('#modal').classList.contains('hidden') || !card.contains(el)) end(); }); mo.observe(document.querySelector('#modal'), { attributes: true, childList: true, subtree: true });
    card.querySelector('#partClose').onclick = () => APP.closeModal();
    try { const m = await lib(); v = await m.openPart(el, `/files/3d/${k.id}/stl/${file}.stl`, { color: k.color }); if (gone) return v.dispose(); el.classList.add('ready'); card.querySelector('#partSize').textContent = `${v.size.map(n => Math.round(n)).join(' × ')} mm`; }
    catch (e) { console.warn('3D part:', e.message); if (!gone) el.querySelector('.v3-msg').textContent = t('v3_fail'); }
  }
  window.VIEW3D = { has, poster, html, mount, close, part, get live() { return live; } };
})();
