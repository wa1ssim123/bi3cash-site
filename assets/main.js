/* Bi3Cash — interactions & animations */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lang = document.documentElement.lang || "fr";

  /* Header */
  var header = document.getElementById("siteHeader");
  var onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 24); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* Menu mobile */
  var burger = document.getElementById("burger"), nav = document.getElementById("mainNav");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) { if (e.target.tagName === "A") nav.classList.remove("open"); });
  }

  /* Compteurs */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    if (isNaN(target)) return;
    if (reduced) { el.textContent = target.toLocaleString("fr-FR"); return; }
    var t0 = null, dur = 1600;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * e).toLocaleString("fr-FR");
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* Révélations au scroll */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      el.classList.add("in");
      el.querySelectorAll("[data-count]").forEach(animateCount);
      if (el.hasAttribute("data-count")) animateCount(el);
      el.querySelectorAll(".stockbar i").forEach(function (bar) { bar.style.width = bar.getAttribute("data-w") || "0%"; });
      io.unobserve(el);
    });
  }, { threshold: 0.16, rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  /* Variantes : chips qui défilent */
  var vizVar = document.querySelector('[data-viz="variantes"]');
  if (vizVar && !reduced) {
    var chips = vizVar.querySelectorAll(".chip"), priceEl = vizVar.querySelector("[data-viz-price]"), i = 0;
    var labels = document.documentElement.lang === "ar"
      ? { "S": "جينز سليم · S · أسود — 289 درهم", "M": "جينز سليم · M · أسود — 299 درهم", "L": "جينز سليم · L · أسود — 299 درهم", "XL": "جينز سليم · XL · أسود — 309 درهم", "أسود": "جينز سليم · M · أسود — 299 درهم", "أزرق": "جينز سليم · M · أزرق — 299 درهم", "بيج": "جينز سليم · M · بيج — 289 درهم" }
      : { "S": "Jean Slim · S · Noir — 289 DH", "M": "Jean Slim · M · Noir — 299 DH", "L": "Jean Slim · L · Noir — 299 DH", "XL": "Jean Slim · XL · Noir — 309 DH", "Noir": "Jean Slim · M · Noir — 299 DH", "Bleu": "Jean Slim · M · Bleu — 299 DH", "Beige": "Jean Slim · M · Beige — 289 DH" };
    setInterval(function () {
      chips.forEach(function (c) { c.classList.remove("on"); });
      var chip = chips[i % chips.length];
      chip.classList.add("on");
      if (priceEl && labels[chip.textContent.trim()]) priceEl.textContent = labels[chip.textContent.trim()];
      i++;
    }, 1100);
  }

  /* Téléphone du hero : la caisse vit */
  var phone = document.getElementById("phoneMock");
  if (phone) {
    var tiles = phone.querySelectorAll(".tile"),
        rows = phone.querySelectorAll(".cart .row[data-line]"),
        totalEl = document.getElementById("cartTotal"),
        stack = document.getElementById("toastStack");
    var toasts = lang === "ar" ? [
      ["بيع مسجل", "جان سليم + حزام · 448 درهم"],
      ["تنبيه مخزون", "القبعات: تبقى 5 فقط"],
      ["أداء جزئي", "سلمى: دفعت 100 من 300 درهم"],
      ["طلب مورّد مستلم", "المخزون محدّث تلقائياً"]
    ] : [
      ["Vente enregistrée", "Jean Slim + Ceinture · 448 DH"],
      ["Alerte stock", "Casquette : plus que 5 pièces"],
      ["Remboursement reçu", "Salma a réglé 100 DH sur 300 DH"],
      ["Commande fournisseur reçue", "Stock mis à jour automatiquement"]
    ];
    function setTotal(v) { totalEl.textContent = v.toLocaleString("fr-FR"); }
    function showToast(idx) {
      if (!stack) return;
      var t = document.createElement("div");
      t.className = "toast";
      t.innerHTML = "<i></i><div>" + toasts[idx % toasts.length][0] + "<small>" + toasts[idx % toasts.length][1] + "</small></div>";
      stack.appendChild(t);
      requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.add("show"); }); });
      setTimeout(function () { t.classList.remove("show"); setTimeout(function () { t.remove(); }, 500); }, 3400);
    }
    if (reduced) {
      rows.forEach(function (r) { r.classList.add("show"); });
      tiles.forEach(function (t) { t.classList.add("hot"); });
      var sum = 0; tiles.forEach(function (t) { sum += +t.getAttribute("data-price"); });
      setTotal(sum);
    } else {
      var stepIdx = 0, total = 0, running = false;
      function tick() {
        if (!running) return;
        if (stepIdx > 0) tiles[stepIdx - 1].classList.remove("hot");
        if (stepIdx >= tiles.length) {
          setTimeout(function () {
            rows.forEach(function (r) { r.classList.remove("show"); });
            tiles.forEach(function (t) { t.classList.remove("hot"); });
            total = 0; setTotal(0); stepIdx = 0;
            setTimeout(tick, 900);
          }, 2600);
          return;
        }
        var tile = tiles[stepIdx];
        tile.classList.add("hot");
        var from = total; total += +tile.getAttribute("data-price");
        rows[stepIdx].classList.add("show");
        var t0 = null;
        (function count(ts) {
          if (!t0) t0 = ts;
          var p = Math.min((ts - t0) / 550, 1);
          setTotal(Math.round(from + (total - from) * p));
          if (p < 1) requestAnimationFrame(count);
        })(performance.now());
        if (stepIdx === 1 || stepIdx === 3) showToast(stepIdx === 1 ? 0 : 2);
        stepIdx++;
        setTimeout(tick, 1500);
      }
      var pio = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting && !running) { running = true; tick(); }
        else if (!en[0].isIntersecting) { running = false; }
      }, { threshold: 0.25 });
      pio.observe(phone);
      setTimeout(function () { showToast(1); }, 5000);
      setTimeout(function () { showToast(3); }, 14000);
    }

    /* Inclinaison douce à la souris (desktop) */
    if (window.matchMedia("(hover:hover) and (pointer:fine)").matches && !reduced) {
      var stage = phone.closest(".phone-stage");
      stage.addEventListener("mousemove", function (e) {
        var r = stage.getBoundingClientRect(),
            x = (e.clientX - r.left) / r.width - 0.5,
            y = (e.clientY - r.top) / r.height - 0.5;
        phone.style.transform = "rotateY(" + (x * 7) + "deg) rotateX(" + (-y * 5) + "deg)";
      });
      stage.addEventListener("mouseleave", function () { phone.style.transform = ""; });
    }
  }

  /* Vidéo : relancer si le navigateur l'a mise en pause */
  var vid = document.querySelector(".video-frame video");
  if (vid) {
    var vio = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { var p = vid.play(); if (p) p.catch(function () {}); }
      else vid.pause();
    }, { threshold: 0.2 });
    vio.observe(vid);
  }
})();
