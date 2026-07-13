/* Ter Marsch & Co — 2026 revamp interactions */
(function () {
  "use strict";

  /* ---------- Preloader ---------- */
  window.addEventListener("load", function () {
    var pre = document.getElementById("preloader");
    if (pre) setTimeout(function () { pre.classList.add("done"); }, 450);
  });

  /* ---------- Scroll progress + nav behavior ---------- */
  var nav = document.querySelector(".nav");
  var progress = document.getElementById("progress");
  var lastY = 0;

  function onScroll() {
    var y = window.scrollY;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    if (nav) {
      nav.classList.toggle("scrolled", y > 40);
      if (y > 300 && y > lastY && !document.body.classList.contains("menu-open")) {
        nav.classList.add("hidden");
      } else {
        nav.classList.remove("hidden");
      }
    }
    lastY = y;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile drawer ---------- */
  var burger = document.querySelector(".nav-burger");
  if (burger) {
    burger.addEventListener("click", function () {
      document.body.classList.toggle("menu-open");
    });
    document.querySelectorAll(".drawer a").forEach(function (a) {
      a.addEventListener("click", function () {
        document.body.classList.remove("menu-open");
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add("shown");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });

  document.querySelectorAll("[data-reveal], [data-stagger]").forEach(function (el) {
    io.observe(el);
  });

  /* ---------- Parallax (data-parallax = speed) ---------- */
  var pxEls = [].slice.call(document.querySelectorAll("[data-parallax]"));
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function parallax() {
    pxEls.forEach(function (el) {
      var speed = parseFloat(el.getAttribute("data-parallax")) || 0.2;
      var rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      var center = rect.top + rect.height / 2 - window.innerHeight / 2;
      el.style.transform = "translateY(" + (center * speed * -1).toFixed(1) + "px)";
    });
  }
  if (pxEls.length && !reduced) {
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (!ticking) {
        requestAnimationFrame(function () { parallax(); ticking = false; });
        ticking = true;
      }
    }, { passive: true });
    parallax();
  }

  /* ---------- Hero slider ---------- */
  var slides = [].slice.call(document.querySelectorAll(".hero-slide"));
  var dotsWrap = document.querySelector(".hero-dots");
  if (slides.length > 1) {
    var cur = 0, timer = null;
    var dots = slides.map(function (_, i) {
      var b = document.createElement("button");
      b.setAttribute("aria-label", "Slide " + (i + 1));
      b.addEventListener("click", function () { go(i); restart(); });
      if (dotsWrap) dotsWrap.appendChild(b);
      return b;
    });
    function go(i) {
      slides[cur].classList.remove("on");
      if (dots[cur]) dots[cur].classList.remove("on");
      cur = (i + slides.length) % slides.length;
      slides[cur].classList.add("on");
      if (dots[cur]) dots[cur].classList.add("on");
    }
    function restart() {
      clearInterval(timer);
      timer = setInterval(function () { go(cur + 1); }, 6000);
    }
    go(0); restart();
  } else if (slides.length === 1) {
    slides[0].classList.add("on");
  }

  /* ---------- Counters ---------- */
  var counters = document.querySelectorAll("[data-count]");
  var cio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      var el = e.target;
      var end = parseFloat(el.getAttribute("data-count"));
      var suffix = el.getAttribute("data-suffix") || "";
      var t0 = null;
      function step(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / 1600, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(end * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  counters.forEach(function (el) { cio.observe(el); });

  /* ---------- Tilt cards ---------- */
  if (!reduced && matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll("[data-tilt]").forEach(function (card) {
      card.addEventListener("mousemove", function (ev) {
        var r = card.getBoundingClientRect();
        var x = (ev.clientX - r.left) / r.width - 0.5;
        var y = (ev.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          "perspective(900px) rotateY(" + (x * 7).toFixed(2) + "deg) rotateX(" + (-y * 7).toFixed(2) + "deg) translateY(-4px)";
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }

  /* ---------- Menu filter tabs ---------- */
  var tabs = document.querySelectorAll(".menu-tabs button");
  if (tabs.length) {
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) { t.classList.remove("on"); });
        tab.classList.add("on");
        var cat = tab.getAttribute("data-cat");
        document.querySelectorAll(".dish").forEach(function (d, i) {
          var show = cat === "all" || d.getAttribute("data-cat") === cat;
          d.classList.toggle("hide", !show);
          if (show) {
            d.style.opacity = "0";
            d.style.transform = "translateY(18px)";
            setTimeout(function () {
              d.style.opacity = "1";
              d.style.transform = "";
            }, 40 + i * 45);
          }
        });
      });
    });
  }

  /* ---------- Lightbox ---------- */
  var galleryLinks = [].slice.call(document.querySelectorAll(".gallery a"));
  var lb = document.getElementById("lightbox");
  if (lb && galleryLinks.length) {
    var lbImg = lb.querySelector("img");
    var idx = 0;
    function openLb(i) {
      idx = (i + galleryLinks.length) % galleryLinks.length;
      lbImg.src = galleryLinks[idx].getAttribute("href");
      lb.classList.add("open");
      document.body.style.overflow = "hidden";
    }
    function closeLb() {
      lb.classList.remove("open");
      document.body.style.overflow = "";
    }
    galleryLinks.forEach(function (a, i) {
      a.addEventListener("click", function (ev) { ev.preventDefault(); openLb(i); });
    });
    lb.querySelector(".lb-close").addEventListener("click", closeLb);
    lb.querySelector(".lb-prev").addEventListener("click", function () { openLb(idx - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { openLb(idx + 1); });
    lb.addEventListener("click", function (ev) { if (ev.target === lb) closeLb(); });
    document.addEventListener("keydown", function (ev) {
      if (!lb.classList.contains("open")) return;
      if (ev.key === "Escape") closeLb();
      if (ev.key === "ArrowLeft") openLb(idx - 1);
      if (ev.key === "ArrowRight") openLb(idx + 1);
    });
  }

  /* ---------- Reservation modal ---------- */
  var rm = document.getElementById("reserve-modal");
  if (rm) {
    function openRm() {
      rm.classList.add("open");
      document.body.style.overflow = "hidden";
    }
    function closeRm() {
      rm.classList.remove("open");
      document.body.style.overflow = "";
    }
    document.querySelectorAll(".js-reserve").forEach(function (b) {
      b.addEventListener("click", function (ev) { ev.preventDefault(); openRm(); });
    });
    rm.querySelector(".rm-close").addEventListener("click", closeRm);
    rm.addEventListener("click", function (ev) { if (ev.target === rm) closeRm(); });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && rm.classList.contains("open")) closeRm();
    });
    var dateInput = rm.querySelector("input[type=date]");
    if (dateInput) dateInput.min = new Date().toISOString().split("T")[0];
    if (location.hash === "#reserve") setTimeout(openRm, 600);
  }

  /* ---------- Demo form ---------- */
  document.querySelectorAll("form[data-demo]").forEach(function (f) {
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var btn = f.querySelector("button[type=submit]");
      if (btn) {
        btn.textContent = btn.getAttribute("data-done") || "Sent ✓";
        btn.style.background = "var(--green-deep)";
        btn.style.color = "var(--cream)";
        btn.disabled = true;
      }
    });
  });

  /* ---------- Active nav link ---------- */
  var here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href === here) a.classList.add("active");
  });
})();
