/* Cover story — Christmas 2026
   크로스페이드 + 켄번즈 + 캔버스 눈/금빛 반짝임 + 화살표·인디케이터·스와이프 */
(function () {
  'use strict';

  var root = document.querySelector('[data-cover-slider]');
  if (!root) return;

  var slides = Array.prototype.slice.call(root.querySelectorAll('.cover-slide'));
  if (!slides.length) return;

  var dots = Array.prototype.slice.call(root.querySelectorAll('.cover-dot'));
  var cap = document.querySelector('.cover-cap');
  var placeEl = cap ? cap.querySelector('.place') : null;
  var numEl = cap ? cap.querySelector('.num') : null;
  var prevBtn = root.querySelector('.cover-nav.prev');
  var nextBtn = root.querySelector('.cover-nav.next');
  var canvas = root.querySelector('.cover-snow');

  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var INTERVAL = 5500;
  var current = 0;
  var timer = null;
  var capTimer = null;
  var hoverPause = false;
  var focusPause = false;
  var inView = true;

  slides.forEach(function (s, i) {
    if (i !== 0) s.setAttribute('aria-hidden', 'true');
  });

  /* ---------- slides & caption ---------- */

  function updateCaption(place, num) {
    if (!cap) return;
    if (reduceMQ.matches) {
      if (placeEl) placeEl.textContent = place;
      if (numEl) numEl.textContent = num;
      return;
    }
    window.clearTimeout(capTimer);
    cap.classList.add('is-swapping');
    capTimer = window.setTimeout(function () {
      if (placeEl) placeEl.textContent = place;
      if (numEl) numEl.textContent = num;
      cap.classList.remove('is-swapping');
    }, 240);
  }

  function go(next) {
    var n = (next + slides.length) % slides.length;
    if (n === current) return;
    current = n;

    slides.forEach(function (s, i) {
      var on = i === n;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
      if (on) {
        var img = s.querySelector('img');
        if (img && !reduceMQ.matches) {
          /* 켄번즈 모션을 매번 처음부터 다시 시작 */
          img.style.animation = 'none';
          void img.offsetWidth;
          img.style.animation = '';
        }
      }
    });

    dots.forEach(function (d, i) {
      var on = i === n;
      d.classList.toggle('is-active', on);
      d.setAttribute('aria-current', on ? 'true' : 'false');
    });

    updateCaption(
      slides[n].getAttribute('data-place') || '',
      slides[n].getAttribute('data-num') || ''
    );
  }

  /* ---------- autoplay ---------- */

  function shouldRun() {
    return !reduceMQ.matches && !hoverPause && !focusPause && !document.hidden && inView;
  }

  function restart() {
    window.clearTimeout(timer);
    timer = null;
    if (!shouldRun()) return;
    timer = window.setTimeout(function () {
      go(current + 1);
      restart();
    }, INTERVAL);
  }

  function nav(next) {
    go(next);
    restart();
  }

  if (prevBtn) prevBtn.addEventListener('click', function () { nav(current - 1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { nav(current + 1); });
  dots.forEach(function (d, i) {
    d.addEventListener('click', function () { nav(i); });
  });

  root.addEventListener('mouseenter', function () { hoverPause = true; restart(); });
  root.addEventListener('mouseleave', function () { hoverPause = false; restart(); });
  root.addEventListener('focusin', function (e) {
    /* 마우스 클릭으로 생긴 포커스는 자동 재생을 멈추지 않는다 */
    var byKeyboard = true;
    try {
      if (e.target && e.target.matches) byKeyboard = e.target.matches(':focus-visible');
    } catch (err) { byKeyboard = true; }
    if (!byKeyboard) return;
    focusPause = true;
    restart();
  });
  root.addEventListener('focusout', function () {
    focusPause = false;
    restart();
  });
  document.addEventListener('visibilitychange', restart);

  root.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); nav(current + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); nav(current - 1); }
  });

  /* ---------- swipe ---------- */

  var startX = 0, startY = 0, startT = 0, tracking = false;

  root.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target && e.target.closest && e.target.closest('button')) return;
    tracking = true;
    startX = e.clientX;
    startY = e.clientY;
    startT = Date.now();
  });

  root.addEventListener('pointerup', function (e) {
    if (!tracking) return;
    tracking = false;
    var dx = e.clientX - startX;
    var dy = e.clientY - startY;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4 && Date.now() - startT < 900) {
      nav(dx < 0 ? current + 1 : current - 1);
    }
  });

  root.addEventListener('pointercancel', function () { tracking = false; });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        inView = entry.isIntersecting;
        restart();
        if (inView) startLoop(); else stopLoop();
      });
    }, { threshold: 0.05 }).observe(root);
  }

  /* ---------- canvas: 눈 + 금빛 반짝임 ---------- */

  var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  var TAU = Math.PI * 2;
  var flakes = [];
  var sparks = [];
  var cw = 0, ch = 0, dpr = 1;
  var raf = null, lastT = 0;

  function active() {
    return !!ctx && !reduceMQ.matches && !document.hidden && inView;
  }

  function makeFlake(seed) {
    var depth = Math.random();
    return {
      x: Math.random() * cw,
      y: seed ? Math.random() * ch : -6 - Math.random() * 24,
      r: 0.5 + depth * 1.9,
      vy: 8 + depth * 22,
      vx: (Math.random() - 0.5) * 5,
      a: 0.15 + depth * 0.58,
      sway: Math.random() * TAU,
      swaySp: 0.35 + Math.random() * 0.85
    };
  }

  function makeSpark() {
    return {
      x: Math.random() * cw,
      y: ch * (0.04 + Math.random() * 0.46),
      r: 0.6 + Math.random() * 1.5,
      ph: Math.random() * TAU,
      sp: 0.45 + Math.random() * 1.0
    };
  }

  function buildParticles() {
    var count = Math.round((cw * ch) / 2500);
    if (count < 52) count = 52;
    if (count > 140) count = 140;
    flakes = [];
    for (var i = 0; i < count; i++) flakes.push(makeFlake(true));

    var sparkCount = Math.round(count / 4.5);
    if (sparkCount < 8) sparkCount = 8;
    if (sparkCount > 20) sparkCount = 20;
    sparks = [];
    for (var j = 0; j < sparkCount; j++) sparks.push(makeSpark());
  }

  function resize() {
    if (!canvas) return;
    var rect = root.getBoundingClientRect();
    cw = Math.max(1, Math.round(rect.width));
    ch = Math.max(1, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildParticles();
    if (!active()) {
      ctx.clearRect(0, 0, cw, ch);
    }
  }

  function drawFrame(t) {
    var dt = lastT ? Math.min((t - lastT) / 1000, 0.05) : 0.016;
    lastT = t;
    var sec = t / 1000;

    ctx.clearRect(0, 0, cw, ch);

    /* 금빛 반짝임 — 아주 작고 느리게 맥동 */
    for (var s = 0; s < sparks.length; s++) {
      var k = sparks[s];
      var tw = 0.5 + 0.5 * Math.sin(sec * k.sp * 1.8 + k.ph);
      ctx.beginPath();
      ctx.fillStyle = 'rgba(236,197,133,' + (0.1 + tw * 0.4).toFixed(3) + ')';
      ctx.arc(k.x, k.y, k.r * (0.7 + tw * 0.55), 0, TAU);
      ctx.fill();
    }

    /* 눈송이 */
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.sway += dt * f.swaySp;
      f.y += f.vy * dt;
      f.x += (f.vx + Math.sin(f.sway) * 6) * dt;

      if (f.y > ch + 6) {
        flakes[i] = makeFlake(false);
        continue;
      }
      if (f.x < -8) f.x = cw + 8;
      else if (f.x > cw + 8) f.x = -8;

      ctx.beginPath();
      ctx.fillStyle = 'rgba(252,248,240,' + f.a.toFixed(3) + ')';
      ctx.arc(f.x, f.y, f.r, 0, TAU);
      ctx.fill();
      /* 가까운 눈송이는 은은한 번짐을 더한다 */
      if (f.r > 1.5) {
        ctx.beginPath();
        ctx.fillStyle = 'rgba(252,248,240,0.07)';
        ctx.arc(f.x, f.y, f.r * 2.1, 0, TAU);
        ctx.fill();
      }
    }
  }

  function loop(t) {
    raf = null;
    drawFrame(t);
    if (active()) raf = requestAnimationFrame(loop);
    else lastT = 0;
  }

  function startLoop() {
    if (raf || !active()) return;
    lastT = 0;
    raf = requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    lastT = 0;
    if (ctx) ctx.clearRect(0, 0, cw, ch);
  }

  if (canvas && ctx) {
    resize();
    if ('ResizeObserver' in window) {
      new ResizeObserver(function () { resize(); }).observe(root);
    } else {
      window.addEventListener('resize', resize);
    }
    startLoop();
  }

  if (typeof reduceMQ.addEventListener === 'function') {
    reduceMQ.addEventListener('change', function () {
      restart();
      if (reduceMQ.matches) stopLoop(); else startLoop();
    });
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopLoop(); else startLoop();
  });

  restart();
})();
