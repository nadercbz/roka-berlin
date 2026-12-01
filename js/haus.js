/* Haus im Schnitt: Berliner Altbau mit Leitungen, 7 Stellen zum Anklicken, jede führt zur Leistung.
   Liegen die Blender Renders in assets/haus/ (haus.webp, haus-m.webp, rohre.webp, rohre-m.webp, hotspots.json)
   und meldet assets/medien.json "haus": true, werden sie genutzt. Sonst zeichnet dieses Skript eine
   schematische Platzhalterzeichnung im Liniennetz-Stil, die automatisch ersetzt wird. */
(function () {
  "use strict";
  var R = window.ROKA;
  if (!R) return;
  var esc = R.esc, ico = R.ico;
  var STELLEN = R.haus.stellen;
  var handy = window.matchMedia("(max-width: 899px)");

  /* ---------- Platzhalterzeichnung ---------- */
  /* Zwei Formate. Alle Leitungen nur 0, 45, 90 Grad. pos = Hotspot in Bildpunkten des Formats. */
  var FORMATE = {
    quer: {
      w: 1600, h: 1000, G: 600, haus: [420, 1060], boden: 720, dach: [180, 110], etage: 84, geschosse: 5,
      strasse: [0, 300], schacht: [340, 380, 790], kanal: [130, 880, 46],
      labels: { strasse: [150, 585], gehweg: [360, 585], hof: [1330, 585], keller: [440, 650] },
      rohre: {
        fallrohr: "M960 140 V740 M1000 237 H960 M1000 321 H960 M1000 405 H960 M1000 489 H960",
        kuechenleitung: "M640 410 H960",
        fettabscheider: "M520 590 V640 M600 680 H650 L730 760",
        hebeanlage: "M760 716 H800 M840 650 V612 H940 L960 632",
        grundleitung: "M960 740 V760 H380",
        revisionsschacht: "M360 600 V780",
        hausanschluss: "M340 770 H250 L165 855"
      },
      objekte: function () {
        return wc(1000, 237) + wc(1000, 321) + wc(1000, 405) + wc(1000, 489) +
          spuele(600, 410) + spuele(500, 590) +
          kasten(470, 640, 130, 60, "Fettabscheider") + kasten(800, 650, 80, 68, "Hebeanlage");
      },
      pos: { fallrohr: [960, 300], kuechenleitung: [760, 410], fettabscheider: [535, 670], hebeanlage: [840, 684], grundleitung: [470, 760], revisionsschacht: [360, 700], hausanschluss: [210, 810] },
      links: { kuechenleitung: 1, fettabscheider: 1, revisionsschacht: 1 }
    },
    hoch: {
      w: 900, h: 1350, G: 860, haus: [230, 860], boden: 1020, dach: [360, 290], etage: 100, geschosse: 5,
      strasse: [0, 140], schacht: [160, 200, 1080], kanal: [60, 1170, 40],
      labels: { strasse: [70, 845], gehweg: [180, 845], hof: null, keller: [250, 900] },
      rohre: {
        fallrohr: "M760 300 V1040 M800 410 H760 M800 510 H760 M800 610 H760 M800 710 H760",
        kuechenleitung: "M450 640 H760",
        fettabscheider: "M330 850 V900 M420 960 H470 L570 1060",
        hebeanlage: "M600 1018 H620 M645 930 V890 H740 L760 910",
        grundleitung: "M760 1040 V1060 H200",
        revisionsschacht: "M180 860 V1080",
        hausanschluss: "M160 1070 H125 L84 1111"
      },
      objekte: function () {
        return wc(800, 410) + wc(800, 510) + wc(800, 610) + wc(800, 710) +
          spuele(410, 640) + spuele(310, 850) +
          kasten(270, 900, 150, 80, "Fettabscheider") + kasten(620, 930, 70, 88, "Hebeanlage");
      },
      pos: { fallrohr: [760, 420], kuechenleitung: [580, 640], fettabscheider: [345, 940], hebeanlage: [655, 975], grundleitung: [470, 1060], revisionsschacht: [180, 960], hausanschluss: [100, 1092] },
      links: {}
    }
  };
  function wc(x, y) { return '<path class="pz-objekt" d="M' + x + " " + (y - 26) + "h14v18h-14z M" + (x - 4) + " " + (y - 8) + 'h26v6a10 10 0 0 1-10 10h-6l2 8"/>'; }
  function spuele(x, y) { return '<path class="pz-objekt" d="M' + (x - 22) + " " + (y - 16) + "h44v8a8 8 0 0 1-8 8h-28a8 8 0 0 1-8-8z M" + (x + 10) + " " + (y - 16) + "v-14h8\"/>"; }
  function kasten(x, y, bw, bh, t) { return '<rect class="pz-objekt" x="' + x + '" y="' + y + '" width="' + bw + '" height="' + bh + '"/>'; }

  function zeichne(name) {
    var c = FORMATE[name], H0 = c.haus[0], H1 = c.haus[1];
    var s = '<svg class="haus-' + name + '" viewBox="0 0 ' + c.w + " " + c.h + '" role="img" aria-label="Schematische Zeichnung: Berliner Altbau im Schnitt mit Fallrohr, Küchenleitung, Fettabscheider, Hebeanlage, Grundleitung, Revisionsschacht und Hausanschluss zum Straßenkanal">';
    /* Erdreich mit Planraster */
    s += '<defs><pattern id="pz-raster-' + name + '" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#CDD8D5" stroke-width="1"/></pattern></defs>';
    s += '<rect class="pz-boden" x="0" y="' + c.G + '" width="' + c.w + '" height="' + (c.h - c.G) + '"/>';
    s += '<rect x="0" y="' + c.G + '" width="' + c.w + '" height="' + (c.h - c.G) + '" fill="url(#pz-raster-' + name + ')"/>';
    /* Keller */
    s += '<rect class="pz-haus" x="' + H0 + '" y="' + c.G + '" width="' + (H1 - H0) + '" height="' + (c.boden - c.G) + '"/>';
    /* Geschosse */
    var oben = c.G - c.etage * c.geschosse;
    s += '<rect class="pz-haus" x="' + H0 + '" y="' + oben + '" width="' + (H1 - H0) + '" height="' + (c.G - oben) + '"/>';
    var namen = ["EG Restaurant", "1. OG", "2. OG", "3. OG", "4. OG"];
    for (var g = 0; g < c.geschosse; g++) {
      var y = c.G - c.etage * g;
      if (g > 0) s += '<line class="pz-decke" x1="' + H0 + '" x2="' + H1 + '" y1="' + y + '" y2="' + y + '"/>';
      s += '<text class="pz-text" x="' + (H0 + 14) + '" y="' + (y - c.etage + 26) + '">' + namen[g] + "</text>";
    }
    /* Dach im 45 Grad Winkel */
    var d = c.dach[0] - c.dach[1];
    s += '<path class="pz-haus" d="M' + H0 + " " + oben + "L" + (H0 + d) + " " + c.dach[1] + "H" + (H1 - d) + "L" + H1 + " " + oben + 'Z"/>';
    /* Gelände und Straße */
    s += '<line class="pz-gelaende" x1="0" x2="' + c.w + '" y1="' + c.G + '" y2="' + c.G + '"/>';
    s += '<circle class="pz-kanal" cx="' + c.kanal[0] + '" cy="' + c.kanal[1] + '" r="' + c.kanal[2] + '"/>';
    s += '<text class="pz-text pz-text--gross" x="' + c.kanal[0] + '" y="' + (c.kanal[1] + c.kanal[2] + 26) + '" text-anchor="middle">Straßenkanal</text>';
    /* Revisionsschacht */
    s += '<rect class="pz-objekt" x="' + c.schacht[0] + '" y="' + c.G + '" width="' + (c.schacht[1] - c.schacht[0]) + '" height="' + (c.schacht[2] - c.G) + '"/>';
    var L = c.labels;
    s += '<text class="pz-text pz-text--gross" x="' + L.strasse[0] + '" y="' + L.strasse[1] + '" text-anchor="middle">Straße</text>';
    s += '<text class="pz-text" x="' + L.gehweg[0] + '" y="' + L.gehweg[1] + '" text-anchor="middle">Gehweg</text>';
    if (L.hof) s += '<text class="pz-text pz-text--gross" x="' + L.hof[0] + '" y="' + L.hof[1] + '" text-anchor="middle">Hof</text>';
    s += '<text class="pz-text" x="' + L.keller[0] + '" y="' + L.keller[1] + '">Keller</text>';
    s += c.objekte();
    /* Leitungen: gestrichelt, die gewählte durchgezogen grün mit Schacht Kontur */
    Object.keys(c.rohre).forEach(function (id) {
      var p = c.rohre[id];
      s += '<g class="pz-leitung" data-id="' + id + '"><path class="pz-rohr" d="' + p + '"/><path class="pz-rohr-kontur" d="' + p + '"/><path class="pz-rohr-voll" d="' + p + '"/></g>';
    });
    s += "</svg>";
    return s;
  }

  /* ---------- hotspots.json der Renders vereinheitlichen ---------- */
  /* Nimmt viele Formen an: {desktop:{id:{x,y}}, mobile:{...}}, [{id,x,y,format}], {id:{quer:[x,y],hoch:[x,y]}} usw.
     Werte über 1 gelten als Pixel und werden durch die Bildgröße geteilt. */
  function vereinheitlichen(json) {
    var aus = { quer: {}, hoch: {} };
    var ids = STELLEN.map(function (s) { return s.id; });
    var ALIAS = { kueche: "kuechenleitung", kuechenablauf: "kuechenleitung", grund: "grundleitung", schacht: "revisionsschacht", hebe: "hebeanlage", fett: "fettabscheider", anschluss: "hausanschluss", strassenkanal: "hausanschluss" };
    function idAus(k) { if (!k) return null; k = String(k).toLowerCase(); if (ids.indexOf(k) >= 0) return k; return ALIAS[k] || null; }
    function formatAus(k) {
      k = String(k).toLowerCase();
      if (/hoch|mobil|mobile|portrait|tall|1200|_m$|-m$/.test(k)) return "hoch";
      if (/quer|desk|land|wide|beauty|2560|breit/.test(k)) return "quer";
      return null;
    }
    function punkt(v) {
      if (Array.isArray(v) && v.length >= 2 && typeof v[0] === "number") return [v[0], v[1]];
      if (v && typeof v === "object" && typeof v.x === "number" && typeof v.y === "number") return [v.x, v.y];
      return null;
    }
    function lauf(v, id, fmt) {
      if (v && typeof v === "object" && !Array.isArray(v)) {
        id = idAus(v.id || v.name || v.key) || id;
        fmt = formatAus(v.format || v.fmt || "") || fmt;
      }
      var p = punkt(v);
      if (p && id) {
        var ziele = fmt ? [fmt] : ["quer", "hoch"];
        ziele.forEach(function (f) {
          var gw = f === "quer" ? 2560 : 1200, gh = f === "quer" ? 1600 : 1800;
          aus[f][id] = [p[0] > 1 ? p[0] / gw : p[0], p[1] > 1 ? p[1] / gh : p[1]];
        });
        return;
      }
      if (Array.isArray(v)) { v.forEach(function (x) { lauf(x, id, fmt); }); return; }
      if (v && typeof v === "object") {
        Object.keys(v).forEach(function (k) { lauf(v[k], idAus(k) || id, formatAus(k) || fmt); });
      }
    }
    lauf(json, null, null);
    return aus;
  }

  /* ---------- Komponente ---------- */
  document.querySelectorAll("[data-haus]").forEach(function (box, nr) {
    var bild = box.querySelector(".haus-bild");
    var liste = box.querySelector(".stellen ul");
    var fokus = box.getAttribute("data-fokus");
    var pos = { quer: {}, hoch: {} }, echt = false, aktiv = null, zuletzt = null;
    var panelId = "haus-panel-" + nr;
    var M = {};

    R.medien().then(function (m) {
      M = m || {};
      if (m.haus) {
        return fetch("assets/haus/hotspots.json?v=" + R.version.medien).then(function (r) { return r.json(); }).then(function (j) {
          echt = true; pos = vereinheitlichen(j); aufbauEcht(m);
        }).catch(aufbauPlatzhalter);
      }
      aufbauPlatzhalter();
    });

    function aufbauPlatzhalter() {
      bild.innerHTML = zeichne("quer") + zeichne("hoch");
      bild.classList.add("hat-hoch");
      ["quer", "hoch"].forEach(function (f) {
        var c = FORMATE[f];
        Object.keys(c.pos).forEach(function (id) { pos[f][id] = [c.pos[id][0] / c.w, c.pos[id][1] / c.h]; });
      });
      var legende = box.querySelector(".haus-legende");
      if (legende) legende.hidden = false;
      fertig();
    }
    function aufbauEcht(m) {
      var v = "?v=" + R.version.medien;
      var alt = "Berliner Altbau im Schnitt mit Leitungen vom Dach bis zum Straßenkanal";
      bild.innerHTML = '<img class="haus-quer" src="assets/haus/haus.webp' + v + '" alt="' + alt + '" width="2560" height="1600" loading="lazy" decoding="async">' +
        (m.hausHoch ? '<img class="haus-hoch" src="assets/haus/haus-m.webp' + v + '" alt="' + alt + '" width="1200" height="1800" loading="lazy" decoding="async">' : "") +
        (m.hausRohre ? '<div class="haus-rohre"></div>' : "");
      if (m.hausHoch) bild.classList.add("hat-hoch");
      bild.classList.add("echt");
      bild.dataset.rohre = m.hausRohre ? "1" : "";
      bild.dataset.rohreHoch = m.hausRohreHoch ? "1" : "";
      if (!Object.keys(pos.hoch).length) pos.hoch = pos.quer;
      if (!Object.keys(pos.quer).length) pos.quer = pos.hoch;
      fertig();
    }

    function format() { return handy.matches && bild.classList.contains("hat-hoch") ? "hoch" : "quer"; }

    function fertig() {
      /* Hotspots, Verbinder, Panel */
      var html = '<svg class="haus-leader" aria-hidden="true"></svg><svg class="haus-verbinder" aria-hidden="true"><path pathLength="1"/></svg>';
      STELLEN.forEach(function (s) {
        html += '<button type="button" class="hotspot" data-id="' + s.id + '" aria-expanded="false" aria-controls="' + panelId + '" aria-label="' + esc(s.titel) + '">' +
          '<span aria-hidden="true"></span><em class="hotspot-name" aria-hidden="true">' + esc(s.titel.replace(" unter dem Restaurant", "").replace(" im Keller", "").replace(" zum Straßenkanal", "")) + "</em></button>";
      });
      if (echt && kameraFormat()) html = '<canvas class="haus-fahrt" aria-hidden="true" hidden></canvas>' + html;
      bild.insertAdjacentHTML("beforeend", html);
      var panel = document.createElement("div");
      panel.className = "haus-panel"; panel.id = panelId; panel.hidden = true;
      panel.setAttribute("role", "region"); panel.setAttribute("aria-labelledby", panelId + "-t");
      box.querySelector(".haus-buehne").appendChild(panel);
      var ansage = document.createElement("p");
      ansage.className = "vh"; ansage.setAttribute("aria-live", "polite");
      box.appendChild(ansage);
      var abd = document.createElement("div");
      abd.className = "abdunkler abdunkler--sheet"; abd.hidden = true;
      document.body.appendChild(abd);

      if (liste) {
        liste.innerHTML = STELLEN.map(function (s) {
          return '<li><button type="button" data-id="' + s.id + '" aria-pressed="false"><span class="station" aria-hidden="true"></span>' + esc(s.titel) + "</button></li>";
        }).join("");
      }
      platzieren();
      handy.addEventListener("change", platzieren);
      var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(platzieren, 80); });
      bild.querySelectorAll("img").forEach(function (im) { if (!im.complete) im.addEventListener("load", platzieren); });

      bild.addEventListener("click", function (e) {
        var b = e.target.closest(".hotspot"); if (!b) return;
        var id = b.getAttribute("data-id");
        if (kameraKann(id) || K.zustand !== "uebersicht") { if (K.id === id && K.zustand === "detail") kameraZurueck(); else kameraZu(id, b); return; }
        if (aktiv === id) schliessen(); else oeffnen(id, b);
      });
      if (liste) liste.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-id]"); if (!b) return;
        var id = b.getAttribute("data-id");
        if (kameraKann(id) || K.zustand !== "uebersicht") { kameraZu(id, b); return; }
        oeffnen(id, b);
      });
      panel.addEventListener("click", function (e) { if (e.target.closest(".schliessen, [data-uebersicht]")) { if (K.zustand !== "uebersicht") kameraZurueck(); else schliessen(); } });
      abd.addEventListener("click", function () { if (K.zustand !== "uebersicht") kameraZurueck(); else schliessen(); });
      document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        if (K.zustand !== "uebersicht") kameraZurueck(); else if (aktiv) schliessen();
      });
      /* Bilder einer Fahrt erst bei Hover oder Fokus vorladen, nie beim Seitenstart */
      ["pointerenter", "focusin"].forEach(function (ev) {
        bild.addEventListener(ev, function (e) {
          var b = e.target.closest && e.target.closest(".hotspot");
          if (b && kameraKann(b.getAttribute("data-id"))) datenLaden().then(function () { laden(b.getAttribute("data-id")); }).catch(function () {});
        }, true);
      });
      if (liste) liste.addEventListener("pointerenter", function (e) {
        var b = e.target.closest && e.target.closest("button[data-id]");
        if (b && kameraKann(b.getAttribute("data-id"))) datenLaden().then(function () { laden(b.getAttribute("data-id")); }).catch(function () {});
      }, true);
      /* Bottom Sheet: nach unten wischen schließt */
      var startY = null;
      panel.addEventListener("touchstart", function (e) { startY = e.touches[0].clientY; }, { passive: true });
      panel.addEventListener("touchend", function (e) { if (startY !== null && e.changedTouches[0].clientY - startY > 60 && panel.scrollTop <= 0) schliessen(); startY = null; });

      if (fokus) markieren(fokus);

      /* Hotspots in Pixeln setzen. Liegen Punkte enger als eine Trefferfläche (48 px), werden die Knöpfe
         auseinandergeschoben und eine Führungslinie (0, 45, 90 Grad) zeigt auf die echte Stelle. */
      function platzieren() {
        if (typeof K !== "undefined" && K.zustand !== "uebersicht") return;
        var f = format(), bw = bild.clientWidth, bh = bild.clientHeight;
        if (!bw) return;
        var knoepfe = Array.prototype.slice.call(bild.querySelectorAll(".hotspot"));
        var punkte = [];
        knoepfe.forEach(function (b, i) {
          var p = pos[f][b.getAttribute("data-id")];
          if (!p) { b.hidden = true; return; }
          b.hidden = false;
          punkte.push({ b: b, ax: p[0] * bw, ay: p[1] * bh, x: p[0] * bw, y: p[1] * bh, i: i });
        });
        var D = 52;
        for (var runde = 0; runde < 120; runde++) {
          for (var i = 0; i < punkte.length; i++) for (var j = i + 1; j < punkte.length; j++) {
            var A = punkte[i], B = punkte[j], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
            if (d < D) {
              if (d < 0.5) { dx = Math.cos(i + j); dy = Math.sin(i + j); d = 1; }
              var k = (D - d) / 2 / d;
              A.x -= dx * k; A.y -= dy * k; B.x += dx * k; B.y += dy * k;
            }
          }
          punkte.forEach(function (P) {
            P.x += (P.ax - P.x) * 0.02; P.y += (P.ay - P.y) * 0.02;
            P.x = Math.min(bw - 26, Math.max(26, P.x)); P.y = Math.min(bh - 26, Math.max(26, P.y));
          });
        }
        var leader = "";
        punkte.forEach(function (P) {
          P.b.style.left = P.x.toFixed(1) + "px"; P.b.style.top = P.y.toFixed(1) + "px";
          P.b.dataset.x = P.x; P.b.dataset.y = P.y;
          var links = !echt && FORMATE[f].links[P.b.getAttribute("data-id")];
          P.b.classList.toggle("hotspot--links", !!links || (echt && P.x > bw * 0.82));
          if (Math.hypot(P.x - P.ax, P.y - P.ay) > 8) {
            var dx = P.x - P.ax, dy = P.y - P.ay, dd = Math.min(Math.abs(dx), Math.abs(dy));
            var mx = P.ax + Math.sign(dx) * dd, my = P.ay + Math.sign(dy) * dd;
            leader += '<path d="M' + P.ax.toFixed(1) + " " + P.ay.toFixed(1) + "L" + mx.toFixed(1) + " " + my.toFixed(1) + "L" + P.x.toFixed(1) + " " + P.y.toFixed(1) + '"/>' +
              '<circle cx="' + P.ax.toFixed(1) + '" cy="' + P.ay.toFixed(1) + '" r="5"/>';
          }
        });
        var svg = bild.querySelector(".haus-leader");
        svg.setAttribute("viewBox", "0 0 " + bw + " " + bh);
        svg.innerHTML = leader;
        var r = bild.querySelector(".haus-rohre");
        if (r) {
          var hoch = f === "hoch" && bild.dataset.rohreHoch;
          r.dataset.url = "url(assets/haus/" + (hoch ? "rohre-m.webp" : "rohre.webp") + "?v=" + R.version.medien + ")";
          maskeSetzen();
        }
        if (aktiv) verbinden();
      }

      function maskeSetzen() {
        var r = bild.querySelector(".haus-rohre"); if (!r) return;
        var p = aktiv && pos[format()][aktiv];
        var spot = p ? "radial-gradient(circle at " + (p[0] * 100) + "% " + (p[1] * 100) + "%, #fff 0 12%, transparent 20%)" : "linear-gradient(#fff, #fff)";
        r.style.maskImage = r.dataset.url + ", " + spot;
        r.style.webkitMaskImage = r.dataset.url + ", " + spot;
        r.style.maskComposite = "intersect";
        r.style.webkitMaskComposite = "source-in";
        r.style.maskMode = "luminance, luminance";
        r.classList.toggle("an", !!aktiv);
      }

      function markieren(id) {
        bild.querySelectorAll(".pz-leitung").forEach(function (g) { g.classList.toggle("an", g.getAttribute("data-id") === id); });
        if (liste) liste.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-id") === id)); });
      }

      function oeffnen(id, ausloeser) {
        var s = STELLEN.filter(function (x) { return x.id === id; })[0]; if (!s) return;
        aktiv = id; zuletzt = ausloeser;
        bild.querySelectorAll(".hotspot").forEach(function (b) { b.setAttribute("aria-expanded", String(b.getAttribute("data-id") === id)); });
        markieren(id);
        maskeSetzen();
        panel.innerHTML = '<button type="button" class="schliessen" aria-label="Schließen">' + ico("nicht") + "</button>" +
          '<h3 id="' + panelId + '-t" tabindex="-1">' + esc(s.titel) + "</h3><p>" + esc(s.text) + "</p>" +
          '<a class="knopf knopf--zweit knopf--klein" href="' + s.ziel + '">' + esc(s.link) + "</a>";
        panel.hidden = false;
        if (handy.matches) { abd.hidden = false; }
        verbinden();
        panel.querySelector("h3").focus({ preventScroll: !handy.matches });
      }

      function schliessen() {
        aktiv = null;
        panel.hidden = true; abd.hidden = true;
        bild.querySelectorAll(".hotspot").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
        markieren(fokus || null);
        maskeSetzen();
        var pfad = bild.querySelector(".haus-verbinder path"); pfad.classList.remove("an"); pfad.setAttribute("d", "");
        if (zuletzt) zuletzt.focus();
      }


      /* ---------- Kamerafahrten zu den Stellen ----------
         Daten: assets/haus/fahrten.json (Blender Agent). Pro Stelle 54 Bilder bei 24 fps, Bild 0 deckungsgleich mit haus.webp,
         am Ende ein scharfes Endbild. Nur Stellen, die medien.json als vollständig meldet, fahren, alle anderen verhalten sich wie bisher. */
      var K = { zustand: "uebersicht", id: null, wunsch: null, daten: null, laden: null, cache: {}, token: 0, fmt: null };
      var leinwand = bild.querySelector(".haus-fahrt");
      var lctx = leinwand ? leinwand.getContext("2d") : null;
      var ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      var T = null, dpr = 1, bw = 0, bh = 0;

      function kameraFormat() {
        var f = M.fahrten || {};
        if (handy.matches && f.hoch && f.hoch.length) return "hoch";
        return f.quer && f.quer.length ? "quer" : (f.hoch && f.hoch.length ? "hoch" : null);
      }
      function kameraKann(id) {
        if (!echt || !leinwand) return false;
        var f = kameraFormat();
        return !!(f && M.fahrten[f].indexOf(id) >= 0);
      }
      function datenLaden() {
        if (!K.laden) {
          K.laden = fetch("assets/haus/fahrten.json?v=" + R.version.medien)
            .then(function (r) { if (!r.ok) throw new Error("fahrten.json fehlt"); return r.json(); })
            .then(function (j) { K.daten = j; return j; });
          K.laden.catch(function () { K.laden = null; });
        }
        return K.laden;
      }
      function fahrtInfo(id) {
        var fmt = kameraFormat(), f = K.daten && K.daten.formate && K.daten.formate[fmt];
        if (!f || !f.stellen || !f.stellen[id]) return null;
        return { fmt: fmt, st: f.stellen[id], gross: f.fahrt_aufloesung || [1600, 1000], endeGross: f.ende_aufloesung || [2560, 1600] };
      }
      function url(rel) { return "assets/haus/" + rel + "?v=" + R.version.medien; }
      function pad(i) { return String(i).padStart(4, "0"); }

      /* Alle Bilder einer Fahrt laden. Fortschritt läuft im Ring des Hotspots. */
      function laden(id, fortschritt) {
        var info = fahrtInfo(id); if (!info) return Promise.reject(new Error("keine Fahrt"));
        var c = K.cache[id];
        if (!c) {
          var n = ruhig ? 0 : (info.st.bilder || K.daten.bilder || 54);
          c = K.cache[id] = { bilder: new Array(n), ende: null, fertig: 0, n: n + 1, hoerer: [] };
          c.promise = new Promise(function (ok) {
            function eins() {
              c.fertig++;
              c.hoerer.forEach(function (h) { h(c.fertig / c.n); });
              if (c.fertig >= c.n) ok(c);
            }
            function holen(src, setzen) {
              var im = new Image(); im.decoding = "async";
              im.onload = function () { setzen(im); eins(); };
              im.onerror = eins;
              im.src = src;
            }
            holen(url(info.st.ende), function (im) { c.ende = im; });
            for (var i = 0; i < n; i++) (function (i) { holen(url(info.st.muster.replace("{i:04d}", pad(i))), function (im) { c.bilder[i] = im; }); })(i);
          });
        }
        if (fortschritt) { c.hoerer.push(fortschritt); fortschritt(c.fertig / c.n); }
        return c.promise;
      }

      function masse() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        bw = bild.clientWidth; bh = bild.clientHeight;
        var w = Math.round(bw * dpr), h = Math.round(bh * dpr);
        if (leinwand.width !== w || leinwand.height !== h) { leinwand.width = w; leinwand.height = h; }
      }
      /* Bild füllend einpassen, auf dem Handy auf das Ziel zentriert */
      function trafo(fw, fh, tx) {
        var sk = Math.max(bw / fw, bh / fh), dw = fw * sk, dh = fh * sk;
        var ox = (bw - dw) / 2, oy = (bh - dh) / 2;
        if (dw > bw + 1 && tx != null) ox = Math.min(0, Math.max(bw - dw, bw / 2 - tx * dw));
        return { dw: dw, dh: dh, ox: ox, oy: oy };
      }
      function punkte(i) {
        var fr = K.daten.formate[K.fmt].stellen[K.id].frames;
        var f = fr[Math.max(0, Math.min(fr.length - 1, i))] || {};
        var pk = f.punkte || {}, a = pk[K.id];
        /* Liegt die gewählte Stelle in der zweiten Fahrthälfte am Rand oder außerhalb, zeigt der Punkt auf das Blickziel der Kamera */
        var amRand = !a || !a.sichtbar || a.x < 0.06 || a.x > 0.94 || a.y < 0.08 || a.y > 0.92;
        if (amRand && f.ziel && i >= fr.length / 2) {
          pk = Object.assign({}, pk); pk[K.id] = { x: f.ziel.x, y: f.ziel.y, sichtbar: true };
        }
        return pk;
      }
      function trafoFuer(i) {
        var info = fahrtInfo(K.id), z = punkte(i)[K.id];
        return trafo(info.gross[0], info.gross[1], z ? Math.min(1, Math.max(0, z.x)) : 0.5);
      }
      function zeichne(i, endeAlpha) {
        var c = K.cache[K.id]; if (!c || !fahrtInfo(K.id)) return;
        masse();
        var t = trafoFuer(i);
        var im = c.bilder[i];
        for (var k = i; k >= 0 && !im; k--) im = c.bilder[k];
        lctx.setTransform(1, 0, 0, 1, 0, 0);
        lctx.clearRect(0, 0, leinwand.width, leinwand.height);
        lctx.globalAlpha = 1;
        if (im) lctx.drawImage(im, t.ox * dpr, t.oy * dpr, t.dw * dpr, t.dh * dpr);
        if (endeAlpha > 0 && c.ende) { lctx.globalAlpha = endeAlpha; lctx.drawImage(c.ende, t.ox * dpr, t.oy * dpr, t.dw * dpr, t.dh * dpr); lctx.globalAlpha = 1; }
        punkteSetzen(punkte(i), t);
      }
      /* Hotspots fahren mit, unsichtbare (verdeckt oder außerhalb) werden ausgeblendet */
      function punkteSetzen(pk, t) {
        bild.querySelectorAll(".hotspot").forEach(function (b) {
          var p = pk[b.getAttribute("data-id")];
          var x = p ? t.ox + p.x * t.dw : -1, y = p ? t.oy + p.y * t.dh : -1;
          var zeigen = !!(p && p.sichtbar && x > 20 && y > 20 && x < bw - 20 && y < bh - 20);
          b.classList.toggle("aus", !zeigen);
          if (zeigen) { b.style.left = x.toFixed(1) + "px"; b.style.top = y.toFixed(1) + "px"; b.dataset.x = x; b.dataset.y = y; }
        });
      }

      /* Bildfolge abspielen, von Bild a nach b, Bilder pro Sekunde fps */
      function spielen(a, b, fps, fertigCb, endeAb) {
        var meins = ++K.token, t0 = null, n = Math.abs(b - a), r = b >= a ? 1 : -1;
        function schritt(t) {
          if (meins !== K.token) return;
          if (t0 === null) t0 = t;
          var k = Math.min(n, Math.floor((t - t0) / 1000 * fps));
          var i = a + r * k;
          K.letztesBild = i;
          zeichne(i, endeAb != null ? endeAb(i) : 0);
          if (k < n) requestAnimationFrame(schritt); else fertigCb();
        }
        requestAnimationFrame(schritt);
      }
      function blende(dauer, cb, schrittCb) {
        var meins = ++K.token, t0 = null;
        function s(t) {
          if (meins !== K.token) return;
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / dauer);
          schrittCb(p);
          if (p < 1) requestAnimationFrame(s); else cb();
        }
        requestAnimationFrame(s);
      }
      function titel(id) { var s = STELLEN.filter(function (x) { return x.id === id; })[0]; return s ? s.titel : id; }

      function kameraZu(id, ausloeser) {
        if (ausloeser) zuletzt = ausloeser;
        if (!kameraKann(id)) {
          if (K.zustand === "detail") { K.wunsch = { offen: id }; rueck(); return; }
          if (K.zustand === "uebersicht") oeffnen(id, ausloeser);
          return;
        }
        if (K.zustand === "faehrt") { K.wunsch = id; return; }
        if (K.zustand === "detail") { if (K.id === id) return; K.wunsch = id; rueck(); return; }
        hin(id);
      }
      function kameraZurueck() {
        if (K.zustand === "faehrt") { K.wunsch = "uebersicht"; return; }
        if (K.zustand === "detail") { K.wunsch = null; rueck(); }
      }

      function hin(id) {
        K.zustand = "faehrt"; K.id = id; K.wunsch = null;
        aktiv = id;
        var knopf = bild.querySelector('.hotspot[data-id="' + id + '"]');
        bild.querySelectorAll(".hotspot").forEach(function (b) { b.setAttribute("aria-expanded", String(b === knopf)); });
        markieren(id);
        panel.hidden = true; abd.hidden = true;
        var pfad = bild.querySelector(".haus-verbinder path"); pfad.setAttribute("d", ""); pfad.classList.remove("an");
        ansage.textContent = "Kamera fährt zu " + titel(id) + ".";
        /* Bühne in den Blick holen, wenn die Fahrt aus der Liste unter dem Bild startet */
        var r = bild.getBoundingClientRect(), kh = (document.querySelector(".kopf") || {}).offsetHeight || 0;
        if (r.top < kh || r.bottom > window.innerHeight) window.scrollTo({ top: window.scrollY + r.top - kh - 12, behavior: ruhig ? "auto" : "smooth" });
        datenLaden().then(function () {
          K.fmt = fahrtInfo(id).fmt;
          if (knopf) knopf.classList.add("laedt");
          return laden(id, function (p) { if (knopf) knopf.style.setProperty("--lade", p.toFixed(3)); });
        }).then(function (c) {
          if (knopf) { knopf.classList.remove("laedt"); knopf.style.removeProperty("--lade"); }
          masse();
          leinwand.hidden = false;
          bild.classList.add("faehrt");
          var last = (fahrtInfo(id).st.bilder || 54) - 1;
          if (ruhig || !c.bilder.length) {
            /* Bewegung reduzieren: direkt auf das Endbild überblenden */
            K.letztesBild = last;
            leinwand.style.opacity = "0"; zeichne(last, 1);
            blende(140, detail, function (p) { leinwand.style.opacity = String(p); });
            return;
          }
          leinwand.style.opacity = "0";
          K.letztesBild = 0; zeichne(0, 0);
          /* Auf dem Handy mit Querfahrt erst weich vom Hochformat in die Fahrt blenden */
          blende(handy.matches && K.fmt === "quer" ? 220 : 60, function () {
            if (K.wunsch === "uebersicht") { uebersicht(); return; }
            spielen(0, last, 24, function () {
              blende(300, detail, function (p) { zeichne(last, p); });
            });
          }, function (p) { leinwand.style.opacity = String(p); });
        }).catch(function () {
          /* Fahrt nicht verfügbar: wie bisher Infokarte über der Übersicht */
          if (knopf) { knopf.classList.remove("laedt"); knopf.style.removeProperty("--lade"); }
          K.zustand = "uebersicht"; K.id = null;
          oeffnen(id, zuletzt);
        });
      }

      function detail() {
        K.zustand = "detail";
        bild.classList.remove("faehrt"); bild.classList.add("detail");
        var s = STELLEN.filter(function (x) { return x.id === K.id; })[0];
        panel.innerHTML = '<button type="button" class="schliessen" aria-label="Zurück zur Übersicht">' + ico("nicht") + "</button>" +
          '<h3 id="' + panelId + '-t" tabindex="-1">' + esc(s.titel) + "</h3><p>" + esc(s.text) + "</p>" +
          '<div class="knopf-reihe"><a class="knopf knopf--zweit knopf--klein" href="' + s.ziel + '">' + esc(s.link) + "</a>" +
          '<button type="button" class="knopf knopf--klein knopf--schacht" data-uebersicht>Zurück zur Übersicht</button></div>';
        panel.hidden = false;
        verbinden();
        ansage.textContent = s.titel + ". " + "Infokarte geöffnet.";
        panel.querySelector("h3").focus({ preventScroll: true });
        if (K.wunsch) rueck();
      }

      function rueck() {
        var last = K.letztesBild || 0;
        K.zustand = "faehrt";
        panel.hidden = true; abd.hidden = true;
        var pfad = bild.querySelector(".haus-verbinder path"); pfad.setAttribute("d", ""); pfad.classList.remove("an");
        bild.classList.remove("detail"); bild.classList.add("faehrt");
        ansage.textContent = "Kamera fährt zurück zur Übersicht.";
        var c = K.cache[K.id];
        if (ruhig || !c || !c.bilder.length) {
          blende(140, uebersicht, function (p) { leinwand.style.opacity = String(1 - p); });
          return;
        }
        blende(150, function () {
          spielen(last, 0, 48, function () {
            blende(handy.matches && K.fmt === "quer" ? 200 : 60, uebersicht, function (p) { leinwand.style.opacity = String(1 - p); });
          });
        }, function (p) { zeichne(last, 1 - p); });
      }

      function uebersicht() {
        var vorher = K.id;
        K.zustand = "uebersicht"; K.id = null; aktiv = null;
        leinwand.hidden = true; leinwand.style.opacity = "";
        bild.classList.remove("faehrt", "detail");
        bild.querySelectorAll(".hotspot").forEach(function (b) { b.classList.remove("aus"); b.setAttribute("aria-expanded", "false"); });
        markieren(fokus || null);
        platzieren();
        var w = K.wunsch; K.wunsch = null;
        if (w && typeof w === "object" && w.offen) { oeffnen(w.offen, zuletzt); return; }
        if (w && w !== "uebersicht" && w !== vorher) { hin(w); return; }
        ansage.textContent = "Übersicht.";
        if (zuletzt && document.body.contains(zuletzt)) zuletzt.focus({ preventScroll: true });
      }

      /* Größe ändern: Detailansicht neu zeichnen */
      window.addEventListener("resize", function () {
        if (K.zustand === "detail") { zeichne(K.letztesBild || 0, 1); verbinden(); }
      });

      /* Panel neben den Hotspot setzen, Verbindungslinie im 45 Grad Winkel */
      function verbinden() {
        var pfad = bild.querySelector(".haus-verbinder path");
        if (handy.matches || !aktiv) { pfad.setAttribute("d", ""); panel.style.left = panel.style.top = ""; return; }
        var knopf = bild.querySelector('.hotspot[data-id="' + aktiv + '"]'); if (!knopf) return;
        var ohneLinie = knopf.classList.contains("aus");
        var bw = bild.clientWidth, bh = bild.clientHeight;
        var hx = +knopf.dataset.x, hy = +knopf.dataset.y;
        var pw = panel.offsetWidth, ph = panel.offsetHeight, px, py, rechts;
        if (echt) {
          /* Das Haus steht rechts im Render, links ist freie Fläche für das Panel */
          rechts = false;
          px = Math.max(12, bw * 0.03); py = Math.max(12, bh * 0.06);
          if (px + pw > hx - 60) { px = Math.max(12, hx - 60 - pw); }
        } else {
          rechts = hx / bw < 0.55;
          px = rechts ? Math.min(bw - pw - 12, hx + 90) : Math.max(12, hx - 90 - pw);
          py = Math.min(bh - ph - 12, Math.max(12, hy - 120));
        }
        panel.style.left = px + "px"; panel.style.top = py + "px";
        var ex = rechts ? px : px + pw;
        var ey = Math.min(py + ph - 24, Math.max(py + 28, hy));
        var dx = ex - hx, dy = ey - hy;
        var d = Math.max(0, Math.min(Math.abs(dx) - 24, Math.abs(dy)));
        var sx = hx + Math.sign(dx) * 22;
        var mx = sx + Math.sign(dx) * d, my = hy + Math.sign(dy) * d;
        if (ohneLinie) { pfad.setAttribute("d", ""); return; }
        pfad.setAttribute("d", "M" + sx + " " + hy + "L" + mx + " " + my + "L" + ex + " " + my + (Math.abs(my - ey) > 1 ? "L" + ex + " " + ey : ""));
        pfad.classList.remove("an"); void pfad.getBoundingClientRect(); pfad.classList.add("an");
      }
    }
  });
})();
