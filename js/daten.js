/* Uni ROKA Berlin, zentrale Inhalte und Kontaktdaten.
   Einzige Quelle für Telefon, E-Mail, Adresse, Leistungen, Soforthilfe, Haus im Schnitt,
   Simulator, Planer, Zertifikate, Kunden und Einsatzgebiet. Texte aus 01_Recherche/TEXTE_START.md
   und TEXTE_SEITEN.md (wörtlich). Nichts erfinden: offene Angaben stehen in OFFEN.md, nicht hier. */
window.ROKA = {
  /* Bei neuen Bildern oder einer neuen Hero Bildfolge hochzählen, damit Browser neu laden */
  version: { medien: "20261201d", frames: "20261201c" },

  firma: {
    name: "Uni ROKA Berlin GmbH",
    kurz: "Uni ROKA",
    strasse: "Straße 40 Nr. 22",
    plz: "13129",
    ort: "Berlin",
    ortsteil: "Blankenburg",
    telefon: "030 36 28 56 56",
    telefonLink: "tel:+493036285656",
    email: "info@uniroka-berlin.de",
    seit: "1995",
    gegruendet: "21.07.1995",
    leitsatz: "Qualität statt Quantität.",
    notdienst: "24 Stunden, 365 Tage, auch an Sonn- und Feiertagen",
    anfahrt: "In Berlin meist innerhalb von 2 Stunden bei Ihnen.",
    geschaeftsfuehrung: ["Jörn Haubert", "Philipp Haubert"],
    sekretariat: "Daniela Haubert",
    register: "Amtsgericht Charlottenburg, HRB 58025",
    ustid: "DE175940281",
    instagram: "https://www.instagram.com/uni_roka_berlin_gmbh/",
    facebook: "https://www.facebook.com/p/Uni-Roka-Berlin-GmbH-100076101651060/"
  },

  status: {
    lang: "Notdienst jetzt erreichbar",
    kurz: "Jetzt erreichbar",
    detail: "Rund um die Uhr, auch an Sonn- und Feiertagen.",
    aria: "Status: Der Notdienst ist jetzt erreichbar."
  },

  nav: [
    { text: "Leistungen", menue: "leistungen" },
    { text: "Notdienst", href: "notdienst.html" },
    { text: "Für Verwalter", href: "rohrwartung.html" },
    { text: "Über uns", href: "ueber-uns.html" },
    { text: "Karriere", href: "karriere.html" }
  ],

  leistungen: [
    { id: "rohrreinigung", href: "rohrreinigung.html", icon: "wc", titel: "Rohrreinigung & Verstopfung", kurzname: "Rohrreinigung",
      text: "WC, Küche, Dusche oder Fallrohr. Wir lösen Verstopfungen elektromechanisch oder mit 170 bar Hochdruck, rund um die Uhr.", link: "Mehr zur Rohrreinigung" },
    { id: "kanal-tv", href: "kanal-tv-inspektion.html", icon: "kamera", titel: "Kanal-TV-Inspektion", kurzname: "Kanal-TV-Inspektion",
      text: "Unsere Kamera fährt durch Rohr und Kanal, handgeführt oder selbstfahrend. Risse, Wurzeln, Versatz und Ablagerungen sehen Sie auf dem Bildschirm.", link: "Mehr zur Kamera-Inspektion" },
    { id: "fettabscheider", href: "fettabscheider.html", icon: "fettabscheider", titel: "Fettabscheider", kurzname: "Fettabscheider",
      text: "Entleerung und Reinigung nach DIN 4040-100, jährliche Wartung und Generalinspektion alle 5 Jahre. Als zertifizierter Entsorgungsfachbetrieb mit B.E.W. Fachkunde.", link: "Mehr zum Fettabscheider" },
    { id: "hebeanlagen", href: "hebeanlagen.html", icon: "hebeanlage", titel: "Hebeanlagen", kurzname: "Hebeanlagen",
      text: "Die Hebeanlage pumpt Abwasser aus dem Keller zum Kanal. Wir bauen sie ein, reparieren und warten sie.", link: "Mehr zu Hebeanlagen" },
    { id: "rohrwartung", href: "rohrwartung.html", icon: "vertrag", titel: "Rohrwartung & Verträge", kurzname: "Rohrwartung",
      text: "Vorbeugende Reinigung zu Sonderkonditionen. Für Hausverwaltungen, Gewerbe und Gastronomie.", link: "Mehr zur Rohrwartung" },
    { id: "rohrortung", href: "rohrortung.html", icon: "ortung", titel: "Rohrortung & Sanitär", kurzname: "Rohrortung & Sanitär",
      text: "Wir finden heraus, wo eine Leitung verläuft. Dazu Kleinreparaturen, Badsanierung sowie Neubau und Wartung von Heizungsanlagen.", link: "Mehr zu Rohrortung & Sanitär" }
  ],

  /* Soforthilfe-Assistent (notdienst.html). dringlichkeit: "hoch" oder "mittel" laut Text.
     frageWasser: die Frage "Steigt das Wasser..." aus notdienst.sofort, Antwort Ja hebt auf "hoch". */
  soforthilfe: {
    faelle: [
      { id: "wc", icon: "wc", titel: "WC", hinweis: "Wasser steigt oder läuft nicht ab", dringlichkeit: "hoch", frageWasser: true,
        tipps: ["Spülen Sie nicht mehr. Jede weitere Spülung kann das Becken überlaufen lassen.",
                "Steht das Wasser nicht bis zum Rand, nehmen Sie eine Saugglocke. Fest auf den Abfluss setzen und mehrmals kräftig drücken und ziehen.",
                "Prüfen Sie Waschbecken und Dusche. Laufen auch sie schlecht ab, sitzt die Verstopfung tiefer in der Leitung."],
        nicht: ["Keinen chemischen Abflussreiniger ins Becken geben, erst recht nicht bei stehendem Wasser.",
                "Nicht mit Drahtbügeln oder harten Gegenständen stochern. Das beschädigt Keramik und Dichtungen."],
        anruf: "Läuft das WC nach einigen Versuchen mit der Saugglocke nicht ab oder steigt das Wasser, rufen Sie uns an. Wir sind rund um die Uhr erreichbar." },
      { id: "kueche", icon: "spuele", titel: "Küchenspüle", hinweis: "Wasser steht im Becken", dringlichkeit: "mittel", frageWasser: true,
        tipps: ["Gießen Sie kein Wasser nach und starten Sie keine Spülmaschine.",
                "Stellen Sie einen Eimer unter den Siphon, schrauben Sie ihn von Hand auf und säubern Sie ihn.",
                "Bei einem Doppelbecken: Halten Sie den zweiten Abfluss mit einem feuchten Tuch zu und setzen Sie die Saugglocke an."],
        nicht: ["Chemischen Abflussreiniger nicht auf stehendes Wasser gießen. Er kann spritzen und die Haut verätzen.",
                "Kein kochendes Wasser in den Abfluss. Kunststoffrohre können davon Schaden nehmen."],
        anruf: "Ist der Siphon sauber und das Wasser steht trotzdem, sitzt die Verstopfung in der Leitung in der Wand. Dann rufen Sie uns an." },
      { id: "dusche", icon: "dusche", titel: "Dusche oder Badewanne", hinweis: "Wasser läuft langsam ab", dringlichkeit: "mittel", frageWasser: true,
        tipps: ["Nehmen Sie Sieb oder Abdeckung ab und ziehen Sie Haare heraus, am besten mit Handschuhen.",
                "Halten Sie den Überlauf mit einem feuchten Tuch zu und setzen Sie die Saugglocke auf den Abfluss.",
                "Duschen Sie nicht weiter, bis das Wasser abgelaufen ist."],
        nicht: ["Abflussreiniger und Hausmittel nicht mischen. Dabei können ätzende Dämpfe entstehen.",
                "Keine Drahtbügel in den Ablauf schieben. Sie können sich verhaken und den Ablauf beschädigen."],
        anruf: "Kommt in Dusche oder Wanne Wasser hoch, wenn jemand das WC oder das Waschbecken benutzt, ist die gemeinsame Leitung verstopft. Dann rufen Sie bitte sofort an." },
      { id: "keller", icon: "bodenablauf", titel: "Keller oder Gully", hinweis: "Wasser kommt aus dem Bodenablauf", dringlichkeit: "hoch", frageWasser: true,
        tipps: ["Betreten Sie den Keller nur, wenn kein Wasser an Steckdosen, Geräten oder Verteilern steht.",
                "Bitten Sie alle im Haus, kein Wasser mehr laufen zu lassen. Waschmaschine und Spülmaschine bleiben aus.",
                "Stellen Sie Dinge vom Boden nach oben. Hat der Ablauf einen Rückstauverschluss mit Handhebel, schließen Sie ihn."],
        nicht: ["Nicht durch Wasser gehen, wenn Strom im Spiel sein könnte.",
                "Keine Chemie in den Gully. Sie verteilt sich im stehenden Wasser und gefährdet alle, die hineinfassen."],
        anruf: "Wasser im Keller wartet nicht. Rufen Sie uns jetzt an, wir kommen mit Spülfahrzeug und Kamera." },
      { id: "hof", icon: "schacht", titel: "Hof oder Kanal", hinweis: "Schacht oder Hofeinlauf läuft über", dringlichkeit: "hoch", frageWasser: true,
        tipps: ["Halten Sie Abstand und sichern Sie die Stelle, damit niemand hineintritt. Kinder und Tiere bleiben weg.",
                "Sagen Sie den Hausbewohnern Bescheid, damit sie bis zu unserer Ankunft möglichst wenig Wasser ablaufen lassen.",
                "Machen Sie ein Foto. Es hilft uns, die Lage einzuschätzen."],
        nicht: ["Den Schachtdeckel nicht allein anheben. Er ist schwer und kann beim Fallen verletzen.",
                "Niemals in einen Schacht steigen. Dort können sich gefährliche Gase sammeln."],
        anruf: "Läuft ein Schacht oder Hofeinlauf über, rufen Sie bitte sofort an. Für Kanäle haben wir Kanalreinigungs- und Spülfahrzeuge." },
      { id: "geruch", icon: "geruch", titel: "Geruch aus dem Abfluss", hinweis: "Es riecht unangenehm nach Abwasser", dringlichkeit: "mittel", frageWasser: false,
        tipps: ["Lassen Sie in selten genutzte Abflüsse Wasser laufen, etwa im Gästebad oder im Bodenablauf. Ist der Siphon ausgetrocknet, steigt der Geruch auf.",
                "Lüften Sie gut.",
                "Reinigen Sie den Siphon unter dem Waschbecken oder der Spüle."],
        nicht: ["Den Geruch nicht mit Duftspray oder Chemie im Abfluss überdecken.",
                "Riecht es nach Gas, gilt der Sicherheitshinweis oben: Haus verlassen und von draußen die 112 anrufen."],
        anruf: "Bleibt der Geruch, obwohl alle Abflüsse Wasser haben, kann die Leitung beschädigt oder belegt sein. Rufen Sie an, dann schauen wir mit der Kamera nach." }
    ],
    frage: "Steigt das Wasser oder läuft es schon über?",
    stufen: {
      hoch: { name: "Hoch", text: "Bitte rufen Sie jetzt an." },
      mittel: { name: "Mittel", text: "Oft können Sie selbst etwas tun. Hilft das nicht, rufen Sie an." }
    },
    mieter: "Sie wohnen zur Miete? Sagen Sie auch Ihrer Hausverwaltung Bescheid."
  },

  /* Haus im Schnitt. ziel = Leistungsseite. Positionen der Platzhalterzeichnung rechnet haus.js selbst,
     bei echten Renders kommen sie aus assets/haus/hotspots.json (Anteile 0 bis 1). */
  haus: {
    stellen: [
      { id: "fallrohr", titel: "Fallrohr", ziel: "rohrreinigung.html", link: "Zur Rohrreinigung",
        text: "Das senkrechte Rohr nimmt das Abwasser aller Etagen auf. Sitzt unten eine Verstopfung, kommt das Wasser meist zuerst in den unteren Wohnungen hoch. Wir reinigen das Fallrohr elektromechanisch oder mit Hochdruck." },
      { id: "kuechenleitung", titel: "Küchenleitung", ziel: "rohrreinigung.html", link: "Zur Rohrreinigung",
        text: "Fett und Speisereste setzen sich an der Rohrwand ab. Das Wasser läuft erst langsam ab, irgendwann gar nicht mehr. Wir lösen die Schicht und spülen die Leitung frei." },
      { id: "fettabscheider", titel: "Fettabscheider unter dem Restaurant", ziel: "fettabscheider.html", link: "Zum Fettabscheider",
        text: "Er hält das Fett aus der Gastroküche zurück, bevor es in den Kanal gelangt. Wir leeren und reinigen ihn nach DIN 4040-100, warten ihn jährlich und übernehmen die Generalinspektion alle 5 Jahre." },
      { id: "hebeanlage", titel: "Hebeanlage im Keller", ziel: "hebeanlagen.html", link: "Zu den Hebeanlagen",
        text: "Liegt ein Ablauf tiefer als der Kanal, pumpt die Hebeanlage das Abwasser nach oben. Fällt sie aus, kann der Keller volllaufen. Wir bauen Hebeanlagen ein, reparieren und warten sie." },
      { id: "grundleitung", titel: "Grundleitung", ziel: "kanal-tv-inspektion.html", link: "Zur Kanal-TV-Inspektion",
        text: "Sie liegt unter dem Kellerboden und sammelt das Abwasser des ganzen Hauses. Hier stören Ablagerungen, Wurzeln oder versetzte Rohrstücke. Mit der TV-Kamera sehen wir, was los ist, und reinigen mit 170 bar Hochdruck." },
      { id: "revisionsschacht", titel: "Revisionsschacht", ziel: "kanal-tv-inspektion.html", link: "Zur Kanal-TV-Inspektion",
        text: "Der Schacht ist der Zugang zur Grundleitung. Steht darin Wasser, ist die Leitung dahinter verstopft. Von hier aus setzen wir Düse und Kamera an." },
      { id: "hausanschluss", titel: "Hausanschluss zum Straßenkanal", ziel: "rohrreinigung.html", link: "Zur Kanalreinigung",
        text: "Hier verlässt das Abwasser das Grundstück und fließt in den öffentlichen Kanal unter der Straße. Ist der Anschluss zu, staut sich alles zurück ins Haus. Mit dem Spülfahrzeug und der Kamera machen wir ihn wieder frei." }
    ]
  },

  /* Kanal-TV-Simulator. Beispielbefahrung, keine echte Haltung. Kürzel nach DIN EN 13508-2 (von ROKA prüfen lassen, OFFEN.md). */
  simulator: {
    laenge: 30.0,
    haltung: "Schacht 1 nach Schacht 2",
    nennweite: "DN 150",
    material: "Steinzeug",
    neigung: 1.5,
    schaeden: [
      { m: 4.2, kuerzel: "BBC", name: "Ablagerung und Inkrustation", kurz: "Ablagerung", lage: 200, ziel: "rohrreinigung.html", zielText: "Zur Rohrreinigung",
        ursache: "Über Jahre setzen sich Kalk, Urinstein und andere Stoffe aus dem Abwasser an der Rohrwand fest und werden hart.",
        risiko: "Der Querschnitt wird immer enger. Das Wasser läuft langsamer ab, und schon kleine Mengen Papier oder Fett können das Rohr verschließen.",
        roka: "Je nach Rohr und Härte der Ablagerung lösen wir sie elektromechanisch oder mit Hochdruck bei 170 bar. Danach prüfen wir mit der Kamera, ob die Rohrwand wieder frei ist." },
      { m: 12.4, kuerzel: "BAB", name: "Riss", kurz: "Riss", lage: 40, ziel: "rohrwartung.html", zielText: "Zur Rohrwartung",
        ursache: "Alter und Materialermüdung, Druck vom Verkehr über der Leitung, Bewegungen im Boden oder Wurzeln, die von außen drücken.",
        risiko: "Durch den Riss kann Abwasser ins Erdreich laufen und Erde ins Rohr gespült werden. Mit der Zeit entstehen Hohlräume unter dem Boden, Wurzeln finden einen Weg hinein, und der Riss wird größer.",
        roka: "Wir halten den Riss mit seiner Lage im Protokoll fest und beurteilen, wie ernst er ist. Danach besprechen wir mit Ihnen, ob die Stelle beobachtet oder saniert werden sollte." },
      { m: 18.05, kuerzel: "BBA", name: "Wurzeleinwuchs", kurz: "Wurzeln", lage: 320, ziel: "rohrreinigung.html", zielText: "Zur Rohrreinigung",
        ursache: "Wurzeln suchen Wasser. Über undichte Rohrverbindungen und Risse wachsen sie ins Rohr und breiten sich dort aus.",
        risiko: "Die Wurzeln fangen Papier und Schmutz auf, das Rohr verstopft. Weil sie weiterwachsen, drücken sie die Verbindung immer weiter auf.",
        roka: "Wir entfernen den Einwuchs aus der Leitung und zeigen Ihnen mit der Kamera, wo die Wurzeln eindringen. Damit wissen Sie, welche Stelle dauerhaft abgedichtet werden muss." },
      { m: 23.6, kuerzel: "BAJ", name: "Versatz an der Muffe", kurz: "Versatz", lage: 120, ziel: "rohrwartung.html", zielText: "Zur Rohrwartung",
        ursache: "Zwei Rohrstücke sind an ihrer Verbindung gegeneinander verrutscht, etwa durch Setzungen im Boden, Bauarbeiten in der Nähe oder Wurzeln.",
        risiko: "An der Kante bleiben Schmutz und Papier hängen, es kommt immer wieder zu Verstopfungen. Oft ist die Verbindung an dieser Stelle auch undicht.",
        roka: "Wir dokumentieren den Versatz mit Meterangabe und reinigen die Stelle, damit das Wasser wieder frei läuft. Ob eine Sanierung nötig ist, besprechen wir mit Ihnen anhand der Bilder." },
      { m: 27.1, kuerzel: "BBB", name: "Fettablagerung", kurz: "Fett", lage: 240, ziel: "fettabscheider.html", zielText: "Zum Fettabscheider",
        ursache: "Fett aus der Küche ist warm noch flüssig, kühlt im Rohr ab und setzt sich an der Wand fest. Dort verbindet es sich mit Speiseresten. In der Gastronomie kommt das besonders vor, wenn der Fettabscheider zu selten geleert wird.",
        risiko: "Die Fettschicht wächst, bis das Rohr verstopft. Dazu kommen Gerüche und im schlimmsten Fall Rückstau in Küche oder Keller.",
        roka: "Wir spülen das Fett mit Hochdruck aus der Leitung. In Gastronomiebetrieben prüfen wir außerdem, ob der Fettabscheider oft genug geleert wird, und übernehmen auf Wunsch die regelmäßige Leerung." }
    ]
  },

  /* Fettabscheider-Planer. Rhythmus nie länger als 4 Wochen (DIN 4040-100: mindestens monatlich).
     Die Schwellen sind eine Orientierung und noch nicht von ROKA freigegeben (OFFEN.md, Annahme A4).
     kennzahl = Portionen pro Tag x Betriebstage pro Woche / Nenngröße */
  planer: {
    nenngroessen: [1, 2, 3, 4, 7, 10, 15, 20, 25],
    kuechen: ["Restaurant", "Imbiss", "Kantine", "Hotel", "Bäckerei oder Fleischerei", "Sonstiges"],
    regeln: [
      { abKennzahl: 300, wochen: 1, text: "jede Woche" },
      { abKennzahl: 100, wochen: 2, text: "alle 2 Wochen" },
      { abKennzahl: 0, wochen: 4, text: "alle 4 Wochen" }
    ],
    wartungMonate: 12,
    generalJahre: 5
  },

  zertifikate: [
    { titel: "Entsorgungsfachbetrieb", text: "Zertifiziert durch die iwa, seit 2014.", bild: "assets/zertifikate/bild-zertifikat-entsorgungsfachbetrieb.webp", w: 800, h: 1136 },
    { titel: "B.E.W. Fachkunde Abscheideranlagen", text: "Für die Generalinspektion von Fettabscheidern nach DIN 4040-100.", bild: "assets/zertifikate/fachkunde-zertifikat-abscheideranlagen.webp", w: 800, h: 1137 },
    { titel: "REDcert-EU", text: "Zertifikat 2025.", bild: "assets/zertifikate/certificate_redcert-eu_uniroka_4059_2025.webp", w: 826, h: 1168 },
    { titel: "Wartung und Instandhaltung von Abwasserpumpenstationen", text: "Für die Wartung von Hebeanlagen und Pumpstationen.", bild: "assets/zertifikate/zertifikat-wartung-instandhaltung-abwasserpumpenstationen.webp", w: 576, h: 862 }
  ],

  kunden: [
    "Albert Schweitzer Stiftung Wohnen & Betreuen", "BBB Management", "Certus Gebäude Service", "Deka Immobilien Investment",
    "Deutscher Sparkassen- und Giroverband", "Dr. Upmeier Immobilienservice", "Dussmann Service, NL Berlin/Brandenburg",
    "ECE Projektmanagement", "GbR A.T. Beteiligungs", "Karls Markt OHG Elstal/Döbeln", "Namos Verwaltungs-Immobilien",
    "RGM Facility Management", "WISAG Gebäude- und Betriebstechnik Berlin-Brandenburg", "WISAG Gebäudetechnik Mitteldeutschland"
  ],

  /* Einsatzgebiet. Berliner PLZ 10115 bis 14199 = Berlin. Bezirk nur, wo der PLZ Bereich eindeutig einem Bezirk zugeordnet ist,
     sonst steht "Berlin". Umland = Brandenburger Bereiche 14200 bis 16999. Keine Anfahrtszeiten je Bezirk. */
  gebiet: {
    berlin: [10115, 14199],
    umland: [[14200, 16999]],
    bezirke: [
      { id: "mitte", name: "Mitte", plz: [[10115, 10119], [10178, 10179], [10551, 10559], [13347, 13359]] },
      { id: "fk", name: "Friedrichshain-Kreuzberg", plz: [[10243, 10249], [10961, 10969], [10997, 10999]] },
      { id: "pankow", name: "Pankow", plz: [[10405, 10439], [13086, 13089], [13125, 13129], [13156, 13189]] },
      { id: "cw", name: "Charlottenburg-Wilmersdorf", plz: [[10585, 10589], [10623, 10629], [10707, 10719], [14050, 14059], [14193, 14199]] },
      { id: "spandau", name: "Spandau", plz: [[13581, 13599], [14089, 14089]] },
      { id: "sz", name: "Steglitz-Zehlendorf", plz: [[12163, 12169], [12203, 12209], [12247, 12249], [14109, 14109], [14129, 14129], [14163, 14169]] },
      { id: "ts", name: "Tempelhof-Schöneberg", plz: [[10777, 10789], [10823, 10829], [12099, 12105], [12157, 12161], [12277, 12279], [12305, 12309]] },
      { id: "neukoelln", name: "Neukölln", plz: [[12043, 12059], [12347, 12359]] },
      { id: "tk", name: "Treptow-Köpenick", plz: [[12435, 12439], [12459, 12459], [12487, 12489], [12524, 12527], [12555, 12559], [12587, 12589]] },
      { id: "mh", name: "Marzahn-Hellersdorf", plz: [[12619, 12629], [12679, 12689]] },
      { id: "lichtenberg", name: "Lichtenberg", plz: [[10315, 10319], [10365, 10369], [13051, 13059]] },
      { id: "reinickendorf", name: "Reinickendorf", plz: [[13403, 13409], [13435, 13439], [13465, 13469], [13503, 13509]] }
    ]
  },

  /* Optionale Medien, die erst später kommen. Echte Liste steht in assets/medien.json (tools/medien_liste.py). */
  film: { mp4: "assets/film/roka-imagefilm.mp4", poster: "assets/film/poster.webp", posterErsatz: "assets/img/rohr-sauber.webp", vtt: "assets/film/roka-imagefilm.vtt" }
};
