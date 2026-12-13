(function () {
  var btn = document.querySelector(".menu-btn"), menu = document.getElementById("menu");
  if (btn && menu) {
    btn.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "Close" : "Menu";
    });
  }

  var yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();

  document.querySelectorAll(".copy").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = b.getAttribute("data-copy");
      function done() { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1500); }
      function sel() {
        var el = document.getElementById(b.getAttribute("data-target"));
        if (!el) return;
        var r = document.createRange(); r.selectNodeContents(el);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      }
      try { navigator.clipboard.writeText(t).then(done, sel); } catch (e) { sel(); }
    });
  });

  var form = document.getElementById("enq");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var g = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; };
      var note = document.getElementById("f-note");
      if (!g("f-name")) { note.textContent = "Please add the student's name."; document.getElementById("f-name").focus(); return; }
      var msg = "Hello Matrix Chess Academy, I'd like to know about chess classes.\n\nStudent: " + g("f-name") +
        (g("f-age") ? "\nAge: " + g("f-age") : "") +
        (g("f-parent") ? "\nParent: " + g("f-parent") : "") +
        "\nInterested in: " + g("f-level") +
        (g("f-batch") ? "\nPreferred batch: " + g("f-batch") : "") +
        (g("f-msg") ? "\n\n" + g("f-msg") : "");
      var a = document.createElement("a");
      a.href = "https://wa.me/918548848884?text=" + encodeURIComponent(msg);
      a.target = "_blank"; a.rel = "noopener";
      document.body.appendChild(a); a.click(); a.remove();
      note.textContent = "WhatsApp should open with your message. If it didn't, message us on +91 85488 48884.";
    });
  }
})();

/* Knight mascot and page motion (GSAP + ScrollTrigger). Only transform and opacity move.
   With reduced motion, or if GSAP fails to load, nothing moves and everything is shown. */
(function () {
  var g = window.gsap;
  if (!g) return;
  var ST = window.ScrollTrigger;
  if (ST) g.registerPlugin(ST);
  var OUT = "power3.out", SOFT = "sine.inOut";
  var ENTER = 0.38, REVEAL = 0.42, STAGGER = 0.06, BOB = 1.7;
  var moving = false; // false while the visitor asks for reduced motion

  // Arm shoulders in the SVG's own coordinates (viewBox 216 x 238)
  var SHOULDER = { front: "70 172", back: "146 172" };

  function gestures(m) {
    var pose = m.getAttribute("data-pose"), svg = m.querySelector(".knight");
    if (!svg) return null;
    var front = svg.querySelector(".arm-front"), back = svg.querySelector(".arm-back");
    var extra = svg.querySelector(".swish, .confetti, .dots");
    var busy = null;
    function play() {
      if (!moving || (busy && busy.isActive())) return;
      var t = g.timeline();
      if (pose === "wave") {
        t.to(back, { rotation: -24, svgOrigin: SHOULDER.back, duration: 0.14, ease: "power2.out" })
         .to(back, { rotation: 14, svgOrigin: SHOULDER.back, duration: 0.16, ease: SOFT })
         .to(back, { rotation: -18, svgOrigin: SHOULDER.back, duration: 0.16, ease: SOFT })
         .to(back, { rotation: 0, svgOrigin: SHOULDER.back, duration: 0.18, ease: OUT });
        if (extra) t.fromTo(extra, { opacity: 0.2 }, { opacity: 1, duration: 0.2, repeat: 1, yoyo: true }, 0);
      } else if (pose === "cheer") {
        t.to([front, back], { y: -8, duration: 0.16, ease: "power2.out" })
         .to([front, back], { y: 0, duration: 0.3, ease: "back.out(3)" });
        if (extra) t.fromTo(extra, { scale: 0.7, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: 0.36, ease: OUT }, 0);
      } else if (pose === "point") {
        t.to(front, { x: -7, duration: 0.14, ease: "power2.out" })
         .to(front, { x: 0, duration: 0.3, ease: "back.out(2.5)" })
         .to(front, { x: -5, duration: 0.12, ease: "power2.out" })
         .to(front, { x: 0, duration: 0.24, ease: OUT });
      } else if (pose === "think") {
        if (extra) t.fromTo(extra.children, { opacity: 0, scale: 0.6, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.24, stagger: 0.08, ease: OUT });
      }
      busy = t;
      return t;
    }
    return play;
  }

  function idle(svg, i) {
    var body = svg.querySelector(".k"), eye = svg.querySelector(".eye");
    // a small breathing bob
    g.to(body, { y: -4, duration: BOB, ease: SOFT, yoyo: true, repeat: -1, delay: 0.4 + i * 0.3 });
    // a blink every few seconds
    if (eye && eye.tagName.toLowerCase() === "g") {
      g.timeline({ repeat: -1, repeatDelay: 3.6 + i * 0.7, delay: 1.2 + i })
        .to(eye, { scaleY: 0.12, transformOrigin: "50% 50%", duration: 0.07, ease: "power1.in" })
        .to(eye, { scaleY: 1, duration: 0.11, ease: OUT });
    }
  }

  var mm = g.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", function () {
    moving = true;
    document.querySelectorAll(".mascot").forEach(function (m, i) {
      var svg = m.querySelector(".knight");
      if (!svg) return;
      var body = svg.querySelector(".k"), play = gestures(m);
      var inHero = m.closest(".hero, .page-head");

      // entrance: rise and fade in (hero and page headings on load, others when scrolled to)
      var enter = { opacity: 0, y: 22, scale: 0.96, transformOrigin: "50% 100%", duration: ENTER, ease: OUT,
                    onComplete: function () { idle(svg, i); if (play) play(); } };
      if (inHero || !ST) g.from(body, Object.assign(enter, { delay: 0.12 }));
      else g.from(body, Object.assign(enter, { scrollTrigger: { trigger: m, start: "top 85%", once: true } }));

      // the buttons that belong to this knight make it move on hover, focus or tap
      var scope = m.closest("section") || document;
      scope.querySelectorAll('[data-mascot="' + m.getAttribute("data-pose") + '"]').forEach(function (b) {
        var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
        if (fine) b.addEventListener("mouseenter", function () { play && play(); });
        b.addEventListener("focus", function () { play && play(); });
        b.addEventListener("pointerdown", function () { play && play(); });
      });
      // tapping the knight itself also makes it move
      m.addEventListener("pointerdown", function () { play && play(); });
    });

    // gentle scroll-in for sections below the first screen
    if (ST) {
      var items = document.querySelectorAll("main section:not(.hero):not(.page-head) h2, main section:not(.hero):not(.page-head) .lede, .level, .batch, .plan-toggle, .plan-card, .point, .cover, .coach, .level-detail, .faq details, .specs div, .chips");
      var list = Array.prototype.filter.call(items, function (el) { return !el.closest(".mascot"); });
      g.set(list, { opacity: 0, y: 14 });
      ST.batch(list, {
        start: "top 90%", once: true,
        onEnter: function (batch) { g.to(batch, { opacity: 1, y: 0, duration: REVEAL, ease: OUT, stagger: STAGGER, overwrite: true }); }
      });
      // anything already above the fold shows at once
      ST.refresh();
    }
    return function () { moving = false; };
  });
})();
