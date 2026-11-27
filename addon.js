
(function() {
  const STAFF = ['יעלי (מנהלת המטבח)', 'תמי', 'שולי', 'טליה', 'עדי', 'מיכל', 'מיה', 'חן'];

  // 1. כתובת אפליקציה וברקוד QR אמיתי (ללא קלוד וללא חיפוש גוגל)
  window.getAppUrl = function() {
    const saved = localStorage.getItem('kitchen_app_url');
    if (saved && saved.startsWith('http')) return saved;
    if (location.protocol.startsWith('http')) return location.origin + location.pathname;
    return 'https://netlify.app';
  };

  // 2. איחוד גיליונות האקסל לקובץ אחד מקצועי עם 2 לשוניות: הזמנות + מצרכים קיימים
  window.exportUnifiedExcel = function() {
    const ordersRows = [['שם המוצר להזמנה', 'כמות נדרשת', 'תאריך / מורה / הערות']];
    const stockRows = [['שם המצרך במזווה', 'כמות קיימת', 'יחידת מידה / הערות']];

    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || '';
        const raw = localStorage.getItem(k);
        if (!raw || (!raw.startsWith('[') && !raw.startsWith('{'))) continue;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          parsed.forEach(item => {
            if (!item || typeof item !== 'object') return;
            if (item.items && Array.isArray(item.items)) {
              item.items.forEach(sub => ordersRows.push([sub.name || '', sub.qty || sub.neededQty || '', (item.teacher || '') + ' ' + (item.date || '')]));
            } else if (k.toLowerCase().includes('order') || k.toLowerCase().includes('shopping') || item.neededQty !== undefined) {
              ordersRows.push([item.name || item.title || '', item.qty || item.neededQty || '1', item.notes || item.date || '']);
            } else if (item.name && (item.qty !== undefined || item.amount !== undefined || item.unit !== undefined || k.toLowerCase().includes('inv') || k.toLowerCase().includes('stock'))) {
              stockRows.push([item.name, item.qty !== undefined ? item.qty : (item.amount || ''), item.unit || item.notes || '']);
            }
          });
        }
      }
    } catch (e) {}

    if (stockRows.length <= 1) {
      document.querySelectorAll('#inventory-list tr, #stock-list tr, table tbody tr').forEach(tr => {
        const tds = Array.from(tr.querySelectorAll('td')).map(td => td.innerText.trim());
        if (tds.length >= 2 && tds[0]) stockRows.push([tds[0], tds[1], tds[2] || '']);
      });
    }

    if (ordersRows.length <= 1) ordersRows.push(['אין פריטים ברשימת ההזמנות כרגע', '-', '-']);
    if (stockRows.length <= 1) stockRows.push(['אין מצרכים רשומים במזווה כרגע', '-', '-']);

    if (window.XLSX) {
      const wb = XLSX.utils.book_new();
      const wsOrders = XLSX.utils.aoa_to_sheet(ordersRows);
      const wsStock = XLSX.utils.aoa_to_sheet(stockRows);
      wsOrders['!views'] = [{ rightToLeft: true }];
      wsStock['!views'] = [{ rightToLeft: true }];
      XLSX.utils.book_append_sheet(wb, wsOrders, 'הזמנות ורכש');
      XLSX.utils.book_append_sheet(wb, wsStock, 'מצרכים קיימים במזווה');
      XLSX.writeFile(wb, 'מטבח_משלב_מלאי_והזמנות.xlsx');
    } else {
      alert('רכיב האקסל בטעינה, לחצי שוב בעוד שנייה');
    }
  };

  // 3. סנכרון חי בין מכשירים
  try {
    const gun = Gun(['https://herokuapp.com', 'https://peer.ooo']);
    const room = gun.get('mitbach-meshalev-live-sync-v1');
    let remote = false;
    room.map().on((val, key) => {
      if (!val || typeof val !== 'string') return;
      if (localStorage.getItem(key) !== val) {
        remote = true;
        localStorage.setItem(key, val);
        window.dispatchEvent(new Event('storage'));
        setTimeout(() => { remote = false; }, 100);
      }
    });
    const orig = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function(k, v) {
      orig(k, v);
      if (!remote && typeof v === 'string') room.get(k).put(v);
    };
  } catch (e) {}

  setInterval(() => {
    // א. כפתורי שמות מעוצבים במסך ההתחברות (כולל חן)
    const sel = document.getElementById('login-name');
    if (sel) {
      STAFF.forEach(name => {
        if (!Array.from(sel.options).some(o => o.value === name || o.text === name)) {
          const opt = document.createElement('option');
          opt.value = name; opt.text = name;
          sel.appendChild(opt);
        }
      });
      sel.style.display = 'none';
      let box = document.getElementById('clean-login-pills');
      if (!box) {
        box = document.createElement('div');
        box.id = 'clean-login-pills';
        box.style.cssText = 'display:flex;flex-wrap:wrap;gap:7px;margin-top:6px;padding:10px;background:#fffbeb;border:1.5px solid #fde68a;border-radius:16px;justify-content:center;direction:rtl;';
        sel.parentNode.insertBefore(box, sel.nextSibling);
      }
      const sig = Array.from(sel.options).map(o => o.value).join('|') + '::' + sel.value;
      if (box.dataset.sig !== sig) {
        box.dataset.sig = sig;
        box.innerHTML = '';
        Array.from(sel.options).forEach(o => {
          if (!o.value) return;
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = (o.text || o.value).trim();
          const act = sel.value === o.value;
          b.style.cssText = 'padding:6px 14px;border-radius:99px;font-size:13px;font-weight:700;cursor:pointer;border:1.5px solid #f59e0b;transition:0.15s;' +
            (act ? 'background:#f59e0b;color:#fff;box-shadow:0 2px 6px rgba(245,158,11,0.35);' : 'background:#fff;color:#92400e;');
          b.onclick = (e) => {
            e.preventDefault();
            sel.value = o.value;
            if (window.updateLoginMode) updateLoginMode();
            sel.dispatchEvent(new Event('change', { bubbles: true }));
          };
          box.appendChild(b);
        });
      }
    }

    // ב. חיבור כפתור גיליון אקסל המאוחד (ללא אימוג'י, שומר על האייקון המקורי הנקי)
    document.querySelectorAll('button').forEach(btn => {
      if ((btn.innerText || '').includes('גיליון אקסל') && !btn.dataset.unifiedExcel) {
        btn.dataset.unifiedExcel = '1';
        btn.removeAttribute('onclick');
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          window.exportUnifiedExcel();
        });
      }
    });

    // ג. שחרור כל הכפתורים והשדות באזור אישי ותכנון
    const teacherSec = document.getElementById('section-teacher-space');
    if (teacherSec) {
      teacherSec.querySelectorAll('button, input, select').forEach(el => {
        el.disabled = false;
        el.removeAttribute('disabled');
        el.style.pointerEvents = 'auto';
      });
    }

    // ד. תיקון ברקוד QR אמיתי
    const appUrl = window.getAppUrl();
    const qrImg = 'https://qrserver.com' + encodeURIComponent(appUrl);
    document.querySelectorAll('#qr-modal img, #qr-code-container img').forEach(img => {
      if (img.src !== qrImg) img.src = qrImg;
    });
  }, 300);
})();
