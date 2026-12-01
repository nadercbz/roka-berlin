/* Formulare ohne Server: Kontakt, Foto-Anfrage, Rückruf, Kurzbewerbung, Wartungsvertrag.
   Jedes Formular baut eine fertige E-Mail an info@uniroka-berlin.de (mailto) und sagt das offen.
   Pflichtfelder mit sichtbarer Fehlermeldung, die sagt, was zu tun ist. */
(function () {
  "use strict";
  var R = window.ROKA;
  if (!R) return;
  var esc = R.esc, ico = R.ico, F = R.firma;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function wert(form, name) {
    var el = form.elements[name]; if (!el) return "";
    if (el.length && !el.tagName) { /* Radiogruppe oder mehrere Checkboxen */
      var w = []; Array.prototype.forEach.call(el, function (x) { if (x.checked) w.push(x.value); }); return w.join(", ");
    }
    if (el.type === "checkbox") return el.checked ? (el.value || "ja") : "";
    return (el.value || "").trim();
  }

  function pruefen(form) {
    form.querySelectorAll(".fehlertext").forEach(function (x) { x.remove(); });
    form.querySelectorAll(".feld--fehler").forEach(function (x) { x.classList.remove("feld--fehler"); });
    form.querySelectorAll("[aria-invalid]").forEach(function (x) { x.removeAttribute("aria-invalid"); });
    var fehlerListe = [];
    form.querySelectorAll("[data-fehler]").forEach(function (el) {
      if (el.closest("[hidden]")) return;
      var leer = el.type === "checkbox" ? !el.checked : !(el.value || "").trim();
      var falsch = !leer && el.type === "email" && !EMAIL.test(el.value.trim());
      if (el.required && leer || falsch) {
        var feld = el.closest(".feld") || el.closest(".check") || el.parentNode;
        feld.classList.add("feld--fehler");
        var id = (el.id || el.name) + "-fehler";
        var text = falsch ? el.getAttribute("data-fehler-format") || el.getAttribute("data-fehler") : el.getAttribute("data-fehler");
        (feld.classList.contains("check") ? feld : feld).insertAdjacentHTML("beforeend", '<p class="fehlertext" id="' + id + '">' + ico("warnung") + esc(text) + "</p>");
        el.setAttribute("aria-invalid", "true");
        var alt = (el.getAttribute("aria-describedby") || "").replace(id, "").trim();
        el.setAttribute("aria-describedby", (alt + " " + id).trim());
        fehlerListe.push(el);
      }
    });
    var sammel = form.querySelector("[data-sammel]");
    if (sammel) { sammel.hidden = !fehlerListe.length; sammel.textContent = fehlerListe.length ? "Bitte prüfen Sie die markierten Felder." : ""; }
    if (fehlerListe.length) fehlerListe[0].focus();
    return !fehlerListe.length;
  }

  function erfolg(form) {
    var m = form.querySelector("[data-erfolg]");
    if (!m) return;
    m.hidden = false;
    m.innerHTML = "<p>Ihr E-Mail-Programm sollte sich jetzt geöffnet haben. Prüfen Sie die Angaben, hängen Sie bei Bedarf ein Foto an und senden Sie die E-Mail ab.</p>" +
      '<p>Es hat sich nichts geöffnet? Schreiben Sie direkt an <a href="mailto:' + F.email + '">' + F.email + '</a> oder rufen Sie an: <a href="' + F.telefonLink + '">' + F.telefon + "</a>.</p>";
    m.setAttribute("tabindex", "-1"); m.focus();
  }

  var BAUER = {
    kontakt: function (f) {
      var thema = wert(f, "thema") || "Anfrage";
      var rueck = wert(f, "rueckruf");
      return {
        betreff: (rueck ? "Rückruf: " : "") + thema + (wert(f, "ort") ? ", " + wert(f, "ort") : ""),
        text: ["Guten Tag,", "", wert(f, "nachricht"), "",
          "Worum geht es: " + thema,
          "Adresse des Einsatzorts: " + (wert(f, "ort") || "keine Angabe"),
          "Name: " + wert(f, "name"),
          "Telefon: " + wert(f, "telefon"),
          wert(f, "email") ? "E-Mail: " + wert(f, "email") : "",
          rueck ? "Bitte rufen Sie mich zurück." : "", "",
          "Ein Foto vom Problem hänge ich an, wenn vorhanden.", "", "Viele Grüße", wert(f, "name")]
      };
    },
    karriere: function (f) {
      var stelle = wert(f, "stelle");
      return {
        betreff: "Bewerbung: " + stelle,
        text: ["Guten Tag,", "", "ich bewerbe mich als " + stelle + ".", "",
          "Name: " + wert(f, "name"),
          "Telefon: " + wert(f, "telefon"),
          wert(f, "erfahrung") ? "Berufserfahrung: " + wert(f, "erfahrung") : "",
          wert(f, "fuehrerschein") ? "Führerschein: " + wert(f, "fuehrerschein") : "", "",
          wert(f, "nachricht"), "",
          "Meinen Lebenslauf hänge ich an, wenn vorhanden.", "", "Viele Grüße", wert(f, "name")]
      };
    },
    wartung: function (f) {
      return {
        betreff: "Anfrage Wartungsvertrag: " + wert(f, "objekte") + " Objekte" + (wert(f, "firma") ? ", " + wert(f, "firma") : ""),
        text: ["Guten Tag,", "", "wir interessieren uns für einen Wartungsvertrag und bitten um ein Angebot.", "",
          "Zahl der Objekte: " + wert(f, "objekte"),
          wert(f, "straenge") ? "Zahl der Stränge, ungefähr: " + wert(f, "straenge") : "",
          "Gewünschter Rhythmus: " + (wert(f, "rhythmus") || "nach Bestandsaufnahme"),
          "Leistungen: " + (wert(f, "leistung") || "noch offen"),
          wert(f, "lage") ? "Lage der Objekte: " + wert(f, "lage") : "", "",
          wert(f, "nachricht"), "",
          "Firma: " + (wert(f, "firma") || "keine Angabe"),
          "Ansprechpartner: " + wert(f, "name"),
          "Telefon: " + wert(f, "telefon"),
          wert(f, "email") ? "E-Mail: " + wert(f, "email") : "", "",
          "Unsere Objektliste schicken wir als Anhang mit.", "", "Viele Grüße", wert(f, "name")]
      };
    }
  };

  document.querySelectorAll("form[data-mailform]").forEach(function (form) {
    var art = form.getAttribute("data-mailform");
    form.setAttribute("novalidate", "");
    /* Vorbelegung aus der Adresse: ?thema=Kanal-TV-Inspektion, ?rueckruf=1, ?stelle=lkw */
    var thema = R.param("thema");
    if (thema && form.elements.thema) {
      Array.prototype.forEach.call(form.elements.thema.options || [], function (o) { if (o.value.toLowerCase().indexOf(thema.toLowerCase()) === 0 || o.getAttribute("data-kurz") === thema) form.elements.thema.value = o.value; });
    }
    if (R.param("rueckruf") && form.elements.rueckruf) form.elements.rueckruf.checked = true;
    var stelle = R.param("stelle");
    if (stelle && form.elements.stelle) Array.prototype.forEach.call(form.elements.stelle, function (r) { if (r.getAttribute("data-kurz") === stelle) r.checked = true; });
    /* Führerschein nur bei LKW-Fahrer */
    var fs = form.querySelector("[data-nur-lkw]");
    function lkw() { if (fs) fs.hidden = !/LKW/.test(wert(form, "stelle")); }
    form.addEventListener("change", lkw); lkw();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!pruefen(form)) return;
      var m = BAUER[art](form);
      R.mail(m.betreff, m.text.filter(function (z, i, a) { return !(z === "" && a[i - 1] === ""); }));
      erfolg(form);
    });
  });

  /* Einfache Mail-Knöpfe ohne Formular (Foto schicken, Rückruf) */
  document.querySelectorAll("[data-mailknopf]").forEach(function (b) {
    b.addEventListener("click", function (e) {
      e.preventDefault();
      var art = b.getAttribute("data-mailknopf");
      if (art === "foto") R.mail("Foto vom Problem", ["Guten Tag,", "", "anbei ein Foto vom Problem.", "", "Was ist betroffen:", "Adresse des Einsatzorts:", "Telefon für Rückfragen:", "", "Viele Grüße"]);
      if (art === "rueckruf") R.mail("Bitte um Rückruf", ["Guten Tag,", "", "bitte rufen Sie mich zurück.", "", "Name:", "Telefon:", "Worum geht es:", "Gut erreichbar ab:", "", "Viele Grüße"]);
    });
  });
})();
