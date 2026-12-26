/* Paradox kits — customer showcase (static, phone first). Built by showcase/build.js from the Hub's own content.
 * Uses the Hub's design, 3D viewer and circuit code; holds no lessons, firmware or printable files. */
(function () {
  const $ = s => document.querySelector(s), app = $('#app'), D = window.PX_DATA, kits = D.kits, brand = D.brand;
  const ar = () => I18N.lang === 'ar', M = (en, a) => (ar() ? a : en);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const board = k => ({ bee: 'Arduino Nano', none: M('No coding', 'بدون برمجة'), nano: 'Arduino Nano', esp32: 'ESP32' }[k.board] || k.board);
  const pic = (k, eager) => `<img class="kit-pic" src="img/kits/${k.id}.webp" alt="${esc(L(k.name))}" width="960" height="720" ${eager ? '' : 'loading="lazy"'}>`;
  const wa = k => `https://wa.me/${brand.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(k ? M(`Hello, I would like to know more about the ${k.name.en} kit (Grade ${k.grade}).`, `مرحباً، أريد معرفة المزيد عن ${k.name.ar} (الصف ${k.grade}).`) : M('Hello, I would like to know more about the Paradox kits.', 'مرحباً، أريد معرفة المزيد عن حقائب بارادوكس.'))}`;
  const ask = (k, cls = '') => `<a class="btn wa ${cls}" href="${esc(wa(k))}" target="_blank" rel="noopener">${M('Ask on WhatsApp', 'اسأل عبر واتساب')}</a>`;
  const hours = k => Math.round(k.levels.reduce((n, l) => n + l.lessons.reduce((m, x) => m + (x.minutes || 45), 0), 0) / 60);
  let shown = 'g5-rover';

  function home() {
    document.title = M('Paradox Academy kits', 'حقائب أكاديمية بارادوكس');
    const card = k => `<a class="kit-card" href="#/kit/${k.id}" style="--kit:${k.color}"><div class="kit-plate"><span class="num" aria-hidden="true">${k.grade}</span>${pic(k)}</div>
      <div class="kit-body"><div class="kit-top"><span>${t('grade')} ${k.grade}</span><span>${board(k)}</span></div><h3>${esc(L(k.name))}</h3><p>${esc(L(k.tagline))}</p></div></a>`;
    const band = (title, a, b) => `<div class="band-title"><h2>${title}</h2></div><div class="kit-grid">${kits.filter(k => k.grade >= a && k.grade <= b).map(card).join('')}</div>`;
    app.innerHTML = `<section class="hero"><div class="hero-in"><div class="hero-text"><h1>${t('hero_title')}</h1><p>${t('hero_sub')}</p><div id="heroKit"></div></div><div class="hero-art" id="heroArt"></div>
        <div class="grades" role="group" aria-label="${t('pick_grade')}">${kits.map(k => `<button type="button" data-k="${k.id}" style="--kit:${k.color}" title="${esc(L(k.name))}">${k.grade}</button>`).join('')}</div></div></section>
      <div class="page">${band(t('band_early'), 1, 2)}${band(t('band_mid'), 3, 6)}${band(t('band_high'), 7, 12)}
        <section class="show-hub"><div><h2>${M('One program runs every kit', 'برنامج واحد لكل الحقائب')}</h2><p>${M('Paradox Hub comes with the kits. Students build with blocks, try the program on a simulator, then run it on the real kit over USB. It works without internet, in Arabic and English.', 'يأتي برنامج Paradox Hub مع الحقائب. يبني الطلاب برامجهم بالبلوكات ويجربونها على المحاكي ثم يشغّلونها على الحقيبة الحقيقية عبر USB. يعمل بدون إنترنت وبالعربية والإنجليزية.')}</p>${ask()}</div>
          <img src="img/lab-${ar() ? 'ar' : 'en'}.webp" alt="${M('The block coding lab in Paradox Hub', 'مختبر البلوكات في Paradox Hub')}" width="1280" height="800" loading="lazy"></section></div>`;
    const show = k => {
      shown = k.id; $('.hero').style.setProperty('--kit', k.color);
      $('#heroKit').innerHTML = `<h2>${esc(L(k.name))}</h2><p>${esc(L(k.tagline))}</p><div class="row"><a class="btn primary" href="#/kit/${k.id}">${t('see_3d')}</a>${ask(k)}</div>`;
      $('#heroArt').innerHTML = `<a href="#/kit/${k.id}" aria-label="${esc(L(k.name))}"><span class="num" aria-hidden="true">${k.grade}</span>${pic(k, true)}</a>`;
      app.querySelectorAll('.grades button').forEach(b => { const on = b.dataset.k === k.id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    };
    app.querySelectorAll('.grades button').forEach(b => { b.onclick = () => show(kits.find(k => k.id === b.dataset.k)); });
    show(kits.find(k => k.id === shown) || kits[0]);
  }

  function kitPage(k) {
    document.title = `${L(k.name)} | Paradox`; const i = kits.indexOf(k), prev = kits[i - 1], next = kits[i + 1];
    document.documentElement.style.setProperty('--kit', k.color);
    const lessons = k.levels.reduce((n, l) => n + l.lessons.length, 0);
    app.innerHTML = `<div class="page show-kit"><div class="crumbs"><a href="#/">${M('All kits', 'كل الحقائب')}</a></div>
      <section class="kit-head"><div class="kit-info"><div class="kicker">${t('grade')} ${k.grade}${M(',', '،')} ${board(k)}</div><h1>${esc(L(k.name))}</h1><p>${esc(L(k.description))}</p>
        <div class="tags">${I18N.LA(k.skills).map(s => `<span class="tag">${esc(s)}</span>`).join('')}</div>
        <p class="show-facts">${M(`${k.levels.length} levels, ${lessons} lessons, about ${hours(k)} hours of learning`, `${k.levels.length} مستويات، ${lessons} دروس، حوالي ${hours(k)} ساعات من التعلّم`)}</p><div class="row">${ask(k)}</div></div></section>
      ${VIEW3D.html(k)}
      <h2 class="show-h">${M('What students learn', 'ماذا يتعلّم الطلاب')}</h2><div class="show-levels">${k.levels.map((l, n) => `<section class="card"><h3>${t('level')} ${n + 1}: ${esc(L(l.name))}</h3><p>${esc(L(l.summary))}</p><ol>${l.lessons.map(x => `<li>${esc(L(x.title))}</li>`).join('')}</ol>
        <details><summary>${M('In the box', 'في الصندوق')}</summary><ul>${l.bom.map(b => `<li>${b.qty} × ${esc(L(b.item))}</li>`).join('')}</ul></details></section>`).join('')}</div>
      <nav class="show-next">${prev ? `<a class="btn" href="#/kit/${prev.id}">${t('grade')} ${prev.grade}: ${esc(L(prev.name))}</a>` : '<span></span>'}${next ? `<a class="btn" href="#/kit/${next.id}">${t('grade')} ${next.grade}: ${esc(L(next.name))}</a>` : ''}</nav></div>`;
    VIEW3D.mount(k);
  }

  function route() {
    const [r, id] = location.hash.replace(/^#\/?/, '').split('/'); VIEW3D.close();
    const k = r === 'kit' && kits.find(x => x.id === id); k ? kitPage(k) : home(); $('#barAsk').href = wa(k || null); window.scrollTo(0, 0);
  }
  if (!localStorage.getItem('px_lang') && /^ar/i.test(navigator.language || '')) I18N.lang = 'ar';
  I18N.apply(); $('#brandName').textContent = brand.short; $('#barAsk').textContent = M('Ask on WhatsApp', 'اسأل عبر واتساب');
  $('#langBtn').textContent = ar() ? 'English' : 'العربية'; $('#langBtn').onclick = () => { I18N.set(ar() ? 'en' : 'ar'); location.reload(); };
  $('#foot').innerHTML = `<b>${esc(brand.name)}</b><span>${esc(L(brand.city))}</span><a href="mailto:${esc(brand.email)}">${esc(brand.email)}</a><a dir="ltr" href="${esc(wa())}" target="_blank" rel="noopener">${esc(brand.whatsapp)}</a>`;
  window.addEventListener('hashchange', route); route();
})();
