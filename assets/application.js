Array.prototype.random = function () {
  return this[Math.floor(Math.random() * this.length)];
};

const claimsByLang = {
  de: [
    {
      heading:
        "... wenn man zum Tiefseetauchen lediglich einen Schnorchel mitbringt.",
      image: "img/snorkel.png",
    },
    {
      heading:
        "... wenn man für alles immer nur einen Hammer benutzt, obwohl die Werkzeugkiste prall gefüllt ist",
      image: "img/hammer.png",
    },
    {
      heading:
        "... wenn man für einen 100m Sprint die Laufschuhe erst nach 90m anzieht.",
      image: "img/runner.png",
    },
  ],
  en: [
    {
      heading:
        "... going deep-sea diving with nothing but a snorkel.",
      image: "img/snorkel.png",
    },
    {
      heading:
        "... using a hammer for everything even though the toolbox is full",
      image: "img/hammer.png",
    },
    {
      heading:
        "... putting on your running shoes only after 90m of a 100m sprint.",
      image: "img/runner.png",
    },
  ],
};
const claims = claimsByLang[document.documentElement.lang] || claimsByLang.de;


if (document.getElementById("claimtext")) showClaims();

function showClaims() {
  const claim = claims.random();
  typeClaim(document.getElementById("claimtext"), claim.heading);
  document.getElementById("claimimage").src = `/assets/${claim.image}`;
  // setTimeout(showClaims, 5000);
}

// Text wie in einer Konsole tippen; der Cursor blinkt per CSS
function typeClaim(el, text) {
  el.textContent = "";
  const out = document.createElement("span");
  out.className = "typed";
  el.appendChild(out);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    out.textContent = text;
    return;
  }
  el.classList.add("typing");
  let i = 0;
  const step = () => {
    out.textContent = text.slice(0, ++i);
    if (i < text.length) {
      setTimeout(step, 25 + Math.random() * 45);
    } else {
      el.classList.remove("typing");
    }
  };
  setTimeout(step, 400);
}

const revealTargets = document.querySelectorAll(
  "#services .card, #beliefs .card, #mminks-profile li, #mminks-beliefs li, #facts .content > div, .contact-card, .about-card"
);
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      }),
    { threshold: 0.15 }
  );
  revealTargets.forEach((el) => {
    el.classList.add("reveal");
    observer.observe(el);
  });
}

document
  .querySelectorAll("#mminks-profile li, #mminks-beliefs li")
  .forEach((li) => {
    const title = li.querySelector("strong");
    const next = title && title.nextSibling;
    if (next && next.nodeType === Node.TEXT_NODE) {
      next.textContent = next.textContent.replace(/^\s*:\s*/, "");
    }
  });

document.querySelectorAll("#mminks-projects code").forEach((code) => {
  const tags = code.textContent.trim().split(/\s+/);
  const wrap = document.createElement("span");
  wrap.className = "tags";
  tags.forEach((tag) => {
    const chip = document.createElement("code");
    chip.textContent = tag;
    wrap.appendChild(chip);
  });
  code.replaceWith(wrap);
});

// Referenzen: bei jedem Seitenaufruf 5 zufällige Kunden anzeigen
(function () {
  const row = document.getElementById("clients-featured");
  const list = document.getElementById("clients-all-list");
  if (!row || !list) return;

  const clients = [...list.children].map((li) => ({
    name: li.querySelector(".name").textContent.trim(),
    short: li.dataset.short,
    logo: li.dataset.logo,
  }));
  const tiles = [...row.children];
  if (clients.length <= tiles.length) return;

  // Einklappen-Button unter allen Logos (ohne JS bleibt der Summary-Button)
  const details = list.closest("details");
  const less = details && details.querySelector(".clients-less");
  if (details && less) {
    details.classList.add("js");
    less.addEventListener("click", () => {
      details.open = false;
      row.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const fill = (tile, c) => {
    tile.textContent = "";
    if (c.logo) {
      const img = document.createElement("img");
      img.src = c.logo;
      img.alt = "";
      tile.appendChild(img);
    } else {
      const m = document.createElement("span");
      m.className = "mono";
      m.setAttribute("aria-hidden", "true");
      m.textContent = c.short;
      tile.appendChild(m);
    }
    const n = document.createElement("span");
    n.className = "name";
    n.textContent = c.name;
    tile.appendChild(n);
  };

  const order = shuffle(clients.slice());
  tiles.forEach((t, i) => fill(t, order[i]));

  // Im Ausklappbereich nur die Kunden, die nicht schon in der Reihe stehen
  const shown = new Set(order.slice(0, tiles.length).map((c) => c.name));
  [...list.children].forEach((li, i) => {
    li.hidden = shown.has(clients[i].name);
  });
})();
