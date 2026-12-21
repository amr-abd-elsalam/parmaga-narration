/* التنقل بين الدروس: سهمان في الشريط أعلى الدرس، واسم الدرس بينهما يُلمس
   فيفتح لوحة «الدروس». لا تنقّل آخر في أسفل الصفحة.
   الروابط كلها روابط HTML أصلية تعمل وحدها بلا هذا الملف؛ الملف يضيف فتح
   اللوحة، وتعطيل الطرفين حين لا يوجد درس قبله أو بعده، وحفظ موضع القراءة
   لكل درس على حدة حتى يرجع الطالب إلى الصفحة التي وصل إليها. */
(function () {
  'use strict';

  var STORE_PREFIX = 'parmaga:lesson:';
  var body = document.body;
  var here = (body && body.getAttribute('data-lesson-id')) || '';

  function digits(text) {
    var map = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
    return String(text || '').replace(/[٠-٩]/g, function (d) { return map[d] || d; });
  }

  /* أرقام الدروس في الواجهة كلمات لا أرقام: «الدرس الثاني» بدل «1-2»، فالرمز
     يُقرأ كسرًا أو تاريخًا ويلخبط الطالب. الأرقام نفسها تبقى في data-lesson-id
     وdata-lesson-code وفي الروابط ومفاتيح الحفظ، فهي للربط لا للقارئ. */
  var ORD_ONE = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع'];
  var ORD_LINK = ['الحادي', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع'];
  var ORD_TEN = { 20: 'العشرون', 30: 'الثلاثون', 40: 'الأربعون', 50: 'الخمسون', 60: 'الستون', 70: 'السبعون', 80: 'الثمانون', 90: 'التسعون' };

  /* 1 ← الأول، 10 ← العاشر، 11 ← الحادي عشر، 12 ← الثاني عشر، 21 ← الحادي
     والعشرون، وهكذا إلى 99. لا رقم مجرّد في أي حال. */
  function arabicOrdinal(n) {
    n = parseInt(n, 10);
    if (!n || n < 1) { return ''; }
    if (n <= 9) { return ORD_ONE[n - 1]; }
    if (n === 10) { return 'العاشر'; }
    if (n < 20) { return ORD_LINK[n - 11] + ' عشر'; }
    var tens = Math.floor(n / 10) * 10;
    var unit = n % 10;
    if (!ORD_TEN[tens]) { return ''; }
    return unit ? (ORD_LINK[unit - 1] + ' و' + ORD_TEN[tens]) : ORD_TEN[tens];
  }

  /* «1-2» ← «الدرس الثاني»: الحقل الأول وحدة، والثاني رقم الدرس داخلها. */
  function lessonOrdinal(code) {
    var m = /(\d+)\D+(\d+)/.exec(digits(code));
    if (!m) { return ''; }
    var word = arabicOrdinal(parseInt(m[2], 10));
    return word ? ('الدرس ' + word) : '';
  }

  function readSaved(id) {
    try {
      var raw = window.localStorage.getItem(STORE_PREFIX + id + ':page');
      var n = parseInt(raw, 10);
      return (!isNaN(n) && n > 0) ? n : 0;
    } catch (err) { return 0; }
  }

  function lessonItems() {
    var list = document.querySelector('[data-lesson-list]');
    if (!list) { return []; }
    var nodes = list.querySelectorAll('[data-lesson-id]');
    var out = [];
    for (var i = 0; i < nodes.length; i += 1) {
      var node = nodes[i];
      var link = node.querySelector('a[href]');
      out.push({
        node: node,
        id: node.getAttribute('data-lesson-id') || '',
        code: node.getAttribute('data-lesson-code') || '',
        label: node.getAttribute('data-lesson-label') || '',
        title: node.getAttribute('data-lesson-title') || '',
        pages: parseInt(node.getAttribute('data-lesson-pagecount'), 10) || 0,
        href: link ? link.getAttribute('href') : ''
      });
    }
    return out;
  }

  /* الصفحة المعروضة الآن: العارض يكتبها في عنوان الشريط بالعربية، ومنها
     تُقرأ عند فتح اللوحة، فلا يلزم ربط بين الملفين. */
  function livePage() {
    var count = document.querySelector('[data-viewer-count]');
    if (!count) { return 0; }
    var m = /(\d+)/.exec(digits(count.textContent));
    return m ? parseInt(m[1], 10) : 0;
  }

  function openPicker(trigger) {
    var dialog = document.querySelector('[data-lesson-picker-dialog]');
    if (!dialog) { return; }
    /* لو فُتحت الدروس من داخل «المزيد» تُطوى أولًا بمسار العارض نفسه، فلا
       تبقى لوحتان مفتوحتان فوق بعضهما ولا حالة لوحة منفصلة عن الواقع. */
    var motion = document.querySelector('#viewer-panel-motion');
    if (motion && motion.open) {
      var closer = motion.querySelector('[data-viewer-close]');
      if (closer) { closer.click(); }
    }
    paintStates();
    if (typeof dialog.showModal === 'function') { dialog.showModal(); }
    else { dialog.setAttribute('open', 'open'); }
    setExpanded(true);
    var first = dialog.querySelector('[aria-current="page"] a[href]') || dialog.querySelector('a[href]');
    if (first) { try { first.focus(); } catch (err) { /* بلا تركيز */ } }
  }

  function setExpanded(on) {
    var all = document.querySelectorAll('[data-lesson-picker]');
    for (var i = 0; i < all.length; i += 1) {
      all[i].setAttribute('aria-expanded', on ? 'true' : 'false');
    }
  }

  function closePicker() {
    var dialog = document.querySelector('[data-lesson-picker-dialog]');
    if (!dialog || !dialog.hasAttribute('open')) { return; }
    if (typeof dialog.close === 'function') { dialog.close(); }
    else { dialog.removeAttribute('open'); }
  }

  function paintStates() {
    var items = lessonItems();
    var page = livePage();
    for (var i = 0; i < items.length; i += 1) {
      var it = items[i];
      var current = it.id === here;
      /* الدرس الحالي يُعرَّف بالشكل وحده (حدّ وتظليل الصف) وبـaria-current
         لقارئ الشاشة. لا سطر حالة مكتوب تحت اسم الدرس. */
      if (current) { it.node.setAttribute('aria-current', 'page'); }
      else { it.node.removeAttribute('aria-current'); }
    }
  }

  function paintSwitch() {
    var items = lessonItems();
    var index = -1;
    for (var i = 0; i < items.length; i += 1) { if (items[i].id === here) { index = i; } }
    var code = document.querySelector('[data-lesson-here]');
    var current = index >= 0 ? items[index] : null;
    /* الاسم كما هو مكتوب في القائمة: «الوحدة الأولى ـ الدرس الأول». لا يُركَّب
       من الرمز 1-1، فالرمز للرابط لا للقارئ. */
    if (code) {
      code.textContent = current
        ? (current.label || lessonOrdinal(current.code) || 'الدروس')
        : 'الدروس';
    }
    /* ما بين السهمين يفتح قائمة الدروس، واسمه للقارئ هو ما يفتحه. */
    var openBtn = document.querySelector('[data-lesson-switch] [data-lesson-picker]');
    if (openBtn) {
      openBtn.setAttribute('aria-label', current
        ? ('الدروس: ' + (current.label || lessonOrdinal(current.code) || 'الدرس'))
        : 'الدروس');
    }
    var single = (items.length <= 1);
    var sheetNote = document.querySelector('[data-lesson-single-sheet]');
    if (sheetNote) { sheetNote.hidden = !single; }
    var prev = index > 0 ? items[index - 1] : null;
    var next = (index >= 0 && index < items.length - 1) ? items[index + 1] : null;
    setStep('[data-lesson-prev]', prev);
    setStep('[data-lesson-next]', next);
  }

  /* خطوة واحدة في الشريط: تُعطَّل حين لا يوجد درس في ذلك الاتجاه. */
  function setStep(selector, target) {
    var nodes = document.querySelectorAll(selector);
    for (var i = 0; i < nodes.length; i += 1) {
      var node = nodes[i];
      if (target && target.href) {
        node.removeAttribute('disabled');
        node.removeAttribute('aria-disabled');
        node.setAttribute('data-lesson-target', target.href);
      } else {
        node.setAttribute('disabled', 'disabled');
        node.setAttribute('aria-disabled', 'true');
        node.removeAttribute('data-lesson-target');
      }
    }
  }

  function go(selector) {
    var node = document.querySelector(selector);
    if (!node) { return; }
    var target = node.getAttribute('data-lesson-target') || node.getAttribute('href');
    if (target && target !== '#') { window.location.href = target; }
  }

  /* عدّاد الصفحات في سطر التعريف تحت العنوان يتبع العدد الحقيقي لصفحات
     الدرس، فلا يكذب السطر إذا صار الدرس أقل أو أكثر من 49 صفحة. */
  function paintPageTotal() {
    var total = document.querySelector('[data-page-total]');
    if (!total) { return; }
    var pages = document.querySelectorAll('[data-lesson-pages] .lesson-page');
    if (pages.length) { total.textContent = String(pages.length); }
  }

  function wire() {
    var pickers = document.querySelectorAll('[data-lesson-picker]');
    for (var i = 0; i < pickers.length; i += 1) {
      pickers[i].addEventListener('click', function (evt) {
        evt.preventDefault();
        openPicker(evt.currentTarget);
      });
    }
    var close = document.querySelector('[data-lesson-picker-close]');
    if (close) { close.addEventListener('click', closePicker); }
    var dialog = document.querySelector('[data-lesson-picker-dialog]');
    if (dialog) {
      /* النقر خارج اللوحة يغلقها: الهدف في هذه الحالة هو عنصر الـdialog نفسه. */
      dialog.addEventListener('click', function (evt) { if (evt.target === dialog) { closePicker(); } });
      dialog.addEventListener('close', function () { setExpanded(false); });
    }
    var links = document.querySelectorAll('[data-lesson-list] a[href]');
    for (var li = 0; li < links.length; li += 1) {
      if (links[li].getAttribute('data-lesson-wired') === '1') { continue; }
      links[li].setAttribute('data-lesson-wired', '1');
      links[li].addEventListener('click', function (evt) {
        var item = evt.currentTarget.closest('[data-lesson-id]');
        if (item && item.getAttribute('data-lesson-id') === here) {
          evt.preventDefault();
          closePicker();
        }
      });
    }
    var prev = document.querySelector('[data-lesson-prev]');
    var next = document.querySelector('[data-lesson-next]');
    if (prev) { prev.addEventListener('click', function () { go('[data-lesson-prev]'); }); }
    if (next) { next.addEventListener('click', function () { go('[data-lesson-next]'); }); }

    paintPageTotal();
    paintSwitch();
    paintStates();

    /* العدّاد يتغيّر مع كل صفحة، فتتبعه حالة «أنت هنا». */
    var count = document.querySelector('[data-viewer-count]');
    if (count && window.MutationObserver) {
      var mo = new window.MutationObserver(function () { paintStates(); });
      mo.observe(count, { childList: true, characterData: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', wire); }
  else { wire(); }
}());
