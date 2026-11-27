
setInterval(function() {
  var staff = ['יעלי (מנהלת המטבח)', 'תמי', 'שולי', 'טליה', 'עדי', 'מיכל', 'מיה', 'חן'];
  var sel = document.getElementById('login-name');
  if (!sel) return;
  for (var i = 0; i < staff.length; i++) {
    var exists = false;
    for (var j = 0; j < sel.options.length; j++) {
      if (sel.options[j].value === staff[i] || sel.options[j].text === staff[i]) exists = true;
    }
    if (!exists) {
      var opt = document.createElement('option');
      opt.value = staff[i]; opt.text = staff[i];
      sel.appendChild(opt);
    }
  }
  sel.style.display = 'none';
  var box = document.getElementById('clean-login-pills');
  if (!box) {
    box = document.createElement('div');
    box.id = 'clean-login-pills';
    box.style.cssText = 'display:flex;flex-wrap:wrap;gap:7px;margin-top:6px;padding:10px;background:#fffbeb;border:1.5px solid #fde68a;border-radius:16px;justify-content:center;direction:rtl;';
    sel.parentNode.insertBefore(box, sel.nextSibling);
  }
  var sig = sel.options.length + ':' + sel.value;
  if (box.dataset.sig !== sig) {
    box.dataset.sig = sig;
    box.innerHTML = '';
    for (var k = 0; k < sel.options.length; k++) {
      var o = sel.options[k];
      if (!o.value) continue;
      (function(optVal, optText) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = optText.trim();
        var act = (sel.value === optVal);
        b.style.cssText = 'padding:6px 14px;border-radius:99px;font-size:13px;font-weight:700;cursor:pointer;border:1.5px solid #f59e0b;transition:0.15s;' +
          (act ? 'background:#f59e0b;color:#fff;box-shadow:0 2px 6px rgba(245,158,11,0.35);' : 'background:#fff;color:#92400e;');
        b.onclick = function(e) {
          e.preventDefault();
          sel.value = optVal;
          if (window.updateLoginMode) window.updateLoginMode();
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        };
        box.appendChild(b);
      })(o.value, o.text || o.value);
    }
  }
}, 300);
