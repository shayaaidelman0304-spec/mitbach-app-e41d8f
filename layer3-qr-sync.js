
window.getAppUrl = function() { return "https://vercel.app"; };
window.renderQr = function() {};
setInterval(function() {
  var inp = document.getElementById("qr-link-input");
  if (inp && inp.value !== "https://vercel.app") inp.value = "https://vercel.app";
  var modal = document.getElementById("qr-modal");
  if (modal && !document.getElementById("force-qr-img")) {
    var card = modal.querySelector(".bg-white") || modal.firstElementChild;
    if (card) {
      var img = document.createElement("img");
      img.id = "force-qr-img";
      img.src = "qr.png?v=" + Date.now();
      img.style.cssText = "width:210px;height:210px;margin:12px auto;display:block;border-radius:14px;border:1px solid #fde68a;";
      var p = card.querySelector("p");
      if (p && p.parentNode) p.parentNode.insertBefore(img, p.nextSibling);
      else card.insertBefore(img, card.children || null);
    }
  }
}, 300);
