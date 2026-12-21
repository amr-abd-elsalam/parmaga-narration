/* زر الصعود إلى أعلى الصفحة: نسخة من زر موقع firdaws — يظهر بعد 400px من
   التمرير، وحلقته تقيس ما قُرئ من الدرس (نصف القطر 23 كما في الأصل)، ونقرته
   تعود إلى الأعلى بسلاسة. لا شيء يعتمد عليه: بلا هذا الملف يبقى زرًا مخفيًا
   ولا يتغيّر شيء في الدرس. */
(function () {
  'use strict';

  var btn = document.querySelector('[data-scroll-top]');
  if (!btn) { return; }

  var RADIUS = 23;
  var CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  var SHOW_AFTER = 400;
  var progress = btn.querySelector('.pg-top__progress');
  var waiting = false;

  /* الموضع يُقاس على شريط التشغيل نفسه لا على رقم ثابت: ارتفاعه يختلف بين
     المقاسات، والزر يقف 12px فوق شريط التقدّم دائمًا. */
  function place() {
    var chrome = document.querySelector('.viewer-progress') || document.querySelector('.viewer-bar');
    if (!chrome) { return; }
    var top = chrome.getBoundingClientRect().top;
    var offset = Math.max(0, Math.round(window.innerHeight - top + 12));
    btn.style.insetBlockEnd = offset + 'px';
  }

  function paint() {
    waiting = false;
    var y = window.scrollY || window.pageYOffset || 0;
    if (y > SHOW_AFTER) { btn.classList.add('is-visible'); }
    else { btn.classList.remove('is-visible'); }
    if (!progress) { return; }
    var doc = document.documentElement;
    var scrollable = doc.scrollHeight - window.innerHeight;
    var pct = scrollable > 0 ? Math.min(Math.max(y / scrollable, 0), 1) : 0;
    progress.setAttribute('stroke-dashoffset', String(CIRCUMFERENCE * (1 - pct)));
  }

  function onScroll() {
    if (waiting) { return; }
    waiting = true;
    window.requestAnimationFrame(paint);
  }

  btn.addEventListener('click', function () {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    /* الزر يختفي بعد العودة، فلا يُترك التركيز عليه: ينتقل إلى عنوان الدرس
       في أعلى الصفحة، وهو المكان الذي وصل إليه القارئ. */
    var head = document.querySelector('.page-lesson h1');
    if (head) {
      head.setAttribute('tabindex', '-1');
      try { head.focus({ preventScroll: true }); } catch (err) { try { head.focus(); } catch (err2) { /* بلا تركيز */ } }
    }
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', place);
  window.addEventListener('orientationchange', place);
  place();
  paint();
}());
