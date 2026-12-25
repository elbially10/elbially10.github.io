/* Shared lightweight UI polish: page fade, success pulse, day theme, terminal log, spinner, achievement toast. ES5. */
(function () {
  try { document.documentElement.className += ' pg-fade'; } catch (e) {}

  /* persisted color skin (blue/red/green) */
  try {
    var sk = localStorage.getItem('ps4_skin');
    if (sk) document.documentElement.setAttribute('data-skin', sk);
  } catch (eSkin0) {}

  /* day/night theme (local device clock) */
  try {
    var hr = new Date().getHours();
    if (hr >= 6 && hr < 18) document.documentElement.className += ' theme-day';
  } catch (e2) {}

  function onDomReady(fn) {
    if (document.readyState === 'complete' || document.readyState === 'interactive') { setTimeout(fn, 0); }
    else { document.addEventListener('DOMContentLoaded', fn, false); }
  }

  onDomReady(function () {
    /* fade-out before leaving the page via a normal link */
    var links = document.getElementsByTagName('a');
    for (var i = 0; i < links.length; i++) {
      (function (a) {
        a.addEventListener('click', function (e) {
          if (e.defaultPrevented) return;
          if (a.target === '_blank' || a.hasAttribute('download')) return;
          var href = a.getAttribute('href') || '';
          if (href === '' || href.charAt(0) === '#' || href.indexOf('javascript:') === 0) return;
          e.preventDefault();
          try { document.body.className += ' pg-leaving'; } catch (err) {}
          var dest = a.href;
          setTimeout(function () { window.location.href = dest; }, 220);
        }, false);
      })(links[i]);
    }

    var msgsEl = document.getElementById('msgs');
    var isCachePage = /cache/i.test(window.location.pathname) || /cache/i.test(document.title);

    /* decorative loading ring on cache/installing pages only */
    if (msgsEl && isCachePage) {
      try {
        var ring = document.createElement('div');
        ring.className = 'load-ring';
        ring.id = 'autoLoadRing';
        msgsEl.parentNode.insertBefore(ring, msgsEl.nextSibling);
      } catch (e3) {}
    }

    /* terminal-style live log + success pulse + achievement toast, watching #msgs text changes */
    if (msgsEl) {
      var marks = ['\u2714', 'Loaded', 'Successfully', 'Installed'];
      var lastTxt = null, pulsed = false, toastShown = false;
      var term = null;

      function ensureTerm() {
        if (term) return term;
        term = document.createElement('div');
        term.className = 'term-log';
        term.id = 'autoTermLog';
        msgsEl.parentNode.insertBefore(term, (document.getElementById('autoLoadRing') || msgsEl).nextSibling);
        return term;
      }

      function addLine(txt) {
        if (!isCachePage) return; // keep the terminal log only on the loading/cache screens
        var box = ensureTerm();
        var clean = txt.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
        if (!clean) return;
        var line = document.createElement('div');
        line.className = 'tl-line';
        line.textContent = clean;
        box.appendChild(line);
        while (box.childNodes.length > 6) box.removeChild(box.firstChild);
        box.scrollTop = box.scrollHeight;
      }

      function showAchievement() {
        if (toastShown) return;
        toastShown = true;
        var t = document.createElement('div');
        t.className = 'ach-toast';
        t.textContent = '\uD83C\uDF89 \u062a\u0645\u0627\u0645! \u062c\u0647\u0627\u0632\u0643 \u0628\u0642\u0627 \u062c\u0627\u0647\u0632.';
        document.body.appendChild(t);
        setTimeout(function () { t.className += ' show'; }, 30);
        setTimeout(function () {
          t.className = t.className.replace(' show', '');
          setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 500);
        }, 3600);
      }

      setInterval(function () {
        var txt = msgsEl.innerHTML || '';
        if (txt !== lastTxt) {
          lastTxt = txt;
          addLine(txt);
          var hit = false;
          for (var j = 0; j < marks.length; j++) { if (txt.indexOf(marks[j]) !== -1) { hit = true; break; } }
          if (hit) {
            if (!pulsed) { pulsed = true; msgsEl.className = (msgsEl.className ? msgsEl.className + ' ' : '') + 'ok-pulse'; showAchievement(); }
            var r = document.getElementById('autoLoadRing');
            if (r && r.parentNode) r.parentNode.removeChild(r);
          } else {
            pulsed = false;
          }
        }
      }, 400);
    }
  });
})();
