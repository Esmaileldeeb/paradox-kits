/* Paradox Hub — i18n (English / Arabic) */
(function () {
  const STR = {
    hub: ['Learning Hub', 'منصة التعلّم'],
    nav_kits: ['Kits', 'الحقائب'], nav_teacher: ['Teacher', 'المعلّم'], nav_setup: ['Setup', 'التجهيز'],
    guest: ['Guest', 'زائر'],
    hero_title: ['Build it. Code it. <span>Understand it.</span>', 'ابنِها. برمجها. <span>افهمها.</span>'],
    hero_sub: ['Ten hands-on kits from Grade 1 to Grade 10 — 3D-printed bodies, real electronics, and step-by-step courses that grow with every student.',
               'عشر حقائب تعليمية عملية من الصف الأول حتى العاشر — هياكل مطبوعة ثلاثية الأبعاد وإلكترونيات حقيقية ودورات خطوة بخطوة تنمو مع كل طالب.'],
    stat_kits: ['kits', 'حقيبة'], stat_levels: ['levels', 'مستوى'], stat_lessons: ['lessons', 'درس'], stat_done: ['completed', 'مكتمل'],
    band_early: ['Early Explorers · Grades 1–2', 'المستكشفون الصغار · الصفوف 1–2'],
    band_mid: ['Young Makers · Grades 3–6', 'الصانعون الصغار · الصفوف 3–6'],
    band_high: ['Engineers · Grades 7–10', 'المهندسون · الصفوف 7–10'],
    grade: ['Grade', 'الصف'], level: ['Level', 'المستوى'], lessons: ['lessons', 'دروس'], minutes: ['min', 'دقيقة'],
    tab_course: ['Course', 'الدورة'], tab_bom: ['Kit contents', 'محتويات الحقيبة'], tab_print: ['3D printing', 'الطباعة ثلاثية الأبعاد'],
    nav_admin: ['Admin', 'الإدارة'], manual: ['Manual', 'الدليل'],
    tab_sources: ['Design sources', 'مصادر التصميم'], nav_catalog: ['Catalog', 'الكتالوج'], datasheet: ['Datasheet', 'ورقة المواصفات'],
    print_sheet: ['Print / Save PDF', 'طباعة / حفظ PDF'], sell_ok: ['Can sell', 'مسموح بالبيع'], sell_no: ['Not for sale', 'غير مسموح بالبيع'], sell_verify: ['Verify license', 'تحقق من الترخيص'],
    designer: ['Designer', 'المصمم'], license: ['License', 'الترخيص'], used_for: ['Use in this kit', 'الاستخدام في الحقيبة'], imported: ['Imported files', 'الملفات المستوردة'],
    benchmarks: ['Market benchmarks', 'مقارنة بالسوق'], how_import: ['How to add a design', 'كيف تضيف تصميماً'],
    tab_wiring: ['Wiring & pins', 'التوصيل والأطراف'], tab_model: ['3D & circuit', 'المجسم والدائرة'], see_3d: ['See it in 3D', 'شاهده ثلاثي الأبعاد'], close: ['Close', 'إغلاق'], pick_grade: ['Choose a grade', 'اختر الصف'], continue: ['Continue', 'تابع'],
    v3_loading: ['Loading the 3D model…', 'جارٍ تحميل المجسم…'], v3_fail: ['The 3D view needs WebGL, which is off on this computer. The picture and the wiring diagram below still work.', 'العرض ثلاثي الأبعاد يحتاج WebGL وهو غير مفعّل على هذا الجهاز. الصورة ومخطط التوصيل بالأسفل يعملان.'],
    v3_none: ['This kit has no assembled 3D model yet. Its parts are on the 3D printing tab.', 'لا يوجد مجسم مجمّع لهذه الحقيبة بعد. القطع موجودة في تبويب الطباعة ثلاثية الأبعاد.'],
    v3_on: ['Switch on', 'شغّل'], v3_off: ['Switch off', 'أطفئ'], v3_explode: ['Take apart', 'فكّك'], v3_xray: ['See inside', 'انظر للداخل'], v3_wires: ['Wires', 'الأسلاك'], v3_spin: ['Turn slowly', 'دوران بطيء'], v3_reset: ['Reset view', 'إعادة العرض'], v3_full: ['Full screen', 'ملء الشاشة'],
    v3_hint: ['Drag to turn, scroll or pinch to zoom. Tap a part to see its name and its wires.', 'اسحب للتدوير، وكبّر بالعجلة أو بإصبعين. اضغط على أي قطعة لترى اسمها وأسلاكها.'], v3_printed: ['3D-printed part', 'قطعة مطبوعة'], v3_electronic: ['Electronic part', 'قطعة إلكترونية'], v3_electronics: ['Electronics', 'الإلكترونيات'], v3_prints: ['Printed parts', 'القطع المطبوعة'],
    circuit_title: ['Wiring diagram', 'مخطط التوصيل'], circuit_hint: ['Tap a part to follow only its wires. Tap it again to show all wires.', 'اضغط على قطعة لتتبع أسلاكها فقط، واضغط عليها مرة أخرى لإظهار كل الأسلاك.'], circuit_loop: ['Current leaves the battery at +, goes through every tile and comes back at −. One gap stops it.', 'يخرج التيار من طرف + في البطارية ويمر بكل البلاطات ثم يعود إلى −. أي فجوة توقفه.'], wiring_notes: ['Wiring notes', 'ملاحظات التوصيل'], tab_software: ['Software', 'البرنامج'],
    open_lab: ['Open Lab', 'افتح المختبر'], free_lab: ['Free Lab', 'مختبر حر'], start: ['Start', 'ابدأ'],
    goals: ['You will learn', 'ستتعلّم'], steps: ['Steps', 'الخطوات'], challenge: ['Challenge', 'التحدّي'],
    quiz: ['Quick check', 'سؤال سريع'], mark_done: ['Mark lesson complete', 'أنهيت الدرس'], done: ['Completed', 'مكتمل'],
    next: ['Next lesson', 'الدرس التالي'], prev: ['Previous', 'السابق'], back_kit: ['Back to kit', 'العودة للحقيبة'],
    materials: ['You need', 'ستحتاج'], code_ref: ['Arduino code (reference)', 'كود أردوينو (مرجع)'], teacher_note: ['Teacher note', 'ملاحظة للمعلّم'],
    item: ['Item', 'القطعة'], qty: ['Qty', 'العدد'], notes: ['Notes', 'ملاحظات'], part: ['Part', 'الجزء'], file: ['File', 'الملف'],
    filament: ['Filament', 'الخيط'], print_time: ['Print time', 'زمن الطباعة'], download: ['Download', 'تحميل'],
    print_settings: ['Recommended print settings', 'إعدادات الطباعة المقترحة'],
    run: ['Run', 'تشغيل'], stop: ['Stop', 'إيقاف'], connect: ['Connect kit (USB)', 'توصيل الحقيبة (USB)'], disconnect: ['Disconnect', 'قطع الاتصال'],
    sim_mode: ['Simulator', 'المحاكي'], live_mode: ['Live kit', 'الحقيبة متصلة'], save: ['Save', 'حفظ'], saved: ['Saved ✓', 'تم الحفظ ✓'],
    reset_starter: ['Reset', 'إعادة'], lesson_panel: ['Lesson', 'الدرس'],
    t_kit: ['Virtual kit', 'الحقيبة الافتراضية'], t_code: ['Code', 'الكود'], t_console: ['Console', 'السجل'], t_chart: ['Chart', 'الرسم البياني'],
    t_dash: ['Dashboard', 'لوحة التحكم'], t_pad: ['Remote', 'التحكم'], t_ai: ['AI Trainer', 'مدرّب الذكاء'], t_arm: ['Arm control', 'تحكم الذراع'],
    code_hint: ['This is the real Arduino C++ your blocks make. Copy it into Arduino IDE to run without the Hub.', 'هذا كود أردوينو الحقيقي الناتج عن البلوكات. انسخه إلى Arduino IDE للتشغيل بدون المنصة.'],
    copy: ['Copy', 'نسخ'], copied: ['Copied!', 'تم النسخ!'], clear: ['Clear', 'مسح'], export_csv: ['Export CSV', 'تصدير CSV'],
    no_serial: ['USB live mode needs Chrome or Edge opened at http://localhost. The simulator still works.', 'وضع USB يحتاج متصفح Chrome أو Edge على http://localhost. المحاكي يعمل دائماً.'],
    connected: ['Kit connected', 'تم توصيل الحقيبة'], conn_fail: ['Could not talk to the kit. Is ParadoxCore flashed?', 'تعذّر التواصل مع الحقيبة. هل تم رفع ParadoxCore؟'],
    prog_done: ['Program finished', 'انتهى البرنامج'], prog_err: ['Error', 'خطأ'],
    who: ['Who is learning?', 'من يتعلّم الآن؟'], new_student: ['New student name', 'اسم طالب جديد'], class_name: ['Class (optional)', 'الفصل (اختياري)'],
    add: ['Add & continue', 'أضف وتابع'], cancel: ['Cancel', 'إلغاء'], continue_guest: ['Continue as guest', 'المتابعة كزائر'],
    teacher_title: ['Class progress', 'تقدّم الفصل'], student: ['Student', 'الطالب'], total: ['Total', 'الإجمالي'], no_students: ['No students yet. Students appear here after they pick their name.', 'لا يوجد طلاب بعد. سيظهر الطلاب هنا بعد اختيار أسمائهم.'],
    backup: ['Download backup', 'تحميل نسخة احتياطية'], remove: ['Remove', 'حذف'],
    setup_title: ['Kit setup guide', 'دليل تجهيز الحقائب'],
    correct: ['Correct! 🎉', 'إجابة صحيحة! 🎉'], wrong: ['Not quite — try again.', 'ليست صحيحة — حاول مرة أخرى.'],
    mission: ['Mission', 'المهمة'], moves: ['Moves', 'الحركات'], go: ['GO', 'انطلق'], clear_moves: ['Clear', 'مسح'], send_robot: ['Send to robot', 'أرسل للروبوت'],
    mission_ok: ['Mission complete! ⭐', 'أنجزت المهمة! ⭐'], mission_fail: ['Not there yet — change your plan and try again.', 'لم تصل بعد — غيّر خطتك وحاول مرة أخرى.'],
    bump: ['Oops! The bee bumped into something.', 'أوه! النحلة اصطدمت بشيء.'],
    check: ['Check circuit', 'افحص الدائرة'], rotate_hint: ['Pick a piece, then click a square. Click a placed piece to rotate it. Right-click to remove.', 'اختر قطعة ثم اضغط على مربع. اضغط على القطعة لتدويرها. زر الفأرة الأيمن للحذف.'],
    circuit_ok: ['It works! The circuit is closed. ⚡', 'تعمل! الدائرة مغلقة. ⚡'], circuit_fail: ['Not yet — follow the path from + back to −.', 'ليس بعد — تتبّع المسار من + حتى −.'],
    sw_toggle: ['Click a switch/button piece to press it', 'اضغط على المفتاح لتشغيله'],
    ai_start: ['Start camera', 'تشغيل الكاميرا'], ai_add: ['Hold to add samples', 'اضغط مطولاً لإضافة صور'], ai_samples: ['samples', 'صورة'], ai_predict: ['Prediction', 'التوقع'],
    ai_cam_src: ['Camera source', 'مصدر الكاميرا'], ai_webcam: ['Laptop webcam', 'كاميرا الحاسوب'], ai_espcam: ['ESP32-CAM URL', 'رابط ESP32-CAM'],
    ai_reset: ['Reset model', 'إعادة النموذج'], ai_add_class: ['Add class', 'إضافة فئة'],
    rec: ['Record pose', 'تسجيل وضعية'], play: ['Play poses', 'تشغيل الوضعيات'], clear_poses: ['Clear poses', 'مسح الوضعيات'],
    keys_hint: ['Keyboard: W A S D or arrows', 'لوحة المفاتيح: W A S D أو الأسهم'], speed: ['Speed', 'السرعة'],
    arena: ['Arena', 'الحلبة'], arena_free: ['Open floor', 'أرضية مفتوحة'], arena_walls: ['Obstacles', 'عوائق'], arena_line: ['Line track', 'مسار الخط'], arena_maze: ['Maze', 'متاهة'],
    reset_robot: ['Reset robot', 'إعادة الروبوت'], board: ['Board', 'اللوحة'], lab_kind: ['Lab', 'المختبر']
  };
  const I18N = {
    lang: localStorage.getItem('px_lang') || 'en',
    t(key) { const v = STR[key]; if (!v) return key; return this.lang === 'ar' ? v[1] : v[0]; },
    L(obj) { if (obj == null) return ''; if (typeof obj === 'string') return obj; return obj[this.lang] ?? obj.en ?? ''; },
    LA(obj) { if (!obj) return []; if (Array.isArray(obj)) return obj; return obj[this.lang] || obj.en || []; },
    isRTL() { return this.lang === 'ar'; },
    apply() {
      document.documentElement.lang = this.lang;
      document.documentElement.dir = this.isRTL() ? 'rtl' : 'ltr';
      document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = this.t(el.dataset.i18n); });
    },
    set(lang) { this.lang = lang; try { localStorage.setItem('px_lang', lang); } catch {} },
    loadBlocklyMsgs() {
      return new Promise(res => {
        const s = document.createElement('script');
        s.src = `vendor/blockly/msg/${this.lang === 'ar' ? 'ar' : 'en'}.js`;
        s.onload = res; s.onerror = res; document.head.appendChild(s);
      });
    }
  };
  window.I18N = I18N;
  window.t = k => I18N.t(k);
  window.L = o => I18N.L(o);
})();
