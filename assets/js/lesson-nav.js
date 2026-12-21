/* التنقل بين الدروس: الشريط أعلى الدرس، ولوحة «الدروس»، وبطاقة ما بعد آخر صفحة.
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
      var slot = it.node.querySelector('[data-lesson-state]');
      var current = it.id === here;
      if (current) { it.node.setAttribute('aria-current', 'page'); }
      else { it.node.removeAttribute('aria-current'); }
      if (!slot) { continue; }
      var saved = readSaved(it.id);
      var of = it.pages ? (' من ' + it.pages) : '';
      if (current && page) {
        slot.textContent = 'أنت هنا · صفحة ' + page + of;
      } else if (saved) {
        slot.textContent = 'آخر صفحة وصلت لها: ' + saved + of;
      } else {
        slot.textContent = 'لم تبدأه بعد';
      }
    }
  }

  function paintSwitch() {
    var items = lessonItems();
    var index = -1;
    for (var i = 0; i < items.length; i += 1) { if (items[i].id === here) { index = i; } }
    var code = document.querySelector('[data-lesson-here]');
    var meta = document.querySelector('[data-lesson-meta]');
    var current = index >= 0 ? items[index] : null;
    if (code) { code.textContent = current ? ('الدرس ' + current.code) : 'الدروس'; }
    /* الصيغة واحدة دائمًا: «درس N من M · X صفحة»، حتى مع درس واحد، فيفرّق
       الطالب بين واحد من واحد وواحد من أربعين. */
    if (meta) {
      if (!current) { meta.textContent = items.length + ' دروس'; }
      else {
        var of = 'درس ' + (index + 1) + ' من ' + items.length;
        meta.textContent = current.pages ? (of + ' · ' + current.pages + ' صفحة') : of;
      }
    }
    var openBtn = document.querySelector('[data-lesson-switch] [data-lesson-picker]');
    if (openBtn) {
      openBtn.setAttribute('aria-label', current
        ? ('الدروس: الدرس ' + current.code + ' — ' + current.title)
        : 'الدروس');
    }
    /* درس واحد: لا سهمان لا يفعلان شيئًا، بل سطر يقول الحال، ونفس السطر في
       اللوحة. */
    var single = (items.length <= 1);
    var note = document.querySelector('[data-lesson-single-note]');
    if (note) { note.hidden = !single; }
    var sheetNote = document.querySelector('[data-lesson-single-sheet]');
    if (sheetNote) { sheetNote.hidden = !single; }
    var prevBtn = document.querySelector('[data-lesson-prev]');
    var nextBtn = document.querySelector('[data-lesson-next]');
    if (prevBtn) { prevBtn.hidden = single; }
    if (nextBtn) { nextBtn.hidden = single; }
    var prev = index > 0 ? items[index - 1] : null;
    var next = (index >= 0 && index < items.length - 1) ? items[index + 1] : null;
    setStep('[data-lesson-prev]', prev);
    setStep('[data-lesson-next]', next);
    setStep('[data-lesson-prev-link]', prev, true);
    setStep('[data-lesson-next-link]', next, true);
    var note = document.querySelector('[data-lesson-next-note]');
    if (note) {
      if (next) { note.hidden = true; }
      else { note.hidden = false; note.textContent = 'لا توجد دروس أخرى متاحة الآن.'; }
    }
    var label = document.querySelector('[data-lesson-next-label]');
    if (label && next) { label.textContent = 'الدرس التالي: ' + next.code + ' — ' + next.title; }
  }

  /* خطوة واحدة في الشريط (زر) أو في التذييل (رابط): تُعطَّل حين لا يوجد درس. */
  function setStep(selector, target, isLink) {
    var nodes = document.querySelectorAll(selector);
    for (var i = 0; i < nodes.length; i += 1) {
      var node = nodes[i];
      if (target && target.href) {
        node.removeAttribute('disabled');
        node.removeAttribute('aria-disabled');
        node.setAttribute('href', target.href);
        if (!isLink) { node.setAttribute('data-lesson-target', target.href); }
        if (isLink) { node.hidden = false; }
      } else if (isLink) {
        node.hidden = true;
        node.removeAttribute('href');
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

    var restart = document.querySelector('[data-lesson-restart]');
    if (restart) {
      restart.addEventListener('click', function () {
        /* «من الأول» يعني الصفر فعلًا: الموضع المحفوظ يُصفَّر مع الانتقال إلى
           الصفحة الأولى، فلا تعود العودة التالية إلى آخر صفحة. */
        try { window.localStorage.setItem(STORE_PREFIX + here + ':page', '1'); }
        catch (err) { /* بلا تخزين */ }
        var target = window.location.pathname + window.location.search + '#page-1';
        if (window.location.hash === '#page-1') {
          try { window.location.reload(); } catch (err2) { window.location.href = target; }
        } else {
          window.location.href = target;
        }
      });
    }

    /* فعل واحد لكل غرض: زر «الدروس» في التذييل مكرّر لكارت النهاية على بعد
       بكسلات، فيُخفى حين يكون الكارت على الشاشة ويعود حين يغيب. */
    var card = document.querySelector('[data-lesson-next-card]');
    var footAll = document.querySelector('.lesson-nav-home');
    if (card && footAll) {
      if ('IntersectionObserver' in window) {
        var io = new window.IntersectionObserver(function (entries) {
          footAll.hidden = entries[0].isIntersecting;
        }, { root: null, threshold: 0.01 });
        io.observe(card);
      } else {
        footAll.hidden = true;
      }
    }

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
