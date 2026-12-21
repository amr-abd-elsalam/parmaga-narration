/* نصوص الصفحات: مفتاح واحد للدرس كله.
   كان لكل صفحة صفّها القابل للطي — 49 صفًا في درس واحد. صار للدرس مفتاح واحد
   يُظهر النصوص كلها أو يطويها كلها، ويتذكّر اختيار الطالب في المرة القادمة.
   النص يبقى في DOM داخل صفحته، فالمفتاح يرفع سمة واحدة على body ولا يبني شيئًا. */
(function () {
  'use strict';

  var KEY = 'parmaga:transcripts:on';
  var toggle = document.querySelector('[data-transcript-toggle]');
  var body = document.body;
  if (!toggle || !body) { return; }

  function stored() {
    try {
      var v = window.localStorage.getItem(KEY);
      return v === null ? true : v === '1';
    } catch (err) { return true; }
  }

  function store(on) {
    try { window.localStorage.setItem(KEY, on ? '1' : '0'); } catch (err) { /* بلا تخزين */ }
  }

  /* الاسم ثابت والحالة في aria-pressed: زر تبديل يُعلن حالته مرة واحدة،
     والقاعدة نفسها تتبعه في CSS فتُرسم الحالة المطفأة والمشغولة.
     النص ظاهر افتراضيًا: السمة تحمل الاختيار صراحة، فيُقرأ الطالب النص بلا ضغط. */
  function paint(on) {
    body.setAttribute('data-transcripts', on ? 'on' : 'off');
    toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  var on = stored();
  paint(on);

  toggle.addEventListener('click', function () {
    on = !on;
    store(on);
    paint(on);
  });
}());
