/* Kanal-TV-Simulator (kanal-tv-inspektion.html). Nachbau einer Inspektionsoberfläche als Beispielbefahrung:
   Kamerabild im Canvas (Bild aus assets/img, endlose Fahrt durch Überblenden zweier Zoomstufen, Vignette),
   OSD mit Datum, Uhrzeit, Haltung, DN, Material, Neigung, laufender Meterzähler, 5 Schadensmarken zum Anklicken.
   Tasten: Pfeil rechts und links fahren, Leertaste Start und Pause, N nächste Marke, B vorige Marke. */
(function () {
  "use strict";
  var R = window.ROKA;
  var box = document.querySelector("[data-simulator]");
  if (!box || !R) return;
  var S = R.simulator, esc = R.esc, ico = R.ico;
  var bewegungAus = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var bildBox = box.querySelector(".sim-bild");
  var canvas = box.querySelector("canvas");
  var ctx = canvas.getContext("2d");
  var meterEl = box.querySelector("[data-meter]");
  var zeitEl = box.querySelector("[data-osd-zeit]");
  var neigEl = box.querySelector("[data-neigung]");
  var hinweis = box.querySelector(".sim-hinweis");
  var laden = box.querySelector(".sim-laden");
  var haltung = box.querySelector(".haltung");
  var liste = box.querySelector(".prot-liste");
  var detail = box.querySelector(".sim-detail");
  var startKnopf = box.querySelector("[data-start]");
  var ansage = box.querySelector("[data-ansage]");

  var cam = 0, fahrt = 0, auto = false, halteBei = -1, aktiv = -1, gesehen = {}, dpr = 1, w = 0, h = 0, letzte = 0, ende = false;
  var img = new Image();
  img.decoding = "async";
  img.onload = function () { if (laden) laden.hidden = true; groesse(); zeichnen(); };
  img.src = (window.innerWidth < 700 ? "assets/img/rohr-sauber-m.webp" : "assets/img/rohr-sauber.webp") + "?v=" + R.version.medien;

  function fmtM(m) { var s = m.toFixed(2).replace(".", ","); return ("000" + s).slice(-6); }

  /* Haltung als Leitung mit Marken */
  var hHtml = '<div class="haltung-linie"></div><div class="haltung-gefahren"></div>' +
    '<span class="haltung-schacht" style="left:0%"><b>Schacht 1</b></span><span class="haltung-schacht" style="left:100%"><b>Schacht 2</b></span>';
  S.schaeden.forEach(function (s, i) {
    hHtml += '<button type="button" class="haltung-marke" data-i="' + i + '" style="left:' + (s.m / S.laenge * 100).toFixed(2) + '%" aria-label="' + esc(s.kuerzel + " " + s.name + " bei " + fmtM(s.m).replace(/^0+(?=\d)/, "") + " m") + '"></button>';
  });
  hHtml += '<span class="haltung-kamera" aria-hidden="true"></span>';
  haltung.innerHTML = hHtml;
  var gefahren = haltung.querySelector(".haltung-gefahren"), kamera = haltung.querySelector(".haltung-kamera");

  liste.innerHTML = S.schaeden.map(function (s, i) {
    return '<li><button type="button" data-i="' + i + '"><span>' + fmtM(s.m) + ' m</span><b>' + esc(s.kuerzel) + "</b><span>" + esc(s.kurz) + "</span></button></li>";
  }).join("");

  /* Marken im Kamerabild (DOM, damit klick- und fokussierbar) */
  var marken = S.schaeden.map(function (s, i) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "sim-marke"; b.hidden = true; b.setAttribute("data-i", i);
    b.setAttribute("aria-label", "Auffälligkeit bei " + fmtM(s.m).replace(/^0+(?=\d)/, "") + " m, " + s.name + ". Antippen für Details.");
    b.innerHTML = '<span class="sim-marke-label">' + esc(s.kuerzel + " " + s.kurz) + "</span>";
    bildBox.appendChild(b);
    return b;
  });

  function groesse() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = bildBox.clientWidth; h = bildBox.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  }
  window.addEventListener("resize", function () { groesse(); zeichnen(); });

  /* Endlose Fahrt: zwei Zoomstufen, die obere blendet ein, bis sie die untere ersetzt */
  function zeichneRohr() {
    var iw = img.naturalWidth, ih = img.naturalHeight; if (!iw) return;
    var c = Math.max(w / iw, h / ih), basis = c * 1.6;
    var t = (cam / 1.6) % 1; if (t < 0) t += 1;
    function lage(sk, a) {
      var dw = iw * sk, dh = ih * sk;
      ctx.globalAlpha = a;
      ctx.drawImage(img, (w / 2 - dw / 2) * dpr, (h / 2 - dh / 2) * dpr, dw * dpr, dh * dpr);
    }
    lage(basis * (1 + 0.6 * t), 1);
    lage(basis * (1 + 0.6 * t) / 1.6, t);
    ctx.globalAlpha = 1;
  }

  /* Schaden als einfache Zeichnung an der Rohrwand */
  function zeichneSchaden(s, x, y, gr, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x * dpr, y * dpr);
    ctx.scale(gr * dpr, gr * dpr);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    if (s.kuerzel === "BAB") { ctx.strokeStyle = "rgba(10,14,13,.9)"; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(-0.6, -0.5); ctx.lineTo(-0.2, -0.1); ctx.lineTo(-0.3, 0.15); ctx.lineTo(0.15, 0.35); ctx.lineTo(0.1, 0.6); ctx.stroke(); }
    else if (s.kuerzel === "BBA") { ctx.strokeStyle = "rgba(120,92,60,.95)"; ctx.lineWidth = 0.05; for (var k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(k) * 0.4, Math.sin(k * 1.7) * 0.3, Math.cos(k * 0.9) * 0.75, Math.sin(k * 1.3) * 0.7); ctx.stroke(); } }
    else if (s.kuerzel === "BAJ") { ctx.strokeStyle = "rgba(10,14,13,.85)"; ctx.lineWidth = 0.12; ctx.beginPath(); ctx.arc(0, 0.9, 1.1, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); ctx.strokeStyle = "rgba(220,220,210,.6)"; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.arc(0, 1.0, 1.1, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    else if (s.kuerzel === "BBC") { ctx.fillStyle = "rgba(196,184,150,.9)"; [[-0.3, 0.1, 0.35], [0.15, 0.2, 0.3], [0.35, -0.05, 0.22], [-0.05, -0.2, 0.25]].forEach(function (b) { ctx.beginPath(); ctx.ellipse(b[0], b[1], b[2], b[2] * 0.7, 0, 0, Math.PI * 2); ctx.fill(); }); }
    else if (s.kuerzel === "BBB") { ctx.fillStyle = "rgba(236,226,196,.85)"; [[-0.4, 0, 0.3], [0, 0.15, 0.4], [0.4, -0.05, 0.28], [0.1, -0.3, 0.2]].forEach(function (b) { ctx.beginPath(); ctx.ellipse(b[0], b[1], b[2], b[2] * 0.55, 0.3, 0, Math.PI * 2); ctx.fill(); }); }
    ctx.restore();
  }

  function zeichnen() {
    if (!w) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#0d1413"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    zeichneRohr();
    /* Schäden vor der Kamera: wachsen beim Näherkommen nach außen */
    var r0 = Math.min(w, h);
    S.schaeden.forEach(function (s, i) {
      var d = s.m - cam;
      var sichtbar = d <= 1.4 && d >= -0.15;
      var b = marken[i];
      if (!sichtbar) { if (!b.hidden) b.hidden = true; return; }
      var n = 1 - Math.max(0, d) / 1.4;
      var rad = r0 * (0.1 + 0.26 * n), wink = s.lage * Math.PI / 180;
      var x = w / 2 + Math.cos(wink) * rad, y = h / 2 + Math.sin(wink) * rad * 0.92;
      zeichneSchaden(s, x, y, r0 * (0.03 + 0.09 * n), Math.min(1, n * 1.5));
      if (b.hidden) {
        b.hidden = false;
        if (!bewegungAus) { b.classList.remove("puls"); void b.offsetWidth; b.classList.add("puls"); }
      }
      b.style.left = x + "px"; b.style.top = y + "px";
      b.setAttribute("aria-current", String(i === aktiv));
    });
    /* Vignette wie ein Kameraobjektiv */
    var g = ctx.createRadialGradient(w / 2 * dpr, h / 2 * dpr, r0 * 0.25 * dpr, w / 2 * dpr, h / 2 * dpr, Math.hypot(w, h) / 2 * dpr);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.72)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);

    meterEl.textContent = fmtM(cam);
    var proz = (cam / S.laenge * 100).toFixed(2) + "%";
    gefahren.style.width = proz; kamera.style.left = proz;
    neigEl.textContent = (S.neigung + Math.sin(cam * 0.7) * 0.2).toFixed(1).replace(".", ",") + " %";
  }

  function osdZeit() {
    var d = new Date();
    try {
      zeitEl.textContent = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }).format(d) + "  " +
        new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(d);
    } catch (e) { zeitEl.textContent = d.toLocaleString("de-DE"); }
  }
  osdZeit(); setInterval(osdZeit, 1000);

  function hinweisZeigen(t) { hinweis.textContent = t; if (t) ansage.textContent = t; }

  function startText() {
    startKnopf.innerHTML = auto ? ico("pause") + "Anhalten" : ico("play") + (cam > 0 && !ende ? "Weiterfahren" : "Kamera starten");
    startKnopf.setAttribute("aria-pressed", String(auto));
  }

  function waehlen(i, springen) {
    aktiv = i; gesehen[i] = true;
    var s = S.schaeden[i];
    if (springen) { cam = s.m; auto = false; fahrt = 0; ende = false; }
    liste.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-current", String(+b.getAttribute("data-i") === i)); });
    haltung.querySelectorAll(".haltung-marke").forEach(function (b) {
      var k = +b.getAttribute("data-i");
      b.setAttribute("aria-current", String(k === i)); b.classList.toggle("gesehen", !!gesehen[k] && k !== i);
    });
    detail.innerHTML = "<h4>" + esc(s.kuerzel + " " + s.name) + '</h4><p class="klein">Bei ' + fmtM(s.m).replace(/^0+(?=\d)/, "") + " m</p><dl>" +
      "<dt>Ursache</dt><dd>" + esc(s.ursache) + "</dd><dt>Risiko</dt><dd>" + esc(s.risiko) + "</dd><dt>Was ROKA tut</dt><dd>" + esc(s.roka) + "</dd></dl>" +
      '<a class="knopf knopf--hell knopf--klein" href="' + s.ziel + '">' + esc(s.zielText) + "</a>";
    ansage.textContent = s.kuerzel + " " + s.name + " bei " + fmtM(s.m).replace(/^0+(?=\d)/, "") + " Metern.";
    startText(); zeichnen();
  }

  function naechste(richtung) {
    var ziel = -1;
    if (richtung > 0) { for (var i = 0; i < S.schaeden.length; i++) if (S.schaeden[i].m > cam + 0.01) { ziel = i; break; } }
    else { for (var j = S.schaeden.length - 1; j >= 0; j--) if (S.schaeden[j].m < cam - 0.01) { ziel = j; break; } }
    if (ziel < 0 && richtung > 0) { cam = S.laenge; amEnde(); return; }
    if (ziel < 0) { cam = 0; aktiv = -1; zeichnen(); return; }
    hinweisZeigen("Auffälligkeit bei " + fmtM(S.schaeden[ziel].m).replace(/^0+(?=\d)/, "") + " m. Antippen für Details.");
    waehlen(ziel, true);
  }

  function amEnde() {
    auto = false; fahrt = 0; ende = true;
    hinweisZeigen("Ende der Leitung erreicht. In einem echten Protokoll stehen jetzt alle Auffälligkeiten mit Meterangabe und Foto.");
    ansage.textContent = "Ende der Leitung erreicht.";
    startText(); zeichnen();
  }

  /* Fahrschleife */
  function schleife(t) {
    var dt = Math.min(0.05, (t - (letzte || t)) / 1000); letzte = t;
    var v = auto ? 0.9 : fahrt * 1.2;
    if (v !== 0) {
      var vorher = cam;
      cam = Math.max(0, Math.min(S.laenge, cam + v * dt));
      if (auto) {
        for (var i = 0; i < S.schaeden.length; i++) {
          var m = S.schaeden[i].m;
          if (vorher < m && cam >= m) { cam = m; auto = false; hinweisZeigen("Auffälligkeit bei " + fmtM(m).replace(/^0+(?=\d)/, "") + " m. Antippen für Details."); waehlen(i, false); break; }
        }
      }
      if (cam >= S.laenge) amEnde();
      if (cam <= 0 && v < 0) fahrt = 0;
      zeichnen();
    }
    requestAnimationFrame(schleife);
  }
  requestAnimationFrame(schleife);

  /* Bedienung */
  startKnopf.addEventListener("click", function () {
    if (ende) { cam = 0; ende = false; aktiv = -1; gesehen = {}; }
    if (bewegungAus) { naechste(1); return; }
    auto = !auto; hinweisZeigen(""); startText();
  });
  box.querySelector("[data-naechste]").addEventListener("click", function () { naechste(1); });
  box.querySelector("[data-vorige]").addEventListener("click", function () { naechste(-1); });
  /* Gedrückt halten fährt, ein Klick fährt 1 Meter */
  [["[data-vor]", 1], ["[data-rueck]", -1]].forEach(function (p) {
    var b = box.querySelector(p[0]), gedrueckt = 0;
    b.addEventListener("pointerdown", function (e) { if (bewegungAus) return; auto = false; startText(); fahrt = p[1]; gedrueckt = Date.now(); b.setPointerCapture(e.pointerId); hinweisZeigen(""); });
    function los() { fahrt = 0; }
    b.addEventListener("pointerup", los); b.addEventListener("pointercancel", los); b.addEventListener("lostpointercapture", los);
    b.addEventListener("click", function () {
      if (Date.now() - gedrueckt < 250 || !gedrueckt) { ende = false; cam = Math.max(0, Math.min(S.laenge, cam + p[1])); if (cam >= S.laenge) amEnde(); zeichnen(); }
      gedrueckt = 0;
    });
  });
  liste.addEventListener("click", function (e) { var b = e.target.closest("button[data-i]"); if (b) waehlen(+b.getAttribute("data-i"), true); });
  haltung.addEventListener("click", function (e) { var b = e.target.closest("button[data-i]"); if (b) waehlen(+b.getAttribute("data-i"), true); });
  bildBox.addEventListener("click", function (e) { var b = e.target.closest(".sim-marke"); if (b) { waehlen(+b.getAttribute("data-i"), false); detail.querySelector("h4").setAttribute("tabindex", "-1"); detail.querySelector("h4").focus(); } });

  box.addEventListener("keydown", function (e) {
    if (e.target.matches("a, input, textarea, select")) return;
    var k = e.key;
    if (k === "ArrowRight" || k === "ArrowLeft") {
      e.preventDefault(); auto = false; startText(); hinweisZeigen(""); ende = false;
      if (bewegungAus) { naechste(k === "ArrowRight" ? 1 : -1); return; }
      fahrt = k === "ArrowRight" ? 1 : -1;
      clearTimeout(box._stop); box._stop = setTimeout(function () { fahrt = 0; }, 180);
    } else if (k === " " && !e.target.matches("button")) {
      e.preventDefault(); startKnopf.click();
    } else if (k === "n" || k === "N") { e.preventDefault(); naechste(1); }
    else if (k === "b" || k === "B") { e.preventDefault(); naechste(-1); }
  });

  startText(); groesse(); zeichnen();
})();
