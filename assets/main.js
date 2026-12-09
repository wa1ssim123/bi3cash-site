(function(){
  "use strict";
  var LANG_NAMES = {fr:"fr", en:"en", ar:"ar", es:"es", zgh:"zgh"};
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    document.querySelectorAll("[data-i18n-alt]").forEach(function(el){
      var k = el.getAttribute("data-i18n-alt");
      if(dict[k] !== undefined) el.setAttribute("alt", dict[k]);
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

  /* Header shadow on scroll */
  var header = document.getElementById("siteHeader");
  if(header){
    var onScrollHeader = function(){
      header.classList.toggle("scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScrollHeader, {passive:true});
    onScrollHeader();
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
    if(reduced){ el.textContent = target; return; }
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

  /* Living till: rotating sale toast + ticking total + tile tap */
  var toast = document.getElementById("saleToast");
  var totalEl = document.querySelector(".js-total");
  var tiles = document.querySelectorAll(".phone .tile");
  if(toast && totalEl && !reduced){
    var sales = [
      {name:"Café espresso", price:12, tile:0},
      {name:"Thé à la menthe", price:10, tile:1},
      {name:"Jus d'orange", price:20, tile:2},
      {name:"Croissant", price:8, tile:3},
      {name:"Thé à la menthe", price:10, tile:1}
    ];
    var baseTotal = 60, total = baseTotal, idx = 0, cycles = 0;
    var toastTxt = toast.querySelector(".toast-txt");
    function tweenTotal(from, to){
      var start = null, dur = 600;
      function step(ts){
        if(!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        totalEl.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
        if(p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    function cycle(){
      var s = sales[idx % sales.length]; idx++;
      toastTxt.textContent = s.name + " · " + s.price + " DH";
      toast.classList.add("show");
      if(tiles[s.tile]){
        tiles[s.tile].classList.remove("tap");
        void tiles[s.tile].offsetWidth;
        tiles[s.tile].classList.add("tap");
      }
      setTimeout(function(){
        tweenTotal(total, total + s.price); total += s.price; cycles++;
        if(cycles >= 3){ setTimeout(function(){ tweenTotal(total, baseTotal); total = baseTotal; cycles = 0; }, 1600); }
      }, 700);
      setTimeout(function(){ toast.classList.remove("show"); }, 3400);
    }
    setTimeout(function(){ cycle(); setInterval(cycle, 4600); }, 1800);
  }

  /* Hero photo parallax (subtle) */
  var heroImg = document.getElementById("heroPhoto");
  if(heroImg && !reduced){
    var ticking = false;
    function parallax(){
      var r = heroImg.parentElement.getBoundingClientRect();
      if(r.bottom > 0 && r.top < window.innerHeight){
        var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        heroImg.style.setProperty("--py", (p * -22).toFixed(1) + "px");
      }
      ticking = false;
    }
    window.addEventListener("scroll", function(){
      if(!ticking){ ticking = true; requestAnimationFrame(parallax); }
    }, {passive:true});
    parallax();
  }

  /* Phone tilt on fine pointers */
  var stage = document.querySelector(".phone-stage");
  var phone = document.getElementById("phoneMock");
  if(stage && phone && !reduced && window.matchMedia("(pointer: fine)").matches){
    var heroGrid = document.querySelector(".hero-grid");
    heroGrid.addEventListener("mousemove", function(e){
      var r = heroGrid.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      stage.style.transform = "perspective(1000px) rotateY(" + (x * 5).toFixed(2) + "deg) rotateX(" + (-y * 5).toFixed(2) + "deg)";
    });
    heroGrid.addEventListener("mouseleave", function(){ stage.style.transform = ""; });
  }

  setLang("fr");
})();
