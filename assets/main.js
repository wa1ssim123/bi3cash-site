(function(){
  "use strict";
  var LANG_NAMES = {fr:"fr", en:"en", ar:"ar", es:"es", zgh:"zgh"};

  function setLang(code){
    if(!I18N[code]) code = "fr";
    var dict = I18N[code];
    document.documentElement.lang = LANG_NAMES[code];
    document.documentElement.dir = (code === "ar") ? "rtl" : "ltr";
    document.title = dict.doc_title || document.title;
    document.querySelectorAll("[data-i18n]").forEach(function(el){
      var k = el.getAttribute("data-i18n");
      if(dict[k] !== undefined) el.textContent = dict[k];
    });
    document.querySelectorAll(".langs button").forEach(function(b){
      b.classList.toggle("active", b.getAttribute("data-lang") === code);
    });
  }

  document.querySelectorAll(".langs button").forEach(function(b){
    b.addEventListener("click", function(){ setLang(b.getAttribute("data-lang")); });
  });

  /* Mobile nav */
  var burger = document.querySelector(".burger");
  var nav = document.querySelector("nav.main");
  if(burger && nav){
    burger.addEventListener("click", function(){ nav.classList.toggle("open"); });
    nav.querySelectorAll("a").forEach(function(a){
      a.addEventListener("click", function(){ nav.classList.remove("open"); });
    });
  }

  /* Scroll reveal */
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, {threshold: 0.12});
  document.querySelectorAll(".reveal").forEach(function(el){ io.observe(el); });

  /* Animated counters */
  function animateCount(el){
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var dur = 1300, start = null;
    function step(ts){
      if(!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if(p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var io2 = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting){ animateCount(e.target); io2.unobserve(e.target); }
    });
  }, {threshold: 0.5});
  document.querySelectorAll("[data-count]").forEach(function(el){ io2.observe(el); });

  setLang("fr");
})();
