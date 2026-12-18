/* Progressive enhancement only: the page is complete without this file.
   Theme toggle · photo gallery · big paper figures · the cat in the footer ·
   paw prints · sticky nav. */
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

  /* ----- Paper figures: click one to see it big ----- */
  // Each figure links to its big picture (images/…-large.webp); without this
  // script the link simply opens that picture. The small one shows at once
  // and the big one replaces it as soon as it has loaded.
  var zoomLinks = document.querySelectorAll(".pub-zoom");
  if (zoomLinks.length && typeof HTMLDialogElement === "function") {
    var lightbox = document.createElement("dialog");
    lightbox.className = "lightbox";
    lightbox.setAttribute("aria-labelledby", "lightbox-title");
    lightbox.innerHTML =
      '<div class="lightbox-head"><p class="lightbox-title" id="lightbox-title"></p>' +
      '<button class="lightbox-close" type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>' +
      '<img class="lightbox-img" alt="">';
    document.body.appendChild(lightbox);
    var bigImg = lightbox.querySelector(".lightbox-img");
    var opener = null;
    Array.prototype.forEach.call(zoomLinks, function (a) {
      a.addEventListener("click", function (e) {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // new tab, etc.
        e.preventDefault();
        var small = a.querySelector("img");
        var title = a.closest(".pub") && a.closest(".pub").querySelector(".pub-title");
        lightbox.querySelector(".lightbox-title").textContent = title ? title.textContent : "";
        bigImg.style.setProperty("--ar", (small.getAttribute("width") / small.getAttribute("height")).toFixed(4));
        bigImg.alt = small.alt;
        bigImg.src = small.currentSrc || small.src;
        var hi = new Image();
        hi.onload = function () { if (lightbox.open && opener === a) bigImg.src = hi.src; };
        hi.src = a.href;
        opener = a;
        lightbox.showModal();
      });
    });
    lightbox.addEventListener("click", function () { lightbox.close(); }); // a click anywhere closes it
    lightbox.addEventListener("close", function () {
      if (opener) opener.focus({ preventScroll: true });
    });
  }

  /* ----- Paw prints in the page margins: a cat and a dog walked past ----- */
  // Each walk is
  //   [section, side, out, down, animal, heading, steps, turn]
  //   section = the section it starts beside
  //   out     = where it starts: px into the margin, beyond the edge of the text
  //   down    = where it starts: px below the top of that section (minus = above)
  //   heading = which way it walks, in degrees: 180 = straight down the page,
  //             a little more = drifting left, a little less = drifting right
  //   turn    = degrees it turns at each step (+ = clockwise)
  // Keep every print within about 140px of the text: at 1280px wide (the
  // narrowest screen that shows them, style.css) the margin is 160px.
  var WALKS = [
    ["#research",     "left",  130,  30, "cat", 160, 7,  4],
    ["#publications", "right",  70,  40, "cat", 182, 8,  1],   // the cat and the dog
    ["#publications", "right", 106,  64, "dog", 182, 7,  1],   // walking side by side
    ["#education",    "left",   64,  40, "dog", 192, 7, -1],
    ["#teaching",     "right", 120, -70, "cat", 192, 8, -1]
  ];
  var SVGNS = "http://www.w3.org/2000/svg";
  function walk(w) {
    var sec = document.querySelector("main " + w[0]);
    if (!sec) return;
    var dog = w[4] === "dog";
    var size = dog ? 22 : 18, stride = dog ? 56 : 46, stance = dog ? 11 : 9;
    var box = document.createElement("div");
    box.className = "paw-walk";
    box.setAttribute("aria-hidden", "true");
    box.style.top = w[3] + "px";
    box.style.left = w[1] === "left" ? -w[2] + "px" : "calc(100% + " + w[2] + "px)";
    var x = 0, y = 0, a = w[5], n = w[6];
    for (var i = 0; i < n; i++) {
      var r = (a - 90) * Math.PI / 180;
      var foot = i % 2 ? 1 : -1;                          // left foot, right foot
      var p = document.createElementNS(SVGNS, "svg");
      p.setAttribute("viewBox", "0 0 24 24");
      p.setAttribute("class", "paw-print");
      p.style.cssText = "width:" + size + "px;height:" + size + "px" +
        ";left:" + (x - Math.sin(r) * stance * foot - size / 2).toFixed(1) + "px" +
        ";top:" + (y + Math.cos(r) * stance * foot - size / 2).toFixed(1) + "px" +
        ";transform:rotate(" + (a + foot * 6).toFixed(1) + "deg)" +
        ";--a:" + Math.min(1, (i + 1) / 3, (n - i) / 4).toFixed(2);   // fades in, then out
      var u = document.createElementNS(SVGNS, "use");
      u.setAttribute("href", dog ? "#dogpaw" : "#paw");
      p.appendChild(u);
      box.appendChild(p);
      x += Math.cos(r) * stride; y += Math.sin(r) * stride; a += w[7];
    }
    sec.appendChild(box);
  }
  WALKS.forEach(walk);

  // As you scroll, each print fades in when it comes into view, a few at a
  // time in walking order. With reduced motion they are simply there.
  if ("IntersectionObserver" in window && !reduced()) {
    root.classList.add("paws-reveal");
    var pawIO = new IntersectionObserver(function (entries) {
      entries.filter(function (e) { return e.isIntersecting; })
        .sort(function (p, q) { return p.boundingClientRect.top - q.boundingClientRect.top; })
        .forEach(function (e, k) {
          e.target.style.transitionDelay = k * 110 + "ms";
          e.target.classList.add("is-in");
          pawIO.unobserve(e.target);
        });
    }, { rootMargin: "0px 0px -10% 0px" });
    Array.prototype.forEach.call(document.querySelectorAll(".paw-print"), function (p) { pawIO.observe(p); });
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
