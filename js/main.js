/* Uni ROKA Berlin, gemeinsame Basis für alle Seiten:
   Kopfzeile, Menü, Anrufleiste, Fußzeile, Status mit Berliner Uhrzeit, Leitung beim Scrollen,
   Zertifikate, Kunden, Leistungsliste, Einsatzgebiet mit PLZ-Check, Imagefilm, Medienliste.
   Alle Inhalte kommen aus js/daten.js (window.ROKA). */
(function () {
  "use strict";
  var R = window.ROKA;
  if (!R) return;
  var F = R.firma;
  var doc = document;
  var seite = doc.body.getAttribute("data-seite") || "";
  var bewegungAus = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var istDesktop = window.matchMedia("(min-width: 900px)");

  /* ---------- Hilfen ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ico(name, extra) { return '<svg class="ico ' + (extra || "") + '" aria-hidden="true" focusable="false"><use href="assets/icons.svg#' + name + '"></use></svg>'; }
  function $(sel, root) { return (root || doc).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }
  R.esc = esc; R.ico = ico;

  /* Mail mit vorausgefülltem Betreff und Text öffnen (kein Server) */
  R.mail = function (betreff, zeilen) {
    var text = Array.isArray(zeilen) ? zeilen.join("\r\n") : zeilen;
    window.location.href = "mailto:" + F.email + "?subject=" + encodeURIComponent(betreff) + "&body=" + encodeURIComponent(text);
  };

  /* Liste der optionalen Medien (Film, Haus Renders). Ohne Datei gilt: nichts vorhanden. */
  var medienPromise = null;
  R.medien = function () {
    if (!medienPromise) {
      medienPromise = fetch("assets/medien.json?v=" + R.version.medien, { cache: "no-cache" })
        .then(function (r) { return r.ok ? r.json() : {}; })
        .catch(function () { return {}; });
    }
    return medienPromise;
  };

  /* ---------- Kopfzeile ---------- */
  function seiteAktiv(href) { return href && href.replace(".html", "") === seite; }
  var kopf = $("[data-kopf]");
  if (kopf) {
    var navHtml = R.nav.map(function (n) {
      if (n.menue === "leistungen") {
        var aktiv = R.leistungen.some(function (l) { return l.id === seite; }) && seite !== "rohrwartung";
        return '<button type="button" aria-expanded="false" aria-controls="leistungen-panel"' + (aktiv ? ' aria-current="page"' : "") + '>' + esc(n.text) +
          '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>';
      }
      return '<a href="' + n.href + '"' + (seiteAktiv(n.href) ? ' aria-current="page"' : "") + ">" + esc(n.text) + "</a>";
    }).join("");
    kopf.innerHTML =
      '<div class="rahmen kopf-innen">' +
        '<a class="kopf-logo" href="index.html"><img src="assets/logo/uniroka-logo.svg" alt="Uni ROKA Berlin, zur Startseite" width="180" height="45"></a>' +
        '<nav class="kopf-nav" aria-label="Hauptnavigation">' + navHtml + "</nav>" +
        '<div class="kopf-rechts">' +
          '<div class="status" data-status data-kurz></div>' +
          '<a class="knopf kopf-anruf" href="' + F.telefonLink + '" aria-label="Notdienst anrufen: ' + F.telefon + '">' + ico("hoerer") + '<span class="tel-zahl">' + F.telefon + "</span></a>" +
          '<button type="button" class="menue-knopf" aria-expanded="false" aria-controls="menue">Menü</button>' +
        "</div>" +
      "</div>" +
      '<div class="leistungen-panel" id="leistungen-panel" hidden><div class="rahmen"><ul class="linien linien--kompakt">' + leistungsZeilen(true) + "</ul></div></div>";

    /* Aufklapper Leistungen: Klick öffnet, Escape und Klick daneben schließen */
    var lk = $(".kopf-nav button", kopf), panel = $("#leistungen-panel");
    function panelZu() { if (!panel.hidden) { panel.hidden = true; lk.setAttribute("aria-expanded", "false"); } }
    lk.addEventListener("click", function () {
      var auf = panel.hidden;
      panel.hidden = !auf; lk.setAttribute("aria-expanded", String(auf));
    });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { panelZu(); lk.focus(); } });
    doc.addEventListener("click", function (e) { if (!kopf.contains(e.target)) panelZu(); });
    panel.addEventListener("focusout", function (e) { if (!kopf.contains(e.relatedTarget)) panelZu(); });

    /* Handy Menü als Vollfläche */
    var mk = $(".menue-knopf", kopf);
    var menue = doc.createElement("div");
    menue.className = "menue"; menue.id = "menue"; menue.hidden = true;
    menue.setAttribute("aria-label", "Menü");
    menue.innerHTML = '<ul>' +
      '<li><span class="menue-titel">Leistungen</span><ul class="menue-unter">' + R.leistungen.map(function (l) {
        return '<li><a href="' + l.href + '"' + (l.id === seite ? ' aria-current="page"' : "") + ">" + esc(l.titel) + "</a></li>";
      }).join("") + "</ul></li>" +
      R.nav.filter(function (n) { return n.href; }).map(function (n) { return '<li><a href="' + n.href + '">' + esc(n.text) + "</a></li>"; }).join("") +
      '<li><a href="kontakt.html">Kontakt</a></li></ul>' +
      '<a class="knopf menue-anruf" href="' + F.telefonLink + '">' + ico("hoerer") + F.telefon + " anrufen</a>";
    kopf.after(menue);
    function menueSetzen(auf) {
      menue.hidden = !auf; mk.setAttribute("aria-expanded", String(auf));
      mk.textContent = auf ? "Schließen" : "Menü";
      mk.setAttribute("aria-label", auf ? "Menü schließen" : "Menü öffnen");
      doc.body.classList.toggle("menue-offen", auf);
    }
    mk.setAttribute("aria-label", "Menü öffnen");
    mk.addEventListener("click", function () { menueSetzen(menue.hidden); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menue.hidden) { menueSetzen(false); mk.focus(); } });
    istDesktop.addEventListener("change", function () { menueSetzen(false); });
  }

  function leistungsZeilen(kompakt) {
    return R.leistungen.map(function (l) {
      return '<li><a href="' + l.href + '"><span class="station" aria-hidden="true"></span><span><span class="linien-name">' + esc(l.titel) + '</span>' +
        '<span class="linien-text">' + esc(kompakt ? l.text.split(". ")[0] + "." : l.text) + "</span>" +
        (kompakt ? "" : '<span class="linien-mehr">' + esc(l.link) + "</span>") + "</span>" + ico(l.icon) + "</a></li>";
    }).join("");
  }
  $$("[data-linien]").forEach(function (ul) {
    var ohne = (ul.getAttribute("data-ohne") || "").split(",");
    var nur = ul.getAttribute("data-nur");
    var alt = R.leistungen;
    R.leistungen = alt.filter(function (l) { return ohne.indexOf(l.id) < 0 && (!nur || nur.split(",").indexOf(l.id) >= 0); });
    ul.innerHTML = leistungsZeilen(false);
    R.leistungen = alt;
  });

  /* ---------- Anrufleiste Handy ---------- */
  var leiste = doc.createElement("div");
  leiste.className = "anrufleiste";
  leiste.innerHTML =
    '<a class="knopf leiste-anruf" href="' + F.telefonLink + '" aria-label="Uni ROKA anrufen, ' + F.telefon + '">' + ico("hoerer") + '<span>Anrufen <span class="tel-zahl">' + F.telefon + "</span></span></a>" +
    '<a class="knopf leiste-hilfe" href="notdienst.html#soforthilfe">Soforthilfe</a>';
  doc.body.appendChild(leiste);
  /* Leiste verschwindet, solange ein Formularfeld den Fokus hat (Tastatur offen) */
  doc.addEventListener("focusin", function (e) {
    if (!istDesktop.matches && e.target.matches("input:not([type=checkbox]):not([type=radio]), textarea, select")) doc.body.classList.add("tastatur-offen");
  });
  doc.addEventListener("focusout", function () { setTimeout(function () {
    var a = doc.activeElement;
    if (!a || !a.matches || !a.matches("input:not([type=checkbox]):not([type=radio]), textarea, select")) doc.body.classList.remove("tastatur-offen");
  }, 60); });

  /* ---------- Fußzeile ---------- */
  var fuss = $("[data-fuss]");
  if (fuss) {
    var jahr = new Date().getFullYear();
    fuss.innerHTML =
      '<div class="fuss-sammler" aria-hidden="true"></div>' +
      '<div class="rahmen">' +
        '<div class="fuss-oben">' +
          '<div class="fuss-ring-wrap"><div class="fuss-ring"><div><a href="' + F.telefonLink + '" aria-label="Notdienst anrufen: ' + F.telefon + '">' + F.telefon + "</a><p>Notdienst rund um die Uhr</p></div></div></div>" +
          '<div><p class="fuss-claim">Ein Rohr nach dem anderen.</p><p>Qualität statt Quantität. Seit 1995.</p>' +
          '<p class="fuss-karriere">Wir suchen Sanitärmonteure und Rohrleger sowie LKW-Fahrer für Fettabscheider (m/w/d). <a href="karriere.html">Offene Stellen ansehen</a></p></div>' +
        "</div>" +
        '<div class="fuss-spalten">' +
          fussSpalte("Leistungen", R.leistungen.map(function (l) { return [l.href, l.kurzname]; })) +
          fussSpalte("Unternehmen", [["ueber-uns.html", "Über uns"], ["karriere.html", "Karriere"], ["kontakt.html", "Kontakt"], ["rohrwartung.html", "Für Verwalter"], ["ueber-uns.html#zertifikate", "Zertifikate"]]) +
          fussSpalte("Rechtliches", [["impressum.html", "Impressum"], ["datenschutz.html", "Datenschutz"], [F.instagram, "Uni ROKA auf Instagram", 1], [F.facebook, "Uni ROKA auf Facebook", 1]]) +
        "</div>" +
        '<address class="fuss-adresse"><strong>' + esc(F.name) + "</strong><br>" + esc(F.strasse) + ", " + F.plz + " " + F.ort +
          '<br><a href="mailto:' + F.email + '">' + F.email + "</a></address>" +
        '<div class="fuss-unten">' +
          "<p>© " + jahr + " " + esc(F.name) + "</p>" +
          "<p>Fotos KI-generiert (Midjourney, Higgsfield).</p>" +
          '<p class="fuss-sponsor"><img src="assets/zertifikate/eisbaeren-juniors.svg" alt="" width="40" height="49" loading="lazy">Sponsor der Eisbären Juniors Berlin, Saison 2025/2026</p>' +
          '<img class="fuss-logo" src="assets/logo/uniroka-logo.svg" alt="" width="160" height="40" loading="lazy">' +
        "</div>" +
      "</div>";
  }
  function fussSpalte(titel, links) {
    var li = links.map(function (l) {
      return '<li><a href="' + l[0] + '"' + (l[2] ? ' target="_blank" rel="noopener"' : "") + ">" + esc(l[1]) + (l[2] ? '<span class="vh"> (öffnet in neuem Fenster)</span>' : "") + "</a></li>";
    }).join("");
    return '<details open><summary>' + esc(titel) + "</summary><ul>" + li + "</ul></details>";
  }
  /* Fußzeile: auf dem Handy zugeklappt, am Rechner offen */
  function fussKlappen() { $$(".fuss details").forEach(function (d) { d.open = istDesktop.matches; }); }
  fussKlappen(); istDesktop.addEventListener("change", fussKlappen);

  /* ---------- Kontaktdaten überall aus daten.js ---------- */
  $$("[data-tel]").forEach(function (a) { a.href = F.telefonLink; if (!a.children.length && a.hasAttribute("data-text")) a.textContent = F.telefon; });
  $$("[data-tel-text]").forEach(function (s) { s.textContent = F.telefon; });
  $$("[data-mail]").forEach(function (a) { a.href = "mailto:" + F.email; if (a.hasAttribute("data-text")) a.textContent = F.email; });

  /* ---------- Notdienst-Status mit Berliner Uhrzeit ---------- */
  var statusEls = $$("[data-status]");
  statusEls.forEach(function (el) {
    var kurz = el.hasAttribute("data-kurz");
    el.setAttribute("aria-label", R.status.aria);
    el.innerHTML = '<span class="status-punkt" aria-hidden="true"></span><span class="status-text"><strong>' + esc(kurz ? R.status.kurz : R.status.lang) + "</strong>" +
      '<span class="status-zeit" aria-hidden="true"></span>' + (el.hasAttribute("data-detail") ? "<span>" + esc(R.status.detail) + "</span>" : "") + "</span>";
  });
  var zeitFmt;
  try { zeitFmt = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", weekday: "long", hour: "2-digit", minute: "2-digit" }); } catch (e) { zeitFmt = null; }
  function uhr() {
    if (!zeitFmt) return;
    var t = zeitFmt.format(new Date()) + " Uhr";
    $$(".status-zeit").forEach(function (s) { s.textContent = t; });
  }
  uhr(); setInterval(uhr, 30000);

  /* ---------- Leitung füllt sich beim Scrollen ---------- */
  var leitungen = $$(".netz .abschnitt--leitung");
  var koepfe = $$(".netz .abschnitt-kopf");
  function leitungFuellen() {
    var vh = window.innerHeight;
    leitungen.forEach(function (s) {
      var r = s.getBoundingClientRect();
      var f = bewegungAus ? 1 : Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height));
      s.style.setProperty("--fill", f.toFixed(3));
    });
    koepfe.forEach(function (k) { k.classList.toggle("erreicht", bewegungAus || k.getBoundingClientRect().top < vh * 0.6); });
  }
  if (leitungen.length) {
    var tick = false;
    window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; leitungFuellen(); }); } }, { passive: true });
    window.addEventListener("resize", leitungFuellen);
    leitungFuellen();
  }

  /* ---------- Zertifikate mit Großansicht ---------- */
  $$("[data-zertifikate]").forEach(function (ul) {
    ul.innerHTML = R.zertifikate.map(function (z, i) {
      return '<li><button type="button" data-i="' + i + '" aria-label="' + esc(z.titel) + ': Zertifikat groß anzeigen"><img src="' + z.bild + '" alt="" width="' + z.w + '" height="' + z.h + '" loading="lazy">' +
        "<strong>" + esc(z.titel) + "</strong><span>" + esc(z.text) + "</span></button></li>";
    }).join("");
    var dlg = doc.createElement("dialog");
    dlg.className = "ansicht";
    dlg.setAttribute("aria-labelledby", "ansicht-titel");
    dlg.innerHTML = '<div class="ansicht-innen"><div class="ansicht-kopf"><h2 id="ansicht-titel"></h2><button type="button" class="schliessen" aria-label="Schließen">' + ico("nicht") + "</button></div>" +
      '<div class="ansicht-bild"><img alt=""></div><div class="ansicht-fuss"><button type="button" class="knopf knopf--zweit knopf--klein" data-z="-1">Zurück</button><span class="klein" aria-live="polite"></span><button type="button" class="knopf knopf--zweit knopf--klein" data-z="1">Weiter</button></div></div>';
    doc.body.appendChild(dlg);
    var aktuell = 0;
    function zeige(i) {
      aktuell = (i + R.zertifikate.length) % R.zertifikate.length;
      var z = R.zertifikate[aktuell];
      $("#ansicht-titel", dlg).textContent = z.titel;
      var img = $("img", dlg); img.src = z.bild; img.width = z.w; img.height = z.h; img.alt = "Zertifikat " + z.titel;
      $(".ansicht-fuss span", dlg).textContent = (aktuell + 1) + " von " + R.zertifikate.length;
    }
    ul.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-i]"); if (!b) return;
      zeige(+b.getAttribute("data-i"));
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    });
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg || e.target.closest(".schliessen")) dlg.close();
      var n = e.target.closest("[data-z]"); if (n) zeige(aktuell + +n.getAttribute("data-z"));
    });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") zeige(aktuell + 1);
      if (e.key === "ArrowLeft") zeige(aktuell - 1);
    });
  });

  /* ---------- Kundenliste ---------- */
  $$("[data-kunden]").forEach(function (ul) {
    ul.innerHTML = R.kunden.map(function (k) { return "<li>" + esc(k) + "</li>"; }).join("");
  });

  /* ---------- Einsatzgebiet: schematischer Plan und PLZ-Check ---------- */
  /* Lage der Stationen im Plan (schematisch, keine Karte). x, y im viewBox 800 x 640, Label mit Ausrichtung. */
  var PLAN = {
    roka: [520, 150], pankow: [440, 210, "end", -14, 6], reinickendorf: [290, 230, "middle", 0, -20], spandau: [150, 310, "middle", 0, 34],
    cw: [270, 370, "middle", 0, 34], mitte: [400, 300, "end", -16, 6], fk: [470, 370, "start", 16, 6], lichtenberg: [580, 290, "start", 16, 6],
    mh: [680, 250, "middle", 0, -20], ts: [390, 450, "end", -16, 6], neukoelln: [480, 470, "start", 16, 6], tk: [630, 480, "middle", 0, 34], sz: [220, 490, "middle", 0, 34]
  };
  function oktilinear(a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.abs(dx), Math.abs(dy));
    var mx = a[0] + Math.sign(dx) * d, my = a[1] + Math.sign(dy) * d;
    return "M" + a[0] + " " + a[1] + "L" + mx + " " + my + "L" + b[0] + " " + b[1];
  }
  $$("[data-gebiet]").forEach(function (box) {
    var karte = $("[data-gebiet-karte]", box);
    if (karte) {
      var grenze = "60,260 140,180 260,180 340,100 560,100 620,160 700,160 760,220 760,340 720,380 720,500 640,580 520,580 480,540 400,540 360,580 200,580 120,500 120,420 60,360";
      var linien = "", stationen = "", texte = "";
      R.gebiet.bezirke.forEach(function (b) {
        var p = PLAN[b.id]; if (!p) return;
        var d = oktilinear(PLAN.roka, p);
        linien += '<path class="gk-linie-kontur" data-b="' + b.id + '" d="' + d + '"/><path class="gk-linie" data-b="' + b.id + '" d="' + d + '"/>';
        stationen += '<circle class="gk-station" data-b="' + b.id + '" cx="' + p[0] + '" cy="' + p[1] + '" r="10"/>';
        texte += '<text class="gk-text gk-text--bezirk" data-b="' + b.id + '" x="' + (p[0] + p[3]) + '" y="' + (p[1] + p[4]) + '" text-anchor="' + p[2] + '">' + esc(b.name) + "</text>";
      });
      karte.innerHTML = '<svg viewBox="0 0 800 640" role="img" aria-labelledby="gk-titel"><title id="gk-titel">Schematischer Plan: Berlin mit seinen 12 Bezirken, Uni ROKA sitzt in Blankenburg im Bezirk Pankow</title>' +
        '<polygon class="gk-grenze" points="' + grenze + '"/>' + linien + stationen +
        '<circle class="gk-roka" cx="' + PLAN.roka[0] + '" cy="' + PLAN.roka[1] + '" r="14"/>' +
        '<text class="gk-text--roka" x="' + (PLAN.roka[0] + 22) + '" y="' + (PLAN.roka[1] - 6) + '">Uni ROKA</text>' +
        '<text class="gk-text--klein" x="' + (PLAN.roka[0] + 22) + '" y="' + (PLAN.roka[1] + 14) + '">Blankenburg</text>' + texte +
        '<text class="gk-text--klein" x="780" y="626" text-anchor="end">Umland: rund um die Stadtgrenze</text></svg>';
    }
    var form = $("form", box), input = $("input", box), aus = $(".plz-ergebnis", box), feld = $(".feld", box);
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = input.value.replace(/\s/g, "");
      $$(".an", box).forEach(function (n) { n.classList.remove("an"); });
      feld.classList.remove("feld--fehler"); input.removeAttribute("aria-invalid");
      var alteFehler = $(".fehlertext", feld); if (alteFehler) alteFehler.remove();
      if (!/^\d{5}$/.test(v)) {
        feld.classList.add("feld--fehler"); input.setAttribute("aria-invalid", "true");
        input.insertAdjacentHTML("afterend", '<p class="fehlertext" id="plz-fehler">' + ico("warnung") + "Bitte geben Sie eine Postleitzahl mit 5 Ziffern ein.</p>");
        input.setAttribute("aria-describedby", "plz-fehler");
        aus.innerHTML = ""; input.focus(); return;
      }
      input.removeAttribute("aria-describedby");
      var n = +v, html;
      var anruf = '<a class="knopf" href="' + F.telefonLink + '">' + ico("hoerer") + F.telefon + " anrufen</a>";
      if (n >= R.gebiet.berlin[0] && n <= R.gebiet.berlin[1]) {
        var bez = null;
        R.gebiet.bezirke.forEach(function (b) { b.plz.forEach(function (r) { if (n >= r[0] && n <= r[1]) bez = b; }); });
        var name = bez ? "Berlin-" + bez.name : "Berlin";
        if (bez) $$('[data-b="' + bez.id + '"]', box).forEach(function (el) { el.classList.add("an"); });
        html = "<p>" + esc(v) + " liegt in " + esc(name) + ". Dort sind wir im Einsatz, meist innerhalb von 2 Stunden nach Ihrem Anruf.</p>" + anruf;
      } else if (R.gebiet.umland.some(function (r) { return n >= r[0] && n <= r[1]; })) {
        html = "<p>" + esc(v) + " liegt außerhalb Berlins. Auch ins Umland kommen wir. Rufen Sie kurz an, dann sagen wir Ihnen, wann wir da sein können.</p>" + anruf;
      } else {
        html = "<p>Diese Postleitzahl kennen wir nicht. Prüfen Sie die Eingabe oder rufen Sie uns an.</p>" + anruf;
      }
      aus.innerHTML = '<div class="ergebnis-box">' + html + "</div>";
    });
  });

  /* ---------- Imagefilm: Video nur, wenn die Datei da ist; nie Autoplay ---------- */
  $$("[data-film]").forEach(function (box) {
    var buehne = $(".film-buehne", box), hinweis = $(".film-hinweis", box);
    var vorhanden = $("video", buehne);
    if (vorhanden) {
      /* Video steht im HTML (Poster sofort, preload none). Großer Play-Knopf im Ring, Ton erst nach Klick. */
      vorhanden.controls = false;
      var pk = doc.createElement("button");
      pk.type = "button"; pk.className = "film-play"; pk.innerHTML = ico("play") + '<span class="vh">Film abspielen</span>';
      buehne.appendChild(pk);
      pk.addEventListener("click", function () { vorhanden.controls = true; pk.remove(); var p = vorhanden.play(); if (p && p.catch) p.catch(function () {}); vorhanden.focus(); });
      return;
    }
    R.medien().then(function (m) {
      if (!m.film) return;
      var poster = m.filmPoster ? R.film.poster : R.film.posterErsatz;
      var v = doc.createElement("video");
      v.setAttribute("preload", "none"); v.setAttribute("playsinline", "");
      v.poster = poster + "?v=" + R.version.medien; v.width = 1600; v.height = 900;
      v.innerHTML = '<source src="' + R.film.mp4 + "?v=" + R.version.medien + '" type="video/mp4">' +
        (m.filmUntertitel ? '<track kind="captions" src="' + R.film.vtt + '" srclang="de" label="Deutsch" default>' : "");
      v.setAttribute("aria-label", "Imagefilm Uni ROKA, 45 Sekunden");
      buehne.innerHTML = "";
      buehne.appendChild(v);
      var play = doc.createElement("button");
      play.type = "button"; play.className = "film-play"; play.innerHTML = ico("play") + '<span class="vh">Film abspielen</span>';
      buehne.appendChild(play);
      play.addEventListener("click", function () { v.controls = true; play.remove(); v.play(); });
      if (hinweis) hinweis.textContent = "Szenen im Film KI-generiert." + (m.filmUntertitel ? " Untertitel sind eingeschaltet." : "");
    });
  });

  /* ---------- Werte aus der Adresse übernehmen (?thema=, ?rueckruf=1) ---------- */
  R.param = function (k) { try { return new URLSearchParams(window.location.search).get(k); } catch (e) { return null; } };
})();
