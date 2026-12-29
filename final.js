/* Праздник: финал первой части «Туркестана 1723».
   Подключение: <script src="final.js" defer></script> перед </body>.
   Главная: салют ~12 секунд и затихает. turkestan.html: праздник продолжается.
   Проверка: ?fest=main или ?fest=tk */
(function () {
  'use strict';
  var q = (location.search.match(/[?&]fest=(main|tk)/) || [])[1];
  var p = location.pathname;
  var mode = q || (/\/turkestan(\.html)?$/.test(p) ? 'tk' : /(\/|\/index\.html)$/.test(p) ? 'main' : null);
  if (!mode) return;

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var st = document.createElement('style');
  st.textContent =
    '.tf-cv{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:8998;transition:opacity 2s}' +
    '.tf-msg{position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 56px);margin:auto;max-width:420px;z-index:9004;pointer-events:none;' +
    'padding:14px 16px;text-align:center;background:rgba(23,21,48,.94);border:2px solid #e8c46a;border-radius:40px 40px 8px 8px;color:#f1e6d2;' +
    'font:700 22px/1.25 Philosopher,Georgia,serif;transition:opacity 2s}' +
    '.tf-msg small{display:block;margin-top:4px;font-size:15px;font-weight:400;color:#5fd6c9}' +
    '.tf-off{opacity:0}' +
    '.tf-btn{position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);z-index:9004;min-height:40px;padding:8px 14px;cursor:pointer;' +
    'background:#171530;color:#e8c46a;border:1px solid #e8c46a;border-radius:6px;font:700 14px Philosopher,Georgia,serif}';
  document.head.appendChild(st);

  function add(tag, cls, html) {
    var e = document.createElement(tag);
    e.className = cls; if (html) e.innerHTML = html;
    document.body.appendChild(e);
    return e;
  }

  var msg = add('div', 'tf-msg', 'Той в честь Туркестана!<small>Финал первой части готов</small>');
  msg.setAttribute('role', 'status');
  // надпись уходит через 8 секунд, чтобы не закрывать страницу
  setTimeout(function () { msg.classList.add('tf-off'); }, 8000);

  if (reduce) return;

  var cv = add('canvas', 'tf-cv'), c = cv.getContext('2d');
  var W, H, parts = [], raf = 0, next = 0, last = 0, on = true;
  var end = mode === 'main' ? performance.now() + 12000 : Infinity;
  var colors = ['#e8c46a', '#2fb5a8', '#5fd6c9', '#d8434b', '#f1e6d2'];
  function size() { W = cv.width = innerWidth; H = cv.height = innerHeight; }
  size(); addEventListener('resize', size);

  function burst() {
    var x = W * (0.15 + Math.random() * 0.7), y = H * (0.12 + Math.random() * 0.35);
    var col = colors[Math.random() * colors.length | 0];
    for (var i = 0; i < 48; i++) {
      var a = i / 48 * 6.283, s = (i % 2 ? 130 : 75) + Math.random() * 20;   // двойное кольцо, как узор
      parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1.8, c: col });
    }
  }
  function frame(t) {
    var dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    if (t < end && t > next) { burst(); next = t + (mode === 'main' ? 600 : 1800); }
    c.clearRect(0, 0, W, H);
    parts = parts.filter(function (o) { return (o.life -= dt) > 0; });
    parts.forEach(function (o) {
      o.vx *= 0.98; o.vy = o.vy * 0.98 + 60 * dt;
      o.x += o.vx * dt; o.y += o.vy * dt;
      c.globalAlpha = Math.min(1, o.life); c.fillStyle = o.c;
      c.fillRect(o.x - 2, o.y - 2, 4, 4);
    });
    if (t >= end && !parts.length) { cv.remove(); raf = 0; return; }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  if (mode === 'tk') {
    var btn = add('button', 'tf-btn', 'Выключить салют');
    btn.type = 'button';
    btn.onclick = function () {
      on = !on;
      btn.textContent = on ? 'Выключить салют' : 'Включить салют';
      if (on) { last = 0; raf = requestAnimationFrame(frame); }
      else { cancelAnimationFrame(raf); c.clearRect(0, 0, W, H); parts = []; }
    };
  }
})();
