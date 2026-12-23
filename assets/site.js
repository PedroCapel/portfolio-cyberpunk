/* Pedro Capel // Data Systems — scripts compartilhados (PT / EN / ES) */
(function () {
  'use strict';

  // localStorage pode falhar (modo privado, file:// em alguns navegadores): nunca quebrar a página.
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  var root = document.documentElement;
  var systemReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function motionOff() { return systemReduce.matches || root.classList.contains('reduce-motion'); }

  // ---- Botão "pausar animações" (WCAG 2.2.2) ----
  var toggle = document.getElementById('motion-toggle');
  function applyMotion(off) {
    root.classList.toggle('reduce-motion', off);
    if (toggle) toggle.setAttribute('aria-pressed', String(off));
  }
  applyMotion(store.get('pedro-motion') === 'off');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var off = !root.classList.contains('reduce-motion');
      applyMotion(off);
      store.set('pedro-motion', off ? 'off' : 'on');
      restartType();
    });
  }

  // ---- Chuva digital ----
  var rain = document.getElementById('rain');
  if (rain) {
    var chars = '01アイウエオカキクケコサシスセソABCDEFGHIJKLMNOPQRSTUVWXYZ';
    var count = window.innerWidth < 700 ? 22 : 46;
    for (var i = 0; i < count; i++) {
      var col = document.createElement('i');
      var len = 16 + Math.floor(Math.random() * 23), s = '';
      for (var j = 0; j < len; j++) s += chars[Math.random() * chars.length | 0];
      col.textContent = s;
      col.style.left = (Math.random() * 100) + '%';
      col.style.animationDuration = (8 + Math.random() * 13) + 's';
      col.style.animationDelay = (-Math.random() * 20) + 's';
      rain.appendChild(col);
    }
  }

  // ---- Texto digitando ----
  var typeEl = document.getElementById('type');
  var lines = [];
  try { lines = JSON.parse(typeEl ? typeEl.getAttribute('data-lines') : '[]') || []; } catch (e) {}
  var timer = null, n = 0, c = 0;
  function tick() {
    var s = lines[n];
    typeEl.textContent = s.slice(0, c++);
    if (c <= s.length) { timer = setTimeout(tick, 42); }
    else { timer = setTimeout(function () { c = 0; n = (n + 1) % lines.length; typeEl.textContent = ''; tick(); }, 2200); }
  }
  function restartType() {
    if (!typeEl || !lines.length) return;
    clearTimeout(timer); n = 0; c = 0;
    if (motionOff()) { typeEl.textContent = lines[0]; } else { tick(); }
  }
  restartType();
  if (systemReduce.addEventListener) systemReduce.addEventListener('change', restartType);

  // ---- Banner de cookies (nenhum rastreamento ativo por padrão) ----
  var banner = document.getElementById('cookie-banner');
  if (banner) {
    var KEY = 'pedro-cookie-consent';
    var setConsent = function (value) {
      store.set(KEY, value);
      banner.hidden = true;
      if (value === 'accepted') {
        /* Carregue aqui SOMENTE a ferramenta de métricas aprovada e descrita na Política de Privacidade. */
      }
    };
    banner.hidden = !!store.get(KEY);
    document.getElementById('accept-cookies').addEventListener('click', function () { setConsent('accepted'); });
    document.getElementById('reject-cookies').addEventListener('click', function () { setConsent('rejected'); });
    var settings = document.getElementById('cookie-settings');
    if (settings) settings.addEventListener('click', function () {
      store.del(KEY);
      banner.hidden = false;
      document.getElementById('reject-cookies').focus();
    });
  }
})();
