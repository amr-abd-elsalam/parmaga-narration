/* المنطقة العلوية (الشريط + ترويسة الدرس) تنسحب عند النزول في الصفحة وتعود
   عند الصعود — في وضع القراءة وحده. الإخفاء إزاحة CSS لا تغيير في الارتفاع،
   فلا فجوة ولا قفزة في الموضع. بلا هذا الملف تبقى المنطقة ثابتة كما كانت،
   فلا شيء في الدرس يعتمد عليه. */
(function () {
  'use strict';

  var body = document.body;
  if (!body || !body.classList.contains('page-lesson')) { return; }

  var strip = document.querySelector('.lesson-switch');
  var head = document.querySelector('.lesson-head');
  if (!strip || !head) { return; }

  var SLOP = 6;          /* أصغر حركة تُحسب نزولًا أو صعودًا، فلا ترتجف */
  var bandEnd = 0;       /* الموضع الذي تكون عنده الترويسة قد خرجت كاملة */
  var lastY = window.scrollY || window.pageYOffset || 0;
  var away = false;
  var queued = false;

  function y() { return window.scrollY || window.pageYOffset || 0; }

  /* الشريط لاصق، فالمنطقة كلها خرجت حين يمرّ أسفل الترويسة فوق أعلى
     الشاشة بمقدار ارتفاع الشريط. */
  function measure() {
    var rect = head.getBoundingClientRect();
    var bottom = rect.bottom + y();
    var h = strip.getBoundingClientRect().height;
    bandEnd = Math.round(bottom - h);
    if (!(bandEnd > 40)) { bandEnd = 40; }
  }

  function set(next) {
    if (away === next) { return; }
    away = next;
    if (next) { body.setAttribute('data-top-band', 'away'); }
    else { body.removeAttribute('data-top-band'); }
  }

  function paint() {
    queued = false;
    if (body.getAttribute('data-viewer-stage') === 'on') { set(false); return; }
    var now = y();
    if (now <= 4 || now < bandEnd) { set(false); lastY = now; return; }
    if (now > lastY + SLOP) { set(true); }
    else if (now < lastY - SLOP) { set(false); }
    lastY = now;
  }

  function onScroll() {
    if (queued) { return; }
    queued = true;
    window.requestAnimationFrame(paint);
  }

  /* التركيز بلوحة المفاتيح لا يقع على شريط خارج الشاشة: وصوله يعيده. */
  strip.addEventListener('focusin', function () { set(false); });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { measure(); paint(); });
  window.addEventListener('orientationchange', function () { measure(); paint(); });

  /* وضع العرض يخفي الشريط بحاله؛ وعند الخروج منه تعود المنطقة ظاهرة. */
  if (window.MutationObserver) {
    var mo = new window.MutationObserver(function () {
      if (body.getAttribute('data-viewer-stage') === 'on') { set(false); }
      else { measure(); set(false); lastY = y(); }
    });
    mo.observe(body, { attributes: true, attributeFilter: ['data-viewer-stage'] });
  }

  measure();
  paint();
}());
