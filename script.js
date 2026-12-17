/* Progressive enhancement only: the page is complete without this file.
   Theme toggle · photo gallery · the cat in the footer · sticky nav. */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");   // tells style.css that this file is running (used by the footer cat)
  var mm = function (q) { return window.matchMedia ? window.matchMedia(q) : { matches: false }; };
  var darkMQ = mm("(prefers-color-scheme: dark)");
  var motionMQ = mm("(prefers-reduced-motion: reduce)");
  var reduced = function () { return !!motionMQ.matches; };

  function theme() {
    var t = root.getAttribute("data-theme");
    if (t === "light" || t === "dark") return t;
    return darkMQ.matches ? "dark" : "light";
  }

  /* ----- Smooth in-page scrolling, switched on once the page has settled ----- */
  // A #link opened cold must jump instantly: a smooth scroll is aimed before the
  // web fonts swap in and would leave the heading under the sticky bar.
  window.addEventListener("load", function () {
    var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    ready.then(function () { root.classList.add("smooth-scroll"); });
  });

  /* ----- Theme toggle ----- */
  var toggle = document.querySelector(".theme-toggle");
  var themeMetas = document.querySelectorAll('meta[name="theme-color"]');
  var mapImg = document.querySelector(".visitor-map img[data-light]");   // the visitor map (light/dark versions)

  function sync() {
    var dark = theme() === "dark";
    // Keep the browser UI tint in step with a manual choice, not just the OS.
    for (var i = 0; i < themeMetas.length; i++) {
      themeMetas[i].setAttribute("content", dark ? "#111726" : "#FAF7F1");
    }
    if (toggle) {
      toggle.setAttribute("aria-pressed", dark ? "true" : "false");
      toggle.title = dark ? "Lights on" : "Lights off";
    }
    // the visitor map: switch to the dark or light version (fetched once each)
    var want = dark ? "dark" : "light";
    if (mapImg && mapImg.getAttribute("data-shown") !== want) {
      mapImg.setAttribute("data-shown", want);
      mapImg.srcset = mapImg.getAttribute("data-" + want);
    }
  }

  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener("click", function () {
      var next = theme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) { /* storage unavailable */ }
      sync();
    });
  }
  if (darkMQ.addEventListener) darkMQ.addEventListener("change", sync);
  else if (darkMQ.addListener) darkMQ.addListener(sync);
  sync();

  /* ----- Visitor map: hide it if the image cannot load (blocked or offline) ----- */
  if (mapImg) {
    var hideMap = function () { document.getElementById("visitor-map").hidden = true; };
    if (mapImg.complete && !mapImg.naturalWidth) hideMap();
    else mapImg.addEventListener("error", hideMap);
  }

  /* ----- Photo gallery in the hero: dots, arrows and arrow keys ----- */
  // The photos scroll sideways and snap (style.css); this adds the controls.
  var galStrip = document.getElementById("photo-slides");
  if (galStrip) {
    var galSlides = galStrip.querySelectorAll(".slide");
    var galDotsBox = document.querySelector(".slide-dots");
    var galDots = galDotsBox ? galDotsBox.querySelectorAll("button") : [];
    var galPrev = document.querySelector(".slide-prev"), galNext = document.querySelector(".slide-next");
    var galAt = 0, galTick = 0;
    var galShow = function (i) {   // scroll to photo i (wrapping round at either end)
      i = (i + galSlides.length) % galSlides.length;
      galStrip.scrollTo({ left: i * galStrip.clientWidth, behavior: reduced() ? "auto" : "smooth" });
    };
    var galMark = function () {    // which photo is in view: update the dots
      galAt = Math.round(galStrip.scrollLeft / Math.max(1, galStrip.clientWidth));
      for (var d = 0; d < galDots.length; d++) {
        if (d === galAt) galDots[d].setAttribute("aria-current", "true");
        else galDots[d].removeAttribute("aria-current");
      }
    };
    if (galSlides.length > 1) {
      if (galDotsBox) galDotsBox.hidden = false;
      if (galPrev) { galPrev.hidden = false; galPrev.addEventListener("click", function () { galShow(galAt - 1); }); }
      if (galNext) { galNext.hidden = false; galNext.addEventListener("click", function () { galShow(galAt + 1); }); }
      Array.prototype.forEach.call(galDots, function (dot, i) {
        dot.addEventListener("click", function () { galShow(i); });
      });
      galStrip.addEventListener("scroll", function () {
        cancelAnimationFrame(galTick);
        galTick = requestAnimationFrame(galMark);
      }, { passive: true });
      galStrip.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); galShow(galAt + 1); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); galShow(galAt - 1); }
      });
      // keep the same photo in view when the window changes size
      window.addEventListener("resize", function () { galStrip.scrollLeft = galAt * galStrip.clientWidth; });
      galMark();
    }
  }

  /* ----- Short messages for screen readers (pet the cat) ----- */
  var status = document.getElementById("live-status");
  function announce(msg) {
    if (!status) return;
    // Clear first, then set on the next tick so a repeat is announced again.
    status.textContent = "";
    setTimeout(function () { status.textContent = msg; }, 60);
  }

  /* ----- The calico on the footer line (awake by day, asleep after dark) ----- */
  var cat = document.querySelector(".cat");
  if (cat) {
    var catTimer = 0, catSaidAt = 0;
    cat.addEventListener("keydown", function (e) {
      if (e.repeat && (e.key === "Enter" || e.key === " ")) e.preventDefault();
    });
    cat.addEventListener("click", function () {
      cat.classList.remove("is-petted");
      void cat.offsetWidth;   // restart the heart if it is still floating
      cat.classList.add("is-petted");
      clearTimeout(catTimer);
      catTimer = setTimeout(function () { cat.classList.remove("is-petted"); }, 1700);
      if (Date.now() - catSaidAt > 2000) { catSaidAt = Date.now(); announce(theme() === "dark" ? "The cat purrs in its sleep." : "The cat purrs."); }
    });
  }

  /* ----- Sticky header hairline + current section in the nav ----- */
  var header = document.querySelector(".site-header");
  var nav = document.querySelector(".site-nav");
  var links = [].slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
  var sections = links.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });

  // On phones the nav is a scrolling row with faded edges: bring a link (the
  // current one, or one reached with Tab) fully clear of the fades.
  function reveal(a, smooth) {
    if (!nav || nav.scrollWidth <= nav.clientWidth + 1) return;
    var nr = nav.getBoundingClientRect(), ar = a.getBoundingClientRect();
    var dl = ar.left - (nr.left + 28);   // left fade is 22px, focus ring 5px
    var dr = ar.right - (nr.right - 36); // right fade is 28px
    var by = dl < 0 ? dl : (dr > 0 ? dr : 0);
    if (by) nav.scrollBy({ left: by, behavior: smooth && !reduced() ? "smooth" : "auto" });
  }
  // Keyboard focus only: moving the row under a finger or mouse would lose the tap.
  if (nav) nav.addEventListener("focusin", function (e) {
    var kb = false;
    try { kb = e.target.matches(":focus-visible"); } catch (err) { /* no :focus-visible: leave it */ }
    if (kb) reveal(e.target, false);
  });

  // A 1px marker at the very top: once it scrolls away, the bar gets its hairline.
  if (header && "IntersectionObserver" in window) {
    var marker = document.createElement("div");
    marker.setAttribute("aria-hidden", "true");
    marker.style.cssText = "position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none";
    document.body.insertBefore(marker, document.body.firstChild);
    new IntersectionObserver(function (entries) {
      header.classList.toggle("is-stuck", !entries[0].isIntersecting);
    }).observe(marker);
  }

  if (links.length) {
    var current = -1;
    // After a jump (nav click, in-page link, #link in the URL) the section you
    // chose stays marked, even if it is too short to reach the reading line,
    // until you move the page yourself. A key or wheel that doesn't move it
    // (Tab to the next link, a wheel at the very bottom) keeps the mark.
    var pinned = -1;
    var gestureY = null; // where the page was when you first wheeled/touched/pressed a key after the jump
    function setCurrent(index) {
      if (index === current) return;
      current = index;
      links.forEach(function (a, i) {
        if (i === index) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
      if (index >= 0) reveal(links[index], true);
    }
    function pick() {
      if (pinned >= 0 && gestureY !== null && Math.abs(window.pageYOffset - gestureY) > 4) {
        pinned = -1; // you have scrolled since the jump: follow the page again
        gestureY = null;
      }
      if (pinned >= 0) { setCurrent(pinned); return; }
      // Truly at the bottom: the last (short) section can never reach the line.
      var se = document.scrollingElement || root;
      if (window.pageYOffset > 0 && window.pageYOffset + window.innerHeight >= se.scrollHeight - 2) {
        setCurrent(sections.length - 1);
        return;
      }
      // Otherwise: the last section whose top has passed 40% down the window.
      var line = window.innerHeight * 0.4;
      var index = -1;
      for (var i = 0; i < sections.length; i++) {
        if (sections[i] && sections[i].getBoundingClientRect().top <= line) index = i;
      }
      setCurrent(index);
    }
    var ticking = 0;
    function schedule() {
      if (!ticking) ticking = requestAnimationFrame(function () { ticking = 0; pick(); });
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    // Which nav section holds the element with this id (-1 for #top, #main, …)?
    function sectionFor(id) {
      try { id = decodeURIComponent(id); } catch (e) { /* keep as is */ }
      var el = id ? document.getElementById(id) : null;
      for (var j = 0; el && j < sections.length; j++) {
        if (sections[j] && sections[j].contains(el)) return j;
      }
      return -1;
    }
    function pinTo(id) { pinned = sectionFor(id); gestureY = null; pick(); }
    function gesture(e) {
      if (e && nav && e.target && nav.contains(e.target) && e.type !== "keydown") return; // swiping the nav row itself
      if (pinned >= 0 && gestureY === null) gestureY = window.pageYOffset;
    }

    document.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (a) pinTo(a.getAttribute("href").slice(1));
    });
    window.addEventListener("hashchange", function () { pinTo(location.hash.slice(1)); });
    // Moving the page by hand releases the pin (the jump's own smooth scroll does not):
    // a gesture notes where the page was, and pick() lets go once it has really moved.
    window.addEventListener("wheel", gesture, { passive: true });
    window.addEventListener("touchmove", gesture, { passive: true });
    window.addEventListener("keydown", gesture);
    window.addEventListener("pointerdown", function (e) { if (e.target === root) gesture(); }); // scrollbar drag

    if (location.hash) pinTo(location.hash.slice(1));
    else pick();
  }

  // Mobile nav row: fade whichever edge has more links hidden behind it.
  if (nav) {
    var fade = function () {
      var max = nav.scrollWidth - nav.clientWidth;
      nav.classList.toggle("is-scrolled-x", nav.scrollLeft > 2 && nav.scrollLeft < max - 2);
      nav.classList.toggle("is-at-end", max > 2 && nav.scrollLeft >= max - 2);
    };
    nav.addEventListener("scroll", fade, { passive: true });
    window.addEventListener("resize", fade);
    fade();
  }
})();
