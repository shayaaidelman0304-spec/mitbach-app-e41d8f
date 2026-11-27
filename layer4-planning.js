
setInterval(function() {
  var sec = document.getElementById('section-teacher-space');
  if (!sec) return;
  var els = sec.querySelectorAll('button, input, select');
  for (var i = 0; i < els.length; i++) {
    els[i].disabled = false;
    els[i].removeAttribute('disabled');
    els[i].style.pointerEvents = 'auto';
  }
}, 400);
