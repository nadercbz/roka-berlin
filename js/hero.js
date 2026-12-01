/* Startseite, Hero: Fahrt durch den Ring des Logos in das Rohr.
   Bühne gepinnt, die Bildfolge läuft mit dem Scrollen. Anzahl und Pfade aus assets/frames/frames.json.
   Erst jedes 4. Bild laden, dann auffüllen, zwischen zwei Bildern weich überblenden.
   Bei "Bewegung reduzieren" oder ohne JS bleibt der statische Hero mit dem sauberen Rohr im Ring. */
(function () {
  "use strict";
  var R = window.ROKA;
  var hero = document.querySelector("[data-hero]");
  if (!hero || !R) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var buehne = hero.querySelector(".hero-buehne");
  var canvas = hero.querySelector(".hero-canvas");
  var weiss = hero.querySelector(".hero-weiss");
  var logo = hero.querySelector(".hero-logo");
  var fenster = hero.querySelector(".ring-fenster");
  var text = hero.querySelector(".hero-text");
  var zeile = hero.querySelector(".hero-zeile");
  var texte = Array.prototype.slice.call(hero.querySelectorAll(".hero-texte p"));
  var kopf = document.querySelector(".kopf");
  var ctx = canvas.getContext("2d");
  var bilder = [], geladen = [], anzahl = 0;
  var geo = null, dpr = 1, w = 0, h = 0, schmutzig = true, istHandy = false;

  /* Abschnitte der Fahrt (Anteil am gepinnten Scrollweg) */
  var ZOOM_ENDE = 0.2, FOLGE_START = 0.14, FOLGE_ENDE = 0.9;

  fetch("assets/frames/frames.json?v=" + R.version.frames)
    .then(function (r) { if (!r.ok) throw new Error("frames.json fehlt"); return r.json(); })
    .then(start)
    .catch(function () { /* ohne Bildfolge bleibt der statische Hero */ });

  function start(cfg) {
    anzahl = cfg.count | 0;
    if (!anzahl) return;
    istHandy = window.innerWidth < 700 || window.innerHeight > window.innerWidth * 1.15;
    var basis = istHandy ? cfg.mobile : cfg.desktop;
    var ext = cfg.ext || ".webp";
    var reihenfolge = [];
    for (var i = 0; i < anzahl; i += 4) reihenfolge.push(i);
    if (reihenfolge.indexOf(anzahl - 1) < 0) reihenfolge.push(anzahl - 1);
    for (var j = 0; j < anzahl; j++) if (reihenfolge.indexOf(j) < 0) reihenfolge.push(j);
    var laufend = 0, pos = 0;
    function naechstes() {
      while (laufend < 6 && pos < reihenfolge.length) {
        (function (idx) {
          laufend++;
          var img = new Image();
          img.decoding = "async";
          img.onload = function () { bilder[idx] = img; geladen[idx] = true; laufend--; schmutzig = true; naechstes(); };
          img.onerror = function () { laufend--; naechstes(); };
          img.src = basis + String(idx + 1).padStart(4, "0") + ext + "?v=" + R.version.frames;
        })(reihenfolge[pos++]);
      }
    }
    naechstes();
    hero.classList.add("hero--fahrt");
    groesse();
    window.addEventListener("resize", function () { groesse(); });
    window.addEventListener("scroll", function () { schmutzig = true; }, { passive: true });
    requestAnimationFrame(schleife);
  }

  function groesse() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var r = buehne.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    /* Ringgeometrie ohne Zoom messen */
    var alt = logo.style.transform;
    logo.style.transform = "none";
    var f = fenster.getBoundingClientRect();
    logo.style.transform = alt;
    geo = { cx: f.left - r.left + f.width / 2, cy: f.top - r.top + f.height / 2, rx: f.width / 2, ry: f.height / 2 };
    schmutzig = true;
  }

  function fortschritt() {
    var r = hero.getBoundingClientRect();
    var weg = r.height - window.innerHeight;
    return weg > 0 ? Math.min(1, Math.max(0, -r.top / weg)) : 0;
  }
  function klemme(v) { return Math.min(1, Math.max(0, v)); }
  function einLaufen(t) { return t * t * t; }

  function naechstGeladen(i, richtung) {
    for (var k = i; k >= 0 && k < anzahl; k += richtung) if (geladen[k]) return k;
    return -1;
  }

  function zeichneBild(img, alpha, mx, my) {
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var s = Math.max(w / iw, h / ih) * 1.04;
    var dw = iw * s, dh = ih * s;
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, (mx - dw / 2) * dpr, (my - dh / 2) * dpr, dw * dpr, dh * dpr);
  }

  function schleife() {
    requestAnimationFrame(schleife);
    if (!schmutzig || !geo) return;
    schmutzig = false;
    var p = fortschritt();
    var z = einLaufen(klemme(p / ZOOM_ENDE));
    var diag = Math.hypot(w, h);
    var smax = (diag * 1.2) / Math.min(geo.rx, geo.ry);
    var s = 1 + z * (smax - 1);

    /* Logo zoomt um die Ringmitte, Text tritt zurück */
    logo.style.transform = s > 1.001 ? "scale(" + s.toFixed(4) + ")" : "";
    logo.style.opacity = s > smax * 0.55 ? "0" : "1";
    text.style.opacity = String(klemme(1 - p / (ZOOM_ENDE * 0.45)));
    text.style.visibility = p > ZOOM_ENDE * 0.5 ? "hidden" : "visible";
    if (zeile) { zeile.style.opacity = text.style.opacity; zeile.style.visibility = text.style.visibility; }

    /* Fenster im Ring wird zum Vollbild */
    var rx = geo.rx * s, ry = geo.ry * s;
    canvas.style.clipPath = rx > diag ? "none" : "ellipse(" + rx.toFixed(1) + "px " + ry.toFixed(1) + "px at " + geo.cx.toFixed(1) + "px " + geo.cy.toFixed(1) + "px)";

    /* Bildfolge */
    var f = klemme((p - FOLGE_START) / (FOLGE_ENDE - FOLGE_START)) * (anzahl - 1);
    var i0 = Math.floor(f);
    var a = naechstGeladen(i0, -1), b = naechstGeladen(Math.min(anzahl - 1, i0 + 1), 1);
    if (a < 0) a = b;
    if (b < 0) b = a;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#16211F";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (a >= 0) {
      var mx = geo.cx + (w / 2 - geo.cx) * z, my = geo.cy + (h / 2 - geo.cy) * z;
      zeichneBild(bilder[a], 1, mx, my);
      if (b !== a && b >= 0) {
        var t = klemme((f - a) / (b - a));
        if (t > 0) zeichneBild(bilder[b], t, mx, my);
      }
      ctx.globalAlpha = 1;
    }

    /* Texte während der Fahrt, am Ende Licht und Planweiß */
    var stufen = [[0.24, 0.44], [0.48, 0.68], [0.72, 0.9]];
    texte.forEach(function (el, k) { var st = stufen[k]; el.classList.toggle("an", !!st && p >= st[0] && p < st[1]); });
    weiss.style.opacity = String(klemme((p - FOLGE_ENDE) / (1 - FOLGE_ENDE)));
    if (kopf) kopf.classList.toggle("kopf--dunkel", p > ZOOM_ENDE * 0.6 && p < 0.95);
  }
})();
