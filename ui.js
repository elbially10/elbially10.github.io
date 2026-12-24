/* Shared lightweight UI polish: page fade transition + success pulse. ES5, old-WebKit safe. */
(function () {
  try { document.documentElement.className += ' pg-fade'; } catch (e) {}

  /* fade-out before leaving the page via a normal link */
  function onDomReady(fn) {
    if (document.readyState === 'complete' || document.readyState === 'interactive') { setTimeout(fn, 0); }
    else { document.addEventListener('DOMContentLoaded', fn, false); }
  }

  onDomReady(function () {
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

    /* success-pulse: watch the status message box for a completion marker */
    var watchIds = ['msgs'];
    var seen = {};
    var marks = ['\u2714', 'Loaded', 'Successfully', 'Installed'];
    setInterval(function () {
      for (var i = 0; i < watchIds.length; i++) {
        var el = document.getElementById(watchIds[i]);
        if (!el) continue;
        var txt = el.innerHTML || '';
        var hit = false;
        for (var j = 0; j < marks.length; j++) { if (txt.indexOf(marks[j]) !== -1) { hit = true; break; } }
        if (hit && !seen[watchIds[i]]) {
          seen[watchIds[i]] = true;
          el.className = (el.className ? el.className + ' ' : '') + 'ok-pulse';
        } else if (!hit) {
          seen[watchIds[i]] = false;
        }
      }
    }, 450);
  });
})();
