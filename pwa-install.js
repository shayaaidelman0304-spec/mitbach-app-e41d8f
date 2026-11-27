
(function() {
  if (!location.protocol.startsWith('http')) return;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(function(){});

  var isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) && !window.MSStream;
  var isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (isStandalone) return;

  var deferredPrompt = null;

  window.addEventListener('beforeinstallprompt', function(e) {
    e.preventDefault();
    deferredPrompt = e;
    var bar = document.getElementById('real-install-bar');
    if (bar) bar.style.display = 'flex';
  });

  function showCleanAppleGuide() {
    var old = document.getElementById('ios-clean-guide');
    if (old) old.remove();
    var card = document.createElement('div');
    card.id = 'ios-clean-guide';
    card.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);backdrop-filter:blur(4px);z-index:9999999;display:flex;align-items:flex-end;justify-content:center;padding:16px;direction:rtl;font-family:system-ui;';
    card.innerHTML =
      '<div style="background:#fff;border-radius:24px;padding:22px;max-width:380px;width:100%;text-align:center;box-shadow:0 20px 40px rgba(0,0,0,0.3);border:2px solid #f59e0b;margin-bottom:10px;">' +
        '<div style="font-weight:800;font-size:18px;color:#111827;margin-bottom:8px;">התקנת מטבח משלב באייפון</div>' +
        '<div style="font-size:14.5px;color:#374151;line-height:1.6;margin-bottom:16px;">' +
          '1. פתחי את הקישור בדפדפן <b>Safari</b>.<br>' +
          '2. לחצי למטה על כפתור השיתוף <b>(ריבוע עם חץ למעלה)</b>.<br>' +
          '3. בחרי <b>"הוסף למסך הבית"</b> (Add to Home Screen).' +
        '</div>' +
        '<button type="button" onclick="this.closest(\'#ios-clean-guide\').remove()" style="width:100%;padding:11px;border-radius:12px;background:#f59e0b;color:#fff;font-weight:700;border:none;font-size:15px;cursor:pointer;">סגור</button>' +
      '</div>';
    document.body.appendChild(card);
  }

  function installForDevice(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function() {
        deferredPrompt = null;
        var bar = document.getElementById('real-install-bar');
        if (bar) bar.remove();
      });
      return;
    }
    if (isIOS) {
      showCleanAppleGuide();
    }
  }

  document.addEventListener('click', function(e) {
    var btn = e.target.closest('button, a');
    if (!btn) return;
    var txt = (btn.innerText || '').trim();
    if (txt.indexOf('התקן') !== -1 || txt.indexOf('התקנה') !== -1) {
      installForDevice(e);
    }
  }, true);

  window.addEventListener('load', function() {
    var bar = document.createElement('div');
    bar.id = 'real-install-bar';
    bar.style.cssText = 'position:fixed;bottom:16px;left:50%;transform:translateX(-50%);background:#111827;color:#fff;padding:12px 18px;border-radius:16px;box-shadow:0 12px 30px rgba(0,0,0,0.35);z-index:999999;display:' + (isIOS ? 'flex' : 'none') + ';align-items:center;gap:12px;direction:rtl;font-family:system-ui;white-space:nowrap;';
    bar.innerHTML = '<span><b>מטבח משלב</b></span><button id="ibtn" type="button" style="background:#f59e0b;color:#fff;border:none;padding:8px 18px;border-radius:10px;font-weight:700;cursor:pointer;">התקן למכשיר</button><span onclick="this.parentElement.remove()" style="cursor:pointer;opacity:0.7;padding-right:4px;">✕</span>';
    document.body.appendChild(bar);
    document.getElementById('ibtn').onclick = installForDevice;
  });
})();
