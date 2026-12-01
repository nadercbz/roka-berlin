/* Fettabscheider-Planer (fettabscheider.html). Ergebnis ist eine Orientierung:
   Leerungsrhythmus nie länger als 4 Wochen, Wartung jährlich, Generalinspektion alle 5 Jahre.
   Termine als Kalenderdatei (.ics, ganztägig, damit keine Zeitzone verrutscht) und Anfrage per Mail. */
(function () {
  "use strict";
  var R = window.ROKA;
  var box = document.querySelector("[data-planer]");
  if (!box || !R) return;
  var P = R.planer, esc = R.esc, ico = R.ico, F = R.firma;
  var form = box.querySelector("form");
  var aus = box.querySelector("[data-planer-ergebnis]");
  var MONATE = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
  var heute = new Date(); heute.setHours(0, 0, 0, 0);
  var stand = null;

  /* Felder befüllen */
  box.querySelector("[data-ns]").innerHTML = P.nenngroessen.map(function (n) {
    return '<label class="kapsel"><input type="radio" name="ns" value="' + n + '"><span>NS ' + n + "</span></label>";
  }).join("");
  box.querySelector("[data-tage]").innerHTML = [1, 2, 3, 4, 5, 6, 7].map(function (n) {
    return '<label class="kapsel"><input type="radio" name="tage" value="' + n + '"' + (n === 6 ? " checked" : "") + "><span>" + n + "</span></label>";
  }).join("");
  box.querySelector("[data-kueche]").innerHTML = '<option value="">Bitte wählen (optional)</option>' + P.kuechen.map(function (k) { return "<option>" + esc(k) + "</option>"; }).join("");
  var heuteIso = iso(heute);
  box.querySelectorAll('input[type="date"]').forEach(function (i) { i.max = heuteIso; });

  /* Stepper Portionen */
  var port = box.querySelector("[name=portionen]");
  box.querySelectorAll("[data-schritt]").forEach(function (b) {
    b.addEventListener("click", function () { port.value = Math.max(0, (+port.value || 0) + +b.getAttribute("data-schritt")); });
  });
  /* "Weiß ich nicht" leert und sperrt das Datumsfeld */
  box.querySelectorAll("[data-unbekannt]").forEach(function (c) {
    var feld = box.querySelector("[name=" + c.getAttribute("data-unbekannt") + "]");
    c.addEventListener("change", function () { feld.disabled = c.checked; if (c.checked) feld.value = ""; });
  });

  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function ics(d) { return iso(d).replace(/-/g, ""); }
  function de(d) { return d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" }); }
  function datum(v) { if (!v) return null; var p = v.split("-"); var d = new Date(+p[0], +p[1] - 1, +p[2]); return isNaN(d) ? null : d; }
  function plusTage(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function plusMonate(d, n) { var x = new Date(d); x.setMonth(x.getMonth() + n); return x; }

  function fehler(name, text) {
    var el = box.querySelector("[name=" + name + "]");
    var feld = el.closest(".feld");
    feld.classList.add("feld--fehler");
    var id = "fehler-" + name;
    feld.insertAdjacentHTML("beforeend", '<p class="fehlertext" id="' + id + '">' + ico("warnung") + esc(text) + "</p>");
    if (el.type !== "radio") { el.setAttribute("aria-invalid", "true"); el.setAttribute("aria-describedby", id); }
    return el;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    box.querySelectorAll(".fehlertext").forEach(function (x) { x.remove(); });
    box.querySelectorAll(".feld--fehler").forEach(function (x) { x.classList.remove("feld--fehler"); });
    box.querySelectorAll("[aria-invalid]").forEach(function (x) { x.removeAttribute("aria-invalid"); x.removeAttribute("aria-describedby"); });
    var fd = new FormData(form);
    var ns = +fd.get("ns"), tage = +fd.get("tage") || 0, portionen = +fd.get("portionen") || 0;
    var erstes = null;
    if (!ns) erstes = erstes || fehler("ns", "Bitte wählen Sie die Nenngröße. Sie steht auf dem Typenschild, zum Beispiel NS 4.");
    if (!portionen) erstes = erstes || fehler("portionen", "Bitte geben Sie ungefähr an, wie viele Portionen Sie am Tag ausgeben.");
    ["leerung", "wartung", "general"].forEach(function (n) {
      var d = datum(fd.get(n));
      if (d && d > heute) erstes = erstes || fehler(n, "Das Datum liegt in der Zukunft. Bitte das Datum der letzten erledigten Leerung, Wartung oder Prüfung eintragen.");
    });
    if (erstes) { (erstes.type === "radio" ? erstes.closest(".feld").querySelector("input") : erstes).focus(); return; }

    var kennzahl = portionen * tage / ns;
    var regel = P.regeln.filter(function (r) { return kennzahl >= r.abKennzahl; })[0] || P.regeln[P.regeln.length - 1];
    var wochen = Math.min(4, regel.wochen);
    var lLeer = datum(fd.get("leerung")), lWart = datum(fd.get("wartung")), lGen = datum(fd.get("general"));

    /* Nächste Termine */
    var nLeer = null, leerUeber = false;
    if (lLeer) { nLeer = plusTage(lLeer, wochen * 7); if (nLeer < heute) { leerUeber = true; nLeer = new Date(heute); } }
    var nWart = lWart ? plusMonate(lWart, P.wartungMonate) : null, wartUeber = !lWart || nWart < heute;
    var nGen = lGen ? plusMonate(lGen, P.generalJahre * 12) : null, genUeber = !lGen || nGen < heute;
    var start = nLeer || heute;
    /* Leerungen im laufenden Kalenderjahr und den nächsten 12 Monaten */
    var leerungen = [];
    for (var d = new Date(start); d <= plusMonate(heute, 12); d = plusTage(d, wochen * 7)) leerungen.push(new Date(d));

    stand = { ns: ns, tage: tage, portionen: portionen, kueche: fd.get("kueche") || "", wochen: wochen, rhythmus: regel.text,
      lLeer: lLeer, lWart: lWart, lGen: lGen, nLeer: nLeer, nWart: nWart, nGen: nGen, leerungen: leerungen, wartUeber: wartUeber, genUeber: genUeber, leerUeber: leerUeber };
    zeigen();
  });

  function zeigen() {
    var s = stand;
    /* Die nächsten 12 Monate ab heute, eine Reihe, bricht nie um */
    var monate = [];
    for (var k = 0; k < 12; k++) { var d0 = new Date(heute.getFullYear(), heute.getMonth() + k, 1); monate.push({ j: d0.getFullYear(), m: d0.getMonth(), n: 0 }); }
    s.leerungen.forEach(function (d) { monate.forEach(function (x) { if (x.j === d.getFullYear() && x.m === d.getMonth()) x.n++; }); });
    function inMonat(d, x) { return d && d.getFullYear() === x.j && d.getMonth() === x.m; }
    var jahrHtml = '<div class="jahr" role="img" aria-label="Die nächsten 12 Monate: Leerung ' + esc(s.rhythmus) + (s.nWart && !s.wartUeber ? ", Wartung im " + MONATE[s.nWart.getMonth()] + " " + s.nWart.getFullYear() : "") + '">' + monate.map(function (x, i) {
      var marke = (inMonat(s.nWart, x) && !s.wartUeber ? "W" : "") + (inMonat(s.nGen, x) && !s.genUeber ? "G" : "");
      var label = MONATE[x.m];
      return '<div class="monat' + (x.n ? " leerung" : "") + (i === 0 ? " heute" : "") + '"><span>' + label + "</span><b>" + (x.n ? x.n + "×" : "") + "</b><i>" + marke + "</i>" +
        (i === 0 ? '<span class="heute-marke">heute</span>' : "") + "</div>";
    }).join("") + "</div>";
    var ueber = "";
    if (!s.lLeer) ueber += '<div class="ueberfaellig"><p>Wir empfehlen, den Abscheider zeitnah leeren zu lassen und den Rhythmus ab dann zu planen.</p></div>';
    else if (s.leerUeber) ueber += '<div class="ueberfaellig"><p>Die nächste Leerung ist bereits fällig. Wir empfehlen, den Abscheider zeitnah leeren zu lassen.</p></div>';
    if (s.wartUeber) ueber += '<div class="ueberfaellig"><p>Die jährliche Wartung ist überfällig. Wir können sie mit der nächsten Leerung verbinden.</p></div>';
    if (s.genUeber) ueber += '<div class="ueberfaellig"><p>Die Generalinspektion alle 5 Jahre ist überfällig oder nicht belegt. Wir führen sie mit unserer B.E.W. Fachkunde für Abscheideranlagen durch.</p></div>';
    aus.innerHTML =
      "<h3>Ihre nächsten 12 Monate</h3>" +
      '<p class="planer-rhythmus">Ihr empfohlener Rhythmus: Leerung ' + esc(s.rhythmus) + ".</p>" +
      jahrHtml +
      '<div class="jahr-legende"><span><i class="lg-feld" aria-hidden="true"></i>Leerungen im Monat</span><span><b>W</b> Wartung</span><span><b>G</b> Generalinspektion</span></div>' +
      ueber +
      '<ul class="termine">' +
        "<li><span>Nächste Leerung</span><strong>" + (s.nLeer ? de(s.nLeer) : "so bald wie möglich") + "</strong></li>" +
        "<li><span>Nächste Wartung</span><strong>" + (s.nWart && !s.wartUeber ? de(s.nWart) : "überfällig") + "</strong></li>" +
        "<li><span>Nächste Generalinspektion</span><strong>" + (s.nGen && !s.genUeber ? de(s.nGen) : "überfällig") + "</strong></li>" +
      "</ul>" +
      '<div class="knopf-reihe"><button type="button" class="knopf" data-ics>' + ico("kalender") + "Termine im Kalender speichern (.ics)</button>" +
      '<button type="button" class="knopf knopf--zweit" data-anfrage>' + ico("brief") + "Anfrage mit diesen Daten senden</button></div>" +
      '<p class="klein" style="margin-top:12px">Die Anfrage öffnet Ihr E-Mail-Programm mit allen Angaben.</p>';
    aus.querySelector("[data-ics]").addEventListener("click", kalender);
    aus.querySelector("[data-anfrage]").addEventListener("click", anfrage);
    var h = aus.querySelector("h3"); h.setAttribute("tabindex", "-1"); h.focus();
  }

  function kalender() {
    var s = stand, z = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Uni ROKA Berlin//Fettabscheider-Planer//DE", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
    var stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    function ev(uid, d, titel, text, rrule) {
      z.push("BEGIN:VEVENT", "UID:" + uid + "@uniroka-berlin.de", "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + ics(d), "DTEND;VALUE=DATE:" + ics(plusTage(d, 1)),
        "SUMMARY:" + titel, "DESCRIPTION:" + text.replace(/,/g, "\\,"));
      if (rrule) z.push(rrule);
      z.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + titel, "TRIGGER:-P2D", "END:VALARM", "END:VEVENT");
    }
    var hinweis = "Fettabscheider NS " + s.ns + ". Uni ROKA Berlin " + F.telefon + " " + F.email;
    ev("leerung-" + ics(s.leerungen[0]), s.leerungen[0], "Fettabscheider leeren", "Rhythmus " + s.rhythmus + ". " + hinweis, "RRULE:FREQ=WEEKLY;INTERVAL=" + s.wochen + ";COUNT=" + s.leerungen.length);
    ev("wartung-" + ics(s.nWart && !s.wartUeber ? s.nWart : heute), s.nWart && !s.wartUeber ? s.nWart : plusTage(heute, 7), "Fettabscheider jährliche Wartung", hinweis, "RRULE:FREQ=YEARLY;COUNT=5");
    ev("general-" + ics(s.nGen && !s.genUeber ? s.nGen : heute), s.nGen && !s.genUeber ? s.nGen : plusTage(heute, 14), "Fettabscheider Generalinspektion (alle 5 Jahre)", hinweis, "");
    z.push("END:VCALENDAR");
    var blob = new Blob([z.join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "fettabscheider-termine.ics";
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function anfrage() {
    var s = stand;
    function d(x) { return x ? x.toLocaleDateString("de-DE") : "weiß ich nicht"; }
    R.mail("Anfrage Fettabscheider NS " + s.ns, [
      "Guten Tag,", "", "bitte machen Sie mir ein Angebot für die Leerung und Wartung unseres Fettabscheiders.", "",
      "Nenngröße: NS " + s.ns,
      "Essensportionen pro Tag, ungefähr: " + s.portionen,
      "Betriebstage pro Woche: " + s.tage,
      s.kueche ? "Art der Küche: " + s.kueche : "",
      "Letzte Leerung: " + d(s.lLeer),
      "Letzte Wartung: " + d(s.lWart),
      "Letzte Generalinspektion: " + d(s.lGen), "",
      "Vorschlag aus dem Planer: Leerung " + s.rhythmus,
      "Nächste Leerung: " + (s.nLeer ? s.nLeer.toLocaleDateString("de-DE") : "so bald wie möglich"),
      "Nächste Wartung: " + (s.nWart && !s.wartUeber ? s.nWart.toLocaleDateString("de-DE") : "überfällig"),
      "Nächste Generalinspektion: " + (s.nGen && !s.genUeber ? s.nGen.toLocaleDateString("de-DE") : "überfällig"), "",
      "Name und Betrieb:", "Adresse:", "Telefon:", "", "Viele Grüße"
    ].filter(function (z) { return z !== null; }));
  }
})();
