(function() {
  function getUnifiedKitchenData() {
    var orders = [], stock = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i) || '';
        var raw = localStorage.getItem(k);
        if (!raw || raw.charAt(0) !== '[') continue;
        var arr = JSON.parse(raw);
        for (var j = 0; j < arr.length; j++) {
          var item = arr[j];
          if (!item || typeof item !== 'object') continue;
          if (item.items && Array.isArray(item.items)) {
            for (var m = 0; m < item.items.length; m++) {
              var sub = item.items[m];
              orders.push({ name: sub.name || '', qty: sub.qty || sub.neededQty || '', info: (item.teacher || '') + ' ' + (item.date || '') });
            }
          } else if (k.toLowerCase().indexOf('order') !== -1 || item.neededQty !== undefined) {
            orders.push({ name: item.name || item.title || '', qty: item.qty || item.neededQty || '1', info: item.notes || item.date || '' });
          } else if (item.name && (item.qty !== undefined || item.amount !== undefined || item.unit !== undefined)) {
            stock.push({ name: item.name, qty: item.qty !== undefined ? item.qty : (item.amount || ''), unit: item.unit || item.notes || '' });
          }
        }
      }
    } catch (e) {}
    return { orders: orders, stock: stock };
  }

  window.showInstantExcelSheet = function() {
    var old = document.getElementById('instant-excel-modal');
    if (old) old.remove();
    var data = getUnifiedKitchenData();

    var ordRows = data.orders.length ? data.orders.map(function(r) {
      return '<tr style="border-bottom:1px solid #f3f4f6;"><td style="padding:10px;">' + r.name + '</td><td style="padding:10px;font-weight:700;">' + r.qty + '</td><td style="padding:10px;color:#6b7280;">' + r.info + '</td></tr>';
    }).join('') : '<tr><td colspan="3" style="padding:16px;text-align:center;color:#9ca3af;">אין פריטים ברשימת ההזמנות כרגע</td></tr>';

    var stkRows = data.stock.length ? data.stock.map(function(r) {
      return '<tr style="border-bottom:1px solid #f3f4f6;"><td style="padding:10px;">' + r.name + '</td><td style="padding:10px;font-weight:700;">' + r.qty + '</td><td style="padding:10px;color:#6b7280;">' + r.unit + '</td></tr>';
    }).join('') : '<tr><td colspan="3" style="padding:16px;text-align:center;color:#9ca3af;">אין מצרכים רשומים במזווה כרגע</td></tr>';

    var modal = document.createElement('div');
    modal.id = 'instant-excel-modal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.45);backdrop-filter:blur(4px);z-index:999999;display:flex;align-items:center;justify-content:center;direction:rtl;font-family:system-ui;padding:16px;';
    modal.innerHTML =
      '<div style="background:#fff;border-radius:22px;width:100%;max-width:680px;max-height:85vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 25px 50px rgba(0,0,0,0.25);border:2px solid #fde047;">' +
        '<div style="padding:16px 20px;background:#fffbeb;border-bottom:1px solid #fde68a;display:flex;justify-content:space-between;align-items:center;">' +
          '<div style="font-weight:800;font-size:18px;color:#92400e;">גיליון אקסל — מטבח משלב</div>' +
          '<button id="ixl-close" type="button" style="background:#fef3c7;border:none;border-radius:10px;padding:6px 14px;font-weight:700;cursor:pointer;color:#92400e;">סגור</button>' +
        '</div>' +
        '<div style="display:flex;gap:8px;padding:12px 20px;background:#fafafa;border-bottom:1px solid #eee;">' +
          '<button id="ixl-t1" type="button" style="padding:8px 16px;border-radius:10px;border:none;font-weight:700;cursor:pointer;background:#f59e0b;color:#fff;">הזמנות ורכש (' + data.orders.length + ')</button>' +
          '<button id="ixl-t2" type="button" style="padding:8px 16px;border-radius:10px;border:none;font-weight:700;cursor:pointer;background:#e5e7eb;color:#374151;">מצרכים קיימים במזווה (' + data.stock.length + ')</button>' +
        '</div>' +
        '<div style="padding:16px 20px;overflow-y:auto;flex:1;">' +
          '<table id="ixl-tbl1" style="width:100%;border-collapse:collapse;text-align:right;font-size:14px;">' +
            '<thead><tr style="background:#fef3c7;color:#92400e;"><th style="padding:10px;">שם המוצר להזמנה</th><th style="padding:10px;">כמות</th><th style="padding:10px;">פרטים</th></tr></thead>' +
            '<tbody>' + ordRows + '</tbody>' +
          '</table>' +
          '<table id="ixl-tbl2" style="display:none;width:100%;border-collapse:collapse;text-align:right;font-size:14px;">' +
            '<thead><tr style="background:#dcfce7;color:#166534;"><th style="padding:10px;">שם המצרך במזווה</th><th style="padding:10px;">כמות קיימת</th><th style="padding:10px;">יחידה / הערות</th></tr></thead>' +
            '<tbody>' + stkRows + '</tbody>' +
          '</table>' +
        '</div>' +
        '<div style="padding:12px 20px;background:#f9fafb;border-top:1px solid #eee;display:flex;gap:10px;justify-content:flex-end;">' +
          '<button id="ixl-copy" type="button" style="padding:8px 16px;border-radius:10px;background:#f59e0b;color:#fff;font-weight:700;border:none;cursor:pointer;">העתק טבלה</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(modal);
    document.getElementById('ixl-close').onclick = function() { modal.remove(); };
    document.getElementById('ixl-t1').onclick = function() {
      document.getElementById('ixl-tbl1').style.display = 'table';
      document.getElementById('ixl-tbl2').style.display = 'none';
      this.style.background = '#f59e0b'; this.style.color = '#fff';
      document.getElementById('ixl-t2').style.background = '#e5e7eb'; document.getElementById('ixl-t2').style.color = '#374151';
    };
    document.getElementById('ixl-t2').onclick = function() {
      document.getElementById('ixl-tbl1').style.display = 'none';
      document.getElementById('ixl-tbl2').style.display = 'table';
      this.style.background = '#16a34a'; this.style.color = '#fff';
      document.getElementById('ixl-t1').style.background = '#e5e7eb'; document.getElementById('ixl-t1').style.color = '#374151';
    };
    document.getElementById('ixl-copy').onclick = function() {
      var lines = ['הזמנות ורכש', 'מוצר\tכמות\tפרטים'];
      data.orders.forEach(function(r) { lines.push(r.name + '\t' + r.qty + '\t' + r.info); });
      lines.push('', 'מצרכים קיימים במזווה', 'מצרך\tכמות\tיחידה');
      data.stock.forEach(function(r) { lines.push(r.name + '\t' + r.qty + '\t' + r.unit); });
      navigator.clipboard.writeText(lines.join('\n'));
      this.textContent = 'הועתק בהצלחה';
    };
  }

  // יירוט גלובלי של כל לחיצה על "גיליון אקסל" (בין אם זה קישור <a> או כפתור <button>)
  document.addEventListener('click', function(e) {
    var target = e.target.closest('button, a, [onclick]');
    if (!target) return;
    if ((target.innerText || '').indexOf('גיליון אקסל') !== -1) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      showInstantExcelSheet();
      return false;
    }
  }, true);

  setInterval(function() {
    var els = document.querySelectorAll('button, a');
    for (var i = 0; i < els.length; i++) {
      if ((els[i].innerText || '').indexOf('גיליון אקסל') !== -1) {
        if (els[i].tagName === 'A') els[i].setAttribute('href', 'javascript:void(0)');
        els[i].removeAttribute('target');
        els[i].removeAttribute('onclick');
      }
    }
  }, 400);
})();
