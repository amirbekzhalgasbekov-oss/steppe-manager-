/* Новогоднее оформление (светское, зимнее) + пасхалка в конце непрерывной прокрутки.
   Подключение: <script src="newyear.js" defer></script> перед </body>.
   Отключается само после END_DATE. ?ny=1 — показать в любое время, ?egg=1 — пасхалка без ограничений. */
(function () {
  'use strict';

  var END_DATE = new Date(2027, 0, 20);        // после этой даты украшения выключаются
  var NEW_YEAR = new Date(2027, 0, 1, 0, 0, 0);
  var qs = location.search;
  var force = /[?&]ny=1/.test(qs);
  var fwForce = /[?&]fw=1/.test(qs);           // ?fw=1 — показать салют как после полуночи
  var forceEgg = /[?&]egg=1/.test(qs);
  if (!force && new Date() > END_DATE) return;

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    sget: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    sset: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- стили ---------- */
  var css = [
    '.ny-snow{position:fixed;inset:0;width:100%;height:100%;z-index:9000;pointer-events:none;transition:opacity 2.5s}',
    '.ny-snow.off{opacity:0}',
    '.ny-frost{position:fixed;inset:0;z-index:8999;pointer-events:none;',
    ' background:radial-gradient(ellipse at 50% 0%,rgba(190,225,255,.10),transparent 55%),',
    ' radial-gradient(ellipse at 50% 100%,rgba(190,225,255,.07),transparent 50%);',
    ' box-shadow:inset 0 0 90px rgba(170,215,255,.10);transition:opacity 2.5s}',
    '.ny-frost.off{opacity:0}',
    '.ny-garland{position:fixed;left:0;right:0;top:0;z-index:9001;pointer-events:none;height:46px;',
    ' padding-top:env(safe-area-inset-top,0px);overflow:hidden;display:flex;transition:opacity 2.5s}',
    '.ny-garland.off{opacity:.12}',
    '.ny-seg{flex:none;width:84px;height:34px;position:relative}',
    '.ny-seg svg{position:absolute;left:0;top:0;width:84px;height:16px;overflow:visible}',
    '.ny-bulb{position:absolute;left:38px;top:13px;width:8px;height:12px;border-radius:50% 50% 55% 55%;',
    ' background:var(--c);box-shadow:0 0 10px 3px var(--c);animation:nyTw 2.4s ease-in-out infinite;animation-delay:var(--d)}',
    '.ny-bulb::before{content:"";position:absolute;left:2px;top:-4px;width:4px;height:5px;background:#3a4650;border-radius:1px}',
    '@keyframes nyTw{0%,100%{opacity:1}50%{opacity:.35}}',
    '.ny-chip{position:fixed;left:max(12px,env(safe-area-inset-left,0px));bottom:max(12px,env(safe-area-inset-bottom,0px));',
    ' z-index:9002;display:flex;align-items:center;gap:10px;padding:8px 12px 8px 8px;cursor:pointer;',
    ' background:rgba(8,14,22,.86);border:1px solid rgba(170,215,255,.28);color:#e8f2fb;',
    ' font:500 11px/1.35 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.04em;',
    ' -webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);text-align:left}',
    '.ny-chip:hover,.ny-chip:focus-visible{border-color:#bfe3ff;outline:none}',
    '.ny-chip svg{width:30px;height:34px;flex:none}',
    '.ny-chip b{display:block;font-weight:500;color:#bfe3ff;text-transform:uppercase;letter-spacing:.1em;font-size:10px}',
    '.ny-chip span{display:block;font-size:13px;color:#fff;font-variant-numeric:tabular-nums}',
    '.ny-chip small{display:block;font-size:10px;color:#8fa6ba;margin-top:1px}',
    /* пасхалка */
    '.ny-egg{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;',
    ' padding:max(20px,env(safe-area-inset-top,0px)) max(20px,env(safe-area-inset-right,0px)) max(20px,env(safe-area-inset-bottom,0px)) max(20px,env(safe-area-inset-left,0px));',
    ' background:rgba(5,7,10,.97);opacity:0;transition:opacity 2s;overflow-y:auto;color:#d7dde4;',
    ' font:400 16px/1.7 "Space Grotesk",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}',
    '.ny-egg.on{opacity:1}',
    '.ny-egg[hidden]{display:none}',
    '.ny-egg-in{max-width:34em;margin:auto;text-align:center}',
    '.ny-candles{display:flex;justify-content:center;align-items:flex-end;gap:16px;height:84px;margin-bottom:26px}',
    '.ny-candle{position:relative;width:10px;background:linear-gradient(90deg,#b9ad98,#e4dac6 50%,#b9ad98);border-radius:2px 2px 1px 1px;',
    ' height:var(--h)}',
    '.ny-candle::before{content:"";position:absolute;left:50%;top:-22px;width:12px;height:22px;margin-left:-6px;',
    ' border-radius:50% 50% 50% 50%/65% 65% 35% 35%;background:radial-gradient(ellipse at 50% 78%,#fff6d0 0,#ffc65a 40%,rgba(255,120,30,0) 78%);',
    ' filter:drop-shadow(0 0 10px rgba(255,170,60,.75));transform-origin:50% 100%;animation:nyFl 1.6s ease-in-out infinite;animation-delay:var(--d)}',
    '@keyframes nyFl{0%,100%{transform:scale(1,1) rotate(-1deg)}25%{transform:scale(.92,1.08) rotate(2deg)}55%{transform:scale(1.05,.94) rotate(-2deg)}80%{transform:scale(.96,1.05) rotate(1deg)}}',
    '.ny-egg h2{font:500 clamp(26px,6vw,38px)/1.15 "Space Grotesk",system-ui,sans-serif;color:#f3f5f7;letter-spacing:-.01em;margin-bottom:6px}',
    '.ny-egg .ny-sub{font:500 11px/1.4 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;color:#8b97a3;margin-bottom:26px}',
    '.ny-egg p{margin:0 0 16px;color:#c3ccd5}',
    '.ny-egg p.ny-dedic{color:#eef2f5}',
    '.ny-egg .ny-rem{margin-top:26px;font-size:22px;color:#ffd9a0;letter-spacing:.01em}',
    '.ny-egg .ny-ln{opacity:0;transform:translateY(6px);transition:opacity 1.6s,transform 1.6s}',
    '.ny-egg.on .ny-ln{opacity:1;transform:none;transition-delay:calc(var(--i) * .9s + .8s)}',
    '.ny-close{margin-top:30px;background:transparent;color:#aab6c2;border:1px solid #3a4652;padding:11px 18px;cursor:pointer;',
    ' font:500 12px/1 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;min-height:40px}',
    '.ny-close:hover,.ny-close:focus-visible{border-color:#ffd9a0;color:#ffd9a0;outline:none}',
    '.ny-fw{position:fixed;inset:0;width:100%;height:100%;z-index:9000;pointer-events:none}',
    '.ny-greet{position:fixed;left:0;right:0;top:34%;z-index:9003;pointer-events:none;text-align:center;padding:0 16px;opacity:0;',
    ' font:500 clamp(30px,8vw,76px)/1.1 "Space Grotesk",system-ui,sans-serif;color:#fff;letter-spacing:-.02em;',
    ' text-shadow:0 0 24px rgba(255,200,90,.65),0 0 60px rgba(255,120,60,.4);transform:scale(.94);transition:opacity 1.6s,transform 1.6s}',
    '.ny-greet.on{opacity:1;transform:none}',
    '.ny-greet small{display:block;margin-top:10px;font:500 clamp(12px,2.6vw,16px)/1.4 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.2em;text-transform:uppercase;color:#ffd9a0;text-shadow:none}',
    '.ny-fwbtn{position:fixed;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(max(12px,env(safe-area-inset-bottom,0px)) + 62px);',
    ' z-index:9002;padding:8px 12px;cursor:pointer;background:rgba(8,14,22,.86);border:1px solid rgba(255,200,120,.35);color:#ffd9a0;',
    ' font:500 11px/1 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;min-height:34px}',
    '.ny-fwbtn:hover,.ny-fwbtn:focus-visible{border-color:#ffd9a0;outline:none}',
    '.ny-fwbtn[hidden]{display:none}',
    '@media (prefers-reduced-motion:reduce){.ny-bulb,.ny-candle::before{animation:none}.ny-egg,.ny-egg .ny-ln{transition:none}}'
  ].join('\n');
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var body = document.body;
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* ---------- мороз по краям ---------- */
  var frost = el('div', 'ny-frost');
  frost.setAttribute('aria-hidden', 'true');
  body.appendChild(frost);

  /* ---------- гирлянда ---------- */
  var colors = ['#ff5a4f', '#ffd24a', '#59d98e', '#5aa9ff', '#ff8ad8'];
  var garland = el('div', 'ny-garland');
  garland.setAttribute('aria-hidden', 'true');
  var segCount = Math.ceil(window.innerWidth / 84) + 1;
  for (var i = 0; i < segCount; i++) {
    var seg = el('div', 'ny-seg',
      '<svg viewBox="0 0 84 16" preserveAspectRatio="none"><path d="M0 1 Q42 20 84 1" fill="none" stroke="#2f3a44" stroke-width="1.6"/></svg>');
    var b = el('i', 'ny-bulb');
    b.style.setProperty('--c', colors[i % colors.length]);
    b.style.setProperty('--d', ((i * 0.37) % 2.4).toFixed(2) + 's');
    seg.appendChild(b);
    garland.appendChild(seg);
  }
  body.appendChild(garland);
  window.addEventListener('resize', function () {
    var need = Math.ceil(window.innerWidth / 84) + 1;
    while (garland.children.length < need) {
      var k = garland.children.length;
      var s2 = garland.children[k % segCount].cloneNode(true);
      s2.querySelector('.ny-bulb').style.setProperty('--c', colors[k % colors.length]);
      garland.appendChild(s2);
    }
  });

  /* ---------- снег (canvas) ---------- */
  var cv = el('canvas', 'ny-snow');
  cv.setAttribute('aria-hidden', 'true');
  body.appendChild(cv);
  var ctx = cv.getContext('2d');
  var W = 0, H = 0, dpr = 1, flakes = [], snowOn = store.get('ny-snow') !== '0', raf = 0, t0 = 0;

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.max(40, Math.min(160, Math.round(W * H / 11000)));
    while (flakes.length < want) flakes.push(mk(true));
    flakes.length = want;
  }
  function mk(anywhere) {
    var z = Math.random();                       // глубина: 0 — далеко, 1 — близко
    return {
      x: Math.random() * W, y: anywhere ? Math.random() * H : -10,
      r: 0.8 + z * 2.6, v: 18 + z * 55, a: 0.35 + z * 0.55,
      ph: Math.random() * 6.28, sw: 8 + Math.random() * 18, sp: 0.5 + Math.random() * 0.9
    };
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.05, (t - (t0 || t)) / 1000); t0 = t;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v * dt;
      f.ph += f.sp * dt;
      var x = f.x + Math.sin(f.ph) * f.sw;
      if (f.y > H + 10) { var n = mk(false); n.x = Math.random() * W; flakes[i] = n; continue; }
      ctx.globalAlpha = f.a;
      ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function startSnow() {
    if (reduce || raf || !snowOn) return;
    t0 = 0; raf = requestAnimationFrame(frame);
  }
  function stopSnow() { if (raf) cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); }
  size();
  window.addEventListener('resize', size);
  startSnow();

  /* ---------- салют ---------- */
  var fwCv = el('canvas', 'ny-fw');
  fwCv.setAttribute('aria-hidden', 'true');
  body.appendChild(fwCv);
  var fctx = fwCv.getContext('2d');
  var fW = 0, fH = 0, rockets = [], sparks = [], fwRaf = 0, fwT = 0;
  var fwMode = 'off', fwEnd = 0, fwNext = 0, fwPaused = false;
  var fwEnabled = store.get('ny-fw') !== '0';
  var isAfter = fwForce || new Date() >= NEW_YEAR;
  var palette = ['#ff5a4f', '#ffd24a', '#59d98e', '#5aa9ff', '#ff8ad8', '#ffffff', '#ffa24a', '#9a7bff'];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function fwSize() {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    fW = window.innerWidth; fH = window.innerHeight;
    fwCv.width = Math.round(fW * d); fwCv.height = Math.round(fH * d);
    fctx.setTransform(d, 0, 0, d, 0, 0);
  }
  fwSize();
  window.addEventListener('resize', fwSize);

  function launch() {
    rockets.push({ x: rnd(.12, .88) * fW, y: fH + 4, vx: rnd(-40, 40), vy: -fH * rnd(1.05, 1.35), c: palette[(Math.random() * palette.length) | 0] });
  }
  function burst(x, y, c) {
    var type = Math.random(), n, S = Math.min(fW, fH) * rnd(.5, .8), c2 = palette[(Math.random() * palette.length) | 0];
    var willow = type > .82, ring = type > .55 && !willow;
    n = willow ? 70 : ring ? 56 : (70 + Math.random() * 50) | 0;
    if (sparks.length > 1400) return;
    for (var i = 0; i < n; i++) {
      var a = ring ? (i / n) * 6.2832 : Math.random() * 6.2832;
      var sp = ring ? S * .75 : S * rnd(.15, 1) * (willow ? .6 : 1);
      sparks.push({
        x: x, y: y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 0, max: willow ? rnd(2.4, 3.2) : rnd(1.3, 2.1),
        c: willow ? '#ffcf70' : (Math.random() < .25 ? c2 : c), r: willow ? 1.6 : rnd(1.4, 2.4), g: willow ? .45 : .22, dr: willow ? 1.2 : 1.7
      });
    }
    // вспышка
    sparks.push({ x: x, y: y, px: x, py: y, vx: 0, vy: 0, life: 0, max: .25, c: '#fff', r: 9, g: 0, dr: 1 });
  }
  function fwFrame(t) {
    fwRaf = requestAnimationFrame(fwFrame);
    var dt = Math.min(0.05, (t - (fwT || t)) / 1000); fwT = t;
    var now = t / 1000;
    // расписание запусков
    if (!fwPaused && fwMode !== 'off' && now >= fwNext) {
      if (fwMode === 'big') {
        var k = Math.random() < .25 ? 3 : 1;
        for (var q = 0; q < k; q++) launch();
        fwNext = now + rnd(.15, .5);
        if (now > fwEnd) { fwMode = 'ambient'; fwNext = now + rnd(2, 4); }
      } else {
        launch(); fwNext = now + rnd(2.5, 6);
      }
    }
    fctx.clearRect(0, 0, fW, fH);
    fctx.globalCompositeOperation = 'lighter';
    fctx.lineCap = 'round';
    var g = fH * 1.2, i, r, s;
    for (i = rockets.length - 1; i >= 0; i--) {
      r = rockets[i];
      r.vy += g * dt; r.x += r.vx * dt; r.y += r.vy * dt;
      fctx.globalAlpha = .9; fctx.strokeStyle = '#ffe9b0'; fctx.lineWidth = 2;
      fctx.beginPath(); fctx.moveTo(r.x - r.vx * .03, r.y - r.vy * .03); fctx.lineTo(r.x, r.y); fctx.stroke();
      if (r.vy >= -fH * .09) { burst(r.x, r.y, r.c); rockets.splice(i, 1); }
    }
    for (i = sparks.length - 1; i >= 0; i--) {
      s = sparks[i];
      s.life += dt;
      if (s.life >= s.max) { sparks.splice(i, 1); continue; }
      var d = Math.exp(-s.dr * dt);
      s.px = s.x; s.py = s.y;
      s.vx *= d; s.vy = s.vy * d + fH * s.g * dt;
      s.x += s.vx * dt; s.y += s.vy * dt;
      var k2 = 1 - s.life / s.max;
      fctx.globalAlpha = k2 * k2;
      fctx.strokeStyle = s.c; fctx.lineWidth = s.r * (.5 + k2 * .5);
      fctx.beginPath(); fctx.moveTo(s.px, s.py); fctx.lineTo(s.x, s.y); fctx.stroke();
    }
    fctx.globalAlpha = 1; fctx.globalCompositeOperation = 'source-over';
    if (fwMode === 'off' && !rockets.length && !sparks.length) {
      cancelAnimationFrame(fwRaf); fwRaf = 0; fctx.clearRect(0, 0, fW, fH);
    }
  }
  function fwRun() { if (!fwRaf) { fwT = 0; fwRaf = requestAnimationFrame(fwFrame); } }

  var greet = null, greetTimer = 0;
  function showGreet() {
    if (!greet) {
      greet = el('div', 'ny-greet', 'С Новым 2027 годом!<small>счастья, здоровья, мира</small>');
      greet.setAttribute('aria-hidden', 'true');
      body.appendChild(greet);
    }
    greet.classList.add('on');
    clearTimeout(greetTimer);
    greetTimer = setTimeout(function () { greet.classList.remove('on'); }, 7000);
  }
  // большой салют на sec секунд, потом редкие залпы до конца украшений
  function bigShow(sec) {
    if (reduce || !fwEnabled || fwPaused) return;
    fwMode = 'big'; fwEnd = performance.now() / 1000 + sec; fwNext = 0;
    showGreet(); fwRun();
  }
  function ambient() {
    if (reduce || !fwEnabled || fwPaused || !isAfter) return;
    if (fwMode === 'off') { fwMode = 'ambient'; fwNext = 0; }
    fwRun();
  }
  function fwStop() { fwMode = 'off'; }

  var fwBtn = el('button', 'ny-fwbtn', '');
  fwBtn.type = 'button';
  function fwLabel() { fwBtn.textContent = fwEnabled ? 'Салют: вкл' : 'Салют: выкл'; fwBtn.hidden = !isAfter || reduce; }
  fwBtn.addEventListener('click', function () {
    fwEnabled = !fwEnabled; store.set('ny-fw', fwEnabled ? '1' : '0');
    fwLabel();
    if (fwEnabled) { bigShow(15); } else { fwStop(); }
  });
  body.appendChild(fwBtn);
  fwLabel();

  var wasAfter = isAfter;
  function checkMidnight() {
    if (!wasAfter && new Date() >= NEW_YEAR) {   // полночь наступила, пока страница открыта
      wasBefore = false; wasAfter = true; isAfter = true; fwLabel(); bigShow(60);
    }
  }
  var wasBefore = !isAfter;
  // зашли уже после боя курантов: один большой салют за сессию, дальше — редкие залпы
  if (isAfter && !reduce) {
    if (fwForce || store.sget('ny-fw-intro') !== '1') {
      store.sset('ny-fw-intro', '1');
      setTimeout(function () { bigShow(20); }, 1200);
    } else {
      setTimeout(ambient, 1200);
    }
  }

  /* ---------- плашка: ёлка + обратный отсчёт ---------- */
  var tree = '<svg viewBox="0 0 30 34" aria-hidden="true">' +
    '<path d="M15 3 L23 13 H19 L26 22 H20 L28 31 H2 L10 22 H4 L11 13 H7 Z" fill="#1f8a52"/>' +
    '<rect x="13" y="30" width="4" height="4" fill="#6b4a2b"/>' +
    '<circle cx="15" cy="3" r="2.2" fill="#ffd24a"/>' +
    '<circle cx="12" cy="14" r="1.5" fill="#ff5a4f"/><circle cx="18" cy="19" r="1.5" fill="#5aa9ff"/>' +
    '<circle cx="10" cy="24" r="1.5" fill="#ffd24a"/><circle cx="20" cy="27" r="1.5" fill="#ff8ad8"/></svg>';
  var chip = el('button', 'ny-chip', tree + '<div><b>С наступающим!</b><span>--</span><small></small></div>');
  chip.type = 'button';
  var chipNum = chip.querySelector('span'), chipSm = chip.querySelector('small'), chipB = chip.querySelector('b');
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function plural(n, a, b, c) { var m = n % 100, d = n % 10; return (m > 10 && m < 15) ? c : d === 1 ? a : (d > 1 && d < 5) ? b : c; }
  function tick() {
    var now = new Date(), ms = isAfter ? 0 : NEW_YEAR - now;
    if (ms > 0) {
      var s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
      chipB.textContent = 'До Нового года';
      chipNum.textContent = d + ' ' + plural(d, 'день', 'дня', 'дней') + ' ' + pad(h) + ':' + pad(m) + ':' + pad(sec);
    } else {
      chipB.textContent = 'С Новым годом!';
      chipNum.textContent = 'Счастья в 2027-м';
    }
    checkMidnight();
    chipSm.textContent = snowOn ? 'нажмите — выключить снег' : 'нажмите — включить снег';
  }
  tick(); setInterval(tick, 1000);
  chip.addEventListener('click', function () {
    snowOn = !snowOn; store.set('ny-snow', snowOn ? '1' : '0');
    cv.classList.toggle('off', !snowOn);
    if (snowOn) startSnow(); else setTimeout(function () { if (!snowOn) stopSnow(); }, 2600);
    tick();
  });
  body.appendChild(chip);
  cv.classList.toggle('off', !snowOn);

  /* ---------- пасхалка ---------- */
  var egg = null, eggShown = false, lastFocus = null;

  function buildEgg() {
    var heights = [46, 62, 54, 72, 58, 66, 48];
    var cs = '';
    for (var i = 0; i < heights.length; i++) {
      cs += '<i class="ny-candle" style="--h:' + heights[i] + 'px;--d:' + (i * 0.23).toFixed(2) + 's"></i>';
    }
    egg = el('div', 'ny-egg',
      '<div class="ny-egg-in" role="document">' +
      '<div class="ny-candles" aria-hidden="true">' + cs + '</div>' +
      '<h2 class="ny-ln" style="--i:0">Желтоқсан · 1986</h2>' +
      '<div class="ny-sub ny-ln" style="--i:1">минута тишины</div>' +
      '<p class="ny-ln" style="--i:2">Вы долистали до конца, ни разу не остановившись. Остановимся теперь — на минуту.</p>' +
      '<p class="ny-ln" style="--i:3">17–19 декабря 1986 года на площадь в Алма-Ате вышли молодые люди — студенты, рабочие, школьники. Их разгоняли, многих задержали, исключали из вузов и судили; были погибшие. Точные цифры до сих пор оспариваются, но за каждой из них — человек.</p>' +
      '<p class="ny-dedic ny-ln" style="--i:4">Памяти участников Желтоксана и всех, кто пострадал от советской власти: умерших в голод 1930-х, репрессированных и депортированных, людей, чьё здоровье отняли испытания на Семипалатинском полигоне.</p>' +
      '<p class="ny-rem ny-ln" style="--i:5">Ұмытпаймыз. Мы не забудем.</p>' +
      '<button type="button" class="ny-close ny-ln" style="--i:6">Вернуться на страницу</button>' +
      '</div>');
    egg.hidden = true;
    egg.setAttribute('role', 'dialog');
    egg.setAttribute('aria-modal', 'true');
    egg.setAttribute('aria-label', 'Памяти жертв Желтоксана 1986 года');
    egg.querySelector('.ny-close').addEventListener('click', closeEgg);
    body.appendChild(egg);
  }

  function openEgg() {
    if (eggShown) return;
    eggShown = true;
    if (!forceEgg) store.sset('ny-egg', '1');
    if (!egg) buildEgg();
    lastFocus = document.activeElement;
    // праздник затихает: гаснут гирлянда, мороз и снег
    garland.classList.add('off'); frost.classList.add('off'); cv.classList.add('off');
    setTimeout(stopSnow, 2600);
    chip.style.display = 'none'; fwBtn.hidden = true;
    fwPaused = true; fwStop(); rockets.length = 0; sparks.length = 0; if (greet) greet.classList.remove('on');
    egg.hidden = false;
    body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { requestAnimationFrame(function () { egg.classList.add('on'); }); });
    setTimeout(function () { var c = egg.querySelector('.ny-close'); if (c) c.focus({ preventScroll: true }); }, 400);
  }
  function closeEgg() {
    if (!egg || egg.hidden) return;
    egg.classList.remove('on');
    setTimeout(function () {
      egg.hidden = true;
      body.style.overflow = ''; document.documentElement.style.overflow = '';
      garland.classList.remove('off'); frost.classList.remove('off');
      chip.style.display = ''; fwPaused = false; fwLabel(); ambient();
      cv.classList.toggle('off', !snowOn);
      if (snowOn) startSnow();
      if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
      eggShown = false;                  // повторно в этой сессии не появится (см. ny-egg)
    }, 1000);
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeEgg(); });

  /* непрерывная прокрутка сверху донизу: пауза дольше PAUSE_MS сбрасывает «забег» */
  var PAUSE_MS = 650, MIN_MS = 900, MIN_EVENTS = 8;
  var run = null, lastT = 0, lastY = 0;
  function docH() { return Math.max(document.documentElement.scrollHeight, body.scrollHeight); }
  function onScroll() {
    if (eggShown) return;
    if (!forceEgg && store.sget('ny-egg') === '1') return;
    var now = performance.now();
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    var vh = window.innerHeight;
    if (run && (now - lastT > PAUSE_MS || y < lastY - 80)) run = null;   // остановился или вернулся вверх
    if (!run) {
      if (y <= vh * 0.3 && docH() - vh >= 600) run = { t: now, n: 0 };    // старт — только с первого экрана
    }
    if (run) {
      run.n++;
      if (y + vh >= docH() - 6 && now - run.t >= MIN_MS && run.n >= MIN_EVENTS) {
        run = null; openEgg();
      }
    }
    lastT = now; lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
})();
