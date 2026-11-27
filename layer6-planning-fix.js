
(function() {
  setInterval(function() {
    var tabBtn = document.getElementById('tab-teacher-space');
    if (tabBtn && !tabBtn.dataset.l6tab) {
      tabBtn.dataset.l6tab = '1';
      tabBtn.addEventListener('click', function() {
        if (typeof window.switchTab === 'function') window.switchTab('teacher-space');
      });
    }

    var sec = document.getElementById('section-teacher-space');
    if (!sec) return;
    var els = sec.querySelectorAll('button, input, select, a');
    for (var i = 0; i < els.length; i++) {
      els[i].disabled = false;
      els[i].removeAttribute('disabled');
      els[i].style.pointerEvents = 'auto';
      els[i].style.cursor = 'pointer';
    }
  }, 350);
})();
