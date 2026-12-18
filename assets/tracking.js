// Anonyme Nutzungsstatistik für Umami. Es werden weder Cookies gesetzt noch Personen identifiziert.
//  - section-view: Seitenabschnitte, die mindestens MIN_MS im mittleren Bildschirmbereich lagen
//  - block-view:   Einzelne Blöcke mit data-track="bereich/name" (z. B. plans/team), mindestens MIN_MS sichtbar
//  - link-click:   angeklickte Links (Ziel und Bereich, in dem der Link steht)
//  - scroll-depth: erreichte Scrolltiefe der Seite (25, 50, 75, 100 %)
(function () {
  var MIN_MS = 3000;

  function track(event, data) {
    if (window.umami && typeof window.umami.track === "function") {
      window.umami.track(event, data);
    }
  }

  // Name des Bereichs, in dem ein Element liegt (Block, sonst Abschnitt, sonst Navigation/Fußzeile)
  function areaOf(el) {
    var block = el.closest("[data-track]");
    if (block) return block.getAttribute("data-track");
    var section = el.closest("section[data-section]");
    if (section) return section.getAttribute("data-section");
    if (el.closest("nav")) return "nav";
    if (el.closest("footer")) return "footer";
    return "page";
  }

  // --- Lesemessung (Abschnitte und Blöcke) ---
  if ("IntersectionObserver" in window) {
    // Verhindert Doppelmeldungen pro Seitenaufruf und stoppt den Timer, sobald das Element nicht mehr zählt.
    function watch(opts, onVisible) {
      var timers = new Map();
      var sent = new Set();
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var el = entry.target;
          if (sent.has(el)) return;
          if (opts.counts(entry)) {
            if (!timers.has(el)) {
              timers.set(el, setTimeout(function () {
                sent.add(el);
                observer.unobserve(el);
                onVisible(el);
              }, MIN_MS));
            }
          } else if (timers.has(el)) {
            clearTimeout(timers.get(el));
            timers.delete(el);
          }
        });
      }, opts.observer);
      return observer;
    }

    // Abschnitte: nur der mittlere Streifen des Bildschirms zählt, auch bei sehr hohen Abschnitten
    var sectionObserver = watch(
      { observer: { rootMargin: "-40% 0px -40% 0px", threshold: 0 }, counts: function (e) { return e.isIntersecting; } },
      function (el) { track("section-view", { section: el.getAttribute("data-section") }); }
    );
    document.querySelectorAll("main section[id]").forEach(function (el) {
      el.setAttribute("data-section", el.id);
      sectionObserver.observe(el);
    });

    // Blöcke: 60 % des Blocks oder die halbe Bildschirmhöhe (bei sehr hohen Blöcken) müssen sichtbar sein
    var steps = [];
    for (var i = 0; i <= 20; i++) steps.push(i / 20);
    var blockObserver = watch(
      {
        observer: { threshold: steps },
        counts: function (e) {
          var viewport = e.rootBounds ? e.rootBounds.height : window.innerHeight;
          return e.isIntersecting && e.intersectionRect.height >= Math.min(e.boundingClientRect.height * 0.6, viewport * 0.5);
        }
      },
      function (el) { track("block-view", { block: el.getAttribute("data-track") }); }
    );
    document.querySelectorAll("[data-track]").forEach(function (el) { blockObserver.observe(el); });
  }

  // --- Klicks auf Links ---
  document.addEventListener("click", function (event) {
    var a = event.target.closest && event.target.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href");
    var target;
    if (/^mailto:/i.test(href)) target = "mailto";
    else if (/^tel:/i.test(href)) target = "tel";
    else {
      try {
        var url = new URL(a.href, location.href);
        target = url.host === location.host ? url.pathname + url.hash : url.host;
      } catch (e) {
        return;
      }
    }
    track("link-click", { link: target, area: areaOf(a) });
  });

  // --- Scrolltiefe ---
  var depths = [25, 50, 75, 100];
  var reached = {};
  var ticking = false;
  function checkScroll() {
    ticking = false;
    var doc = document.documentElement;
    var total = Math.max(doc.scrollHeight, document.body.scrollHeight);
    var percent = ((window.pageYOffset + window.innerHeight) / total) * 100;
    depths.forEach(function (d) {
      if (!reached[d] && percent >= d - 1) {
        reached[d] = true;
        track("scroll-depth", { depth: d });
      }
    });
  }
  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(checkScroll);
    }
  }, { passive: true });
})();
