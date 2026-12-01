/* Soforthilfe-Assistent (notdienst.html): Was ist betroffen, wie schlimm, was jetzt.
   Höchstens 3 Schritte, alles per Tastatur, Ergebnis wird über aria-live angesagt.
   Inhalte aus ROKA.soforthilfe in js/daten.js. ?fall=wc springt direkt in den Fall. */
(function () {
  "use strict";
  var R = window.ROKA;
  var box = document.querySelector("[data-assistent]");
  if (!box || !R) return;
  var S = R.soforthilfe, F = R.firma, esc = R.esc, ico = R.ico;
  var schritte = box.querySelectorAll(".fortschritt li");
  var linie = box.querySelector(".fortschritt-linie");
  var buehne = box.querySelector(".assistent-buehne");
  var ansage = box.querySelector("[data-ansage]");
  var zustand = { fall: null, wasser: null };

  function fall() { return S.faelle.filter(function (f) { return f.id === zustand.fall; })[0]; }
  function station(n) {
    schritte.forEach(function (li, i) { li.classList.toggle("erreicht", i < n); if (i === n - 1) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); });
    linie.style.width = n <= 1 ? "0" : "calc(" + ((n - 1) * 33.333) + "% - " + (n === 3 ? 0 : 0) + "px)";
  }
  function zeigen(html, n, titelFokus) {
    buehne.innerHTML = '<div class="schritt schritt-ein" tabindex="-1">' + html + "</div>";
    station(n);
    if (titelFokus) { var h = buehne.querySelector("h2, h3"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); } }
  }

  function schritt1(fokus) {
    zustand.wasser = null;
    var html = '<h2 id="frage-fall">Was ist verstopft?</h2><ul class="faelle" aria-labelledby="frage-fall">' + S.faelle.map(function (f) {
      return '<li><button type="button" class="fall" data-fall="' + f.id + '" aria-pressed="' + (zustand.fall === f.id) + '">' + ico(f.icon, "ico--32") +
        "<span><strong>" + esc(f.titel) + "</strong><small>" + esc(f.hinweis) + '</small></span><span class="station" aria-hidden="true"></span></button></li>';
    }).join("") + "</ul>";
    zeigen(html, 1, fokus);
    ansage.textContent = "";
  }

  function schritt2() {
    var f = fall();
    if (!f.frageWasser) { ergebnis(); return; }
    var html = '<h2 id="frage-wasser">' + esc(S.frage) + "</h2>" +
      '<p class="hilfe">' + esc(f.titel) + "</p>" +
      '<div class="kapseln" role="group" aria-labelledby="frage-wasser">' +
        '<button type="button" class="kapsel-knopf" data-wasser="ja" aria-pressed="' + (zustand.wasser === "ja") + '">Ja</button>' +
        '<button type="button" class="kapsel-knopf" data-wasser="nein" aria-pressed="' + (zustand.wasser === "nein") + '">Nein</button>' +
      "</div>" +
      '<button type="button" class="zurueck-link" data-zurueck="1">Andere Auswahl treffen</button>';
    zeigen(html, 2, true);
  }

  function ergebnis() {
    var f = fall();
    var stufe = f.dringlichkeit;
    if (zustand.wasser === "ja") stufe = "hoch";
    var st = S.stufen[stufe];
    var hoch = stufe === "hoch";
    var mailText = ["Guten Tag,", "", "betroffen ist: " + f.titel + ".", zustand.wasser === "ja" ? "Das Wasser steigt oder läuft über." : "", "",
      "Adresse des Einsatzorts:", "", "Telefon für Rückfragen:", "", "Das Foto hänge ich an.", "", "Viele Grüße"].filter(function (z, i, a) { return !(z === "" && a[i - 1] === ""); });
    var html = '<div class="ergebnis ' + (hoch ? "ergebnis--hoch alarm" : "ergebnis--mittel") + '">' +
      '<p class="ergebnis-stufe">' + ico(hoch ? "warnung" : "haken") + "Dringlichkeit: " + esc(st.name) + "</p>" +
      "<h3>" + esc(st.text) + "</h3>" +
      '<a class="knopf ' + (hoch ? "knopf--riesig knopf--schacht" : "knopf--riesig") + '" href="' + F.telefonLink + '" aria-label="Uni ROKA jetzt anrufen, Telefon ' + F.telefon + '">' + ico("hoerer") + '<span class="tel-zahl">' + F.telefon + "</span></a>" +
      '<div class="ergebnis-spalten">' +
        "<div><h4>Das können Sie jetzt tun</h4><ol>" + f.tipps.map(function (t) { return "<li><span>" + esc(t) + "</span></li>"; }).join("") + "</ol></div>" +
        '<div><h4>Bitte nicht</h4><ul class="nicht">' + f.nicht.map(function (t) { return "<li>" + ico("nicht") + "<span>" + esc(t) + "</span></li>"; }).join("") + "</ul></div>" +
      "</div>" +
      '<div class="ergebnis-anruf"><h4>Wann Sie anrufen sollten</h4><p>' + esc(f.anruf) + "</p></div>" +
      '<div class="knopf-reihe"><button type="button" class="knopf knopf--zweit" data-foto>' + ico("foto") + "Foto per E-Mail schicken</button>" +
      '<button type="button" class="zurueck-link" data-neu="1">Andere Auswahl treffen</button></div>' +
      '<p class="klein">Öffnet Ihr E-Mail-Programm. Foto dort anhängen.</p>' +
      '<p class="ergebnis-mieter">' + esc(S.mieter) + "</p></div>";
    zeigen(html, 3, true);
    ansage.textContent = "Ergebnis für " + f.titel + ": Dringlichkeit " + st.name + ". " + st.text;
    buehne.querySelector("[data-foto]").addEventListener("click", function () { R.mail("Foto vom Problem: " + f.titel, mailText); });
    try { history.replaceState(null, "", "?fall=" + f.id + "#soforthilfe"); } catch (e) {}
  }

  buehne.addEventListener("click", function (e) {
    var b = e.target.closest("[data-fall]");
    if (b) { zustand.fall = b.getAttribute("data-fall"); schritt2(); return; }
    var w = e.target.closest("[data-wasser]");
    if (w) { zustand.wasser = w.getAttribute("data-wasser"); ergebnis(); return; }
    if (e.target.closest("[data-zurueck]") || e.target.closest("[data-neu]")) {
      try { history.replaceState(null, "", window.location.pathname + "#soforthilfe"); } catch (er) {}
      schritt1(true);
    }
  });
  /* Klick auf eine erreichte Station geht dorthin zurück */
  schritte.forEach(function (li, i) {
    li.addEventListener("click", function () { if (i === 0 && li.classList.contains("erreicht")) schritt1(true); if (i === 1 && zustand.fall && fall().frageWasser && li.classList.contains("erreicht")) schritt2(); });
  });

  var p = R.param && R.param("fall");
  if (p && S.faelle.some(function (f) { return f.id === p; })) { zustand.fall = p; schritt2(); }
  else schritt1(false);
})();
