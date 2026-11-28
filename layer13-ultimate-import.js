(function(){
function cl(s){var d=document.createElement("div");d.innerHTML=String(s||"");return(d.textContent||"").replace(/\s+/g," ").trim()}
function parse(raw){
 var title="",min="30",ing=[],stp=[],doc=new DOMParser().parseFromString(raw,"text/html");
 doc.querySelectorAll('script[type="application/ld+json"]').forEach(function(sc){
  try{var q=[JSON.parse(sc.textContent)];while(q.length){var n=q.shift();if(!n||typeof n!=="object")continue;if(Array.isArray(n)){q=q.concat(n);continue}if(n["@graph"])q=q.concat(n["@graph"]);var tp=n["@type"];if(tp==="Recipe"||(Array.isArray(tp)&&tp.indexOf("Recipe")!==-1)){if(n.name)title=cl(n.name);if(Array.isArray(n.recipeIngredient))ing=n.recipeIngredient.map(cl);if(Array.isArray(n.recipeInstructions))n.recipeInstructions.forEach(function(x){if(typeof x==="string")stp.push(cl(x));else if(x&&x.text)stp.push(cl(x.text))});else if(typeof n.recipeInstructions==="string")stp=n.recipeInstructions.split(/\n+/).map(cl)}}}catch(e){}
 });
 if((!ing.length||!stp.length)&&raw.indexOf("Markdown Content:")!==-1){
  var lns=raw.split("\n"),sec="";
  for(var i=0;i<lns.length;i++){var ln=lns[i].trim();if(!ln)continue;if(!title&&ln.indexOf("Title:")===0){title=ln.replace("Title:","").split("|").trim();continue}if(/מצרכים|רכיבים|חומרים/.test(ln)&&ln.length<40){sec="ing";continue}if(/אופן ההכנה|הוראות הכנה|שלבי הכנה|הכנה/.test(ln)&&ln.length<40){sec="stp";continue}if(sec==="ing"){var ci=ln.replace(/^[*\-•\d.)]+\s*/,"").trim();if(ci.length>1&&ci.length<200&&ci.indexOf("![")!==0)ing.push(ci)}else if(sec==="stp"){var cs=ln.replace(/^[*\-•\d.)]+\s*/,"").trim();if(cs.length>4&&cs.indexOf("![")!==0&&cs.indexOf("[")!==0)stp.push(cs)}}
 }
 if(!title){var h1=doc.querySelector("h1");title=h1?cl(h1.innerText):cl(doc.title).split("|").trim()}
 if(!ing.length)doc.querySelectorAll("[itemprop=recipeIngredient],[class*=ingredient] li,[class*=ingredients] li").forEach(function(el){var t=cl(el.innerText);if(t.length>=2&&t.length<=200)ing.push(t)});
 if(!stp.length)doc.querySelectorAll("[itemprop=recipeInstructions] li,[itemprop=recipeInstructions] p,[class*=instruction] li,[class*=preparation] li,[class*=steps] li").forEach(function(el){var t=cl(el.innerText);if(t.length>=5)stp.push(t)});
 var tm=raw.match(/(\d+)\s*דקות/);if(tm)min=tm;
 return{title:title||"מתכון מהרשת",min:min,ing:ing.filter(Boolean).join("\n"),stp:stp.filter(Boolean).join("\n")}
}
function fill(rec){
 var btn=document.getElementById("l13-btn"),box=btn?btn.closest(".bg-white"):document.querySelector(".bg-white");if(!box)return;
 var sel=box.querySelector("select");if(sel){for(var i=0;i<sel.options.length;i++){if(sel.options[i].text.indexOf("קישור")===-1){sel.selectedIndex=i;sel.dispatchEvent(new Event("change",{bubbles:true}));break}}}
 setTimeout(function(){
  var inps=box.querySelectorAll("input,textarea");
  inps.forEach(function(el){
   var ph=(el.placeholder||"")+(el.id||"")+(el.previousElementSibling?el.previousElementSibling.innerText:"");
   if(el.tagName==="INPUT"&&el.type!=="number"&&ph.indexOf("http")===-1&&!el.value)el.value=rec.title;
   else if(el.type==="number"&&ph.indexOf("זמן")!==-1)el.value=rec.min;
   else if(el.tagName==="TEXTAREA"&&(ph.indexOf("מצרכים")!==-1||ph.indexOf("רכיבים")!==-1||!el.dataset.filled)){el.value=rec.ing;el.dataset.filled="1"}
   else if(el.tagName==="TEXTAREA"){el.value=rec.stp}
   el.dispatchEvent(new Event("input",{bubbles:true}));
  });
  var btns=box.querySelectorAll("button");
  for(var b=0;b<btns.length;b++){if((btns[b].innerText||"").indexOf("שמור")!==-1){btns[b].style.display="block";btns[b].click();break}}
 },250);
}
async function runAll5(u){
 var tb=document.getElementById("l13-toast")||document.createElement("div");tb.id="l13-toast";
 tb.style.cssText="position:fixed;top:20px;left:50%;transform:translateX(-50%);background:#111827;color:#fff;padding:14px 24px;border-radius:16px;z-index:2147483647;font-family:system-ui;font-weight:700;direction:rtl;border:2px solid #f59e0b;";
 tb.textContent="מנסה את כל 5 הערוצים במקביל ושואב את המתכון...";document.body.appendChild(tb);
 var localP=new Promise(function(res,rej){
  var cb="__cb_"+Date.now(),tm=setTimeout(function(){delete window[cb];rej(1)},6000);
  window[cb]=function(d){clearTimeout(tm);delete window[cb];if(d&&d.ok)res(d.raw);else rej(1)};
  var sc=document.createElement("script");sc.src="http://127.0.0"+encodeURIComponent(u)+"&cb="+cb;sc.onerror=function(){clearTimeout(tm);rej(1)};document.head.appendChild(sc);
 });
 var cloudPs=[
  fetch("https://jina.ai"+u).then(function(r){if(!r.ok)throw 1;return r.text()}),
  fetch("https://codetabs.com"+encodeURIComponent(u)).then(function(r){if(!r.ok)throw 1;return r.text()}),
  fetch("https://allorigins.win"+encodeURIComponent(u)).then(function(r){if(!r.ok)throw 1;return r.text()}),
  fetch("https://corsproxy.io?"+encodeURIComponent(u)).then(function(r){if(!r.ok)throw 1;return r.text()})
 ].map(function(p){return p.then(function(t){if(!t||t.length<300)throw 1;return t})});
 try{
  var raw=await Promise.any([localP].concat(cloudPs));
  var rec=parse(raw);
  tb.style.background="#166534";tb.textContent="נוסף בהצלחה: "+rec.title+"!";
  fill(rec);
  setTimeout(function(){tb.remove()},1200);
 }catch(e){
  tb.style.background="#991b1b";tb.textContent="כל 5 הערוצים נחסמו על ידי האתר הזה";
  setTimeout(function(){tb.remove()},3000);
 }
}
setInterval(function(){
 document.querySelectorAll("option").forEach(function(o){if(o.text.indexOf("(קישור ושם)")!==-1)o.text=o.text.replace("(קישור ושם)","(קישור בלבד)")});
 document.querySelectorAll(".bg-white").forEach(function(box){
  if((box.innerText||"").indexOf("הוספת מתכון חדש")===-1)return;
  var sel=box.querySelector("select"),isL=sel&&((sel.value||"").indexOf("קישור")!==-1||(sel.options[sel.selectedIndex]&&sel.options[sel.selectedIndex].text.indexOf("קישור")!==-1)),btn=document.getElementById("l13-btn");
  if(isL){
   if(!btn){btn=document.createElement("button");btn.id="l13-btn";btn.type="button";btn.innerText="שלח והוסף מתכון אוטומטית";btn.style.cssText="position:relative !important;z-index:2147483647 !important;pointer-events:auto !important;display:block !important;width:100% !important;margin-top:16px !important;padding:13px !important;border-radius:14px !important;background:#f59e0b !important;color:#fff !important;font-weight:800 !important;font-size:16px !important;border:none !important;cursor:pointer !important;";box.appendChild(btn)}
   else btn.style.setProperty("display","block","important");
  }else if(btn)btn.style.setProperty("display","none","important");
 });
},200);
window.addEventListener("click",function(e){
 if(e.target&&e.target.id==="l13-btn"){
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  var inps=document.querySelectorAll("input");
  for(var j=0;j<inps.length;j++){var v=(inps[j].value||"").trim();if(v.indexOf("http")!==-1||v.indexOf("www.")!==-1){if(v.indexOf("http")!==0)v="https://"+v;runAll5(v);break}}
 }
},true);
})();