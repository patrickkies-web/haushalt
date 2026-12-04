# Täglicher Abruf

So wird die Erfassungsdatei `erfasst/line6-hx-stomp.json` auf den Stand von Kleinanzeigen gebracht. Die App liest sie beim Öffnen: Preisänderungen trägt sie ein, verschwundene Inserate legt sie ins Archiv, neue erscheinen unter „Erfassen“.

## 1. Trefferlisten lesen

Nur diese Form abrufen, mit WebFetch: `https://www.kleinanzeigen.de/s-<begriffe-mit-bindestrichen>/k0`. Filter- und Seiten-Links (`/seite:2/`, `/anbieter:privat/` usw.) sind per robots.txt gesperrt; nicht umgehen, auch nicht über andere Wege.

Diese Suchen, höchstens fünf gleichzeitig; schlägt eine fehl, einmal einzeln wiederholen:

```
line6-hx-stomp      line-6-hx-stomp      hx-stomp-line6      line6-stomp-hx
hx-stomp-xl-line    stomp-xl-hx          helix-stomp-hx      stomp-hx-helix
limited-edition-hx-stomp                 hx-stomp-limited    hx-stomp-netzteil
```

Je Seite die Rohliste verlangen: Anzeigen-ID | Titel | Preis | zweiter (alter) Preis | VB | PLZ Ort | Datum wie angezeigt | Link-Pfad.

**Frische prüfen.** Manchmal kommt eine alte Kopie. Steht auf anderen Seiten „Heute“ oder „Gestern“, die jüngste Anzeige dieser Seite ist aber Wochen alt, zählt die Seite nicht. Dann mit anderer Wortreihenfolge neu abrufen.

## 2. Abgleich

Für jedes aktive Inserat der Datei (Einträge ohne `"status": "archiv"`):

- **In einer frischen Liste gefunden:** unter `seen` mit dem Preis von heute.
- **Nicht gefunden:** gezielt suchen, mit zwei bis vier kennzeichnenden Wörtern aus seinem Titel, z. B. `s-hx-stomp-etliche-kabel/k0`. Gefunden: `seen`. In einer frischen gezielten Liste nicht gefunden: `gone`. Konnte nicht sauber geprüft werden: weglassen, es wird als „unklar“ gemeldet.
- **Gelöscht und neu eingestellt:** Hat ein neues Inserat dieselbe Ortsnummer (letzter Teil des Links, z. B. `-17516`), denselben Verkäufer (aktiv seit, Auszeichnungen) und denselben Text wie ein verschwundenes, ist es dasselbe Gerät: unter `relist` eintragen, mit `as` = neue ID und `endedAt` = Einstellzeit des neuen, falls „Heute, HH:MM“ oder „Gestern, HH:MM“ angezeigt wird. Das neue Inserat kommt zusätzlich unter `new`.

## 3. Neue Inserate

Aufnehmen: Line 6 HX Stomp, HX Stomp XL und Sonderfarben, privat oder gewerblich. Nicht aufnehmen: Zubehör allein (Fußschalter, Netzteile, Taschen, Controller), Gesuche, Tauschangebote, Pakete, in denen das HX Stomp nicht die Hauptsache ist.

Jede neue Anzeige einzeln öffnen und lesen. Eintrag:

| Feld | Inhalt |
|---|---|
| `id`, `url` | Anzeigen-ID und Link `https://www.kleinanzeigen.de/s-anzeige/<slug>/<id>-<kat>-<ort>` ohne Zusätze |
| `title`, `place` | wie angezeigt, Ort mit PLZ |
| `price`, `priceType` | ganze Euro; `fest` oder `vb` |
| `postedAt` | Datum der Anzeige, `JJJJ-MM-TT` |
| `kaCondition` | Feld „Zustand“ von Kleinanzeigen |
| `shipping`, `shippingNote` | `versand` oder `abholung`; z. B. „Versand ab 1,99 €“ |
| `sellerType`, `sellerSince`, `sellerBadges`, `sellerAds`, `photos` | privat/gewerblich, „Aktiv seit“ als `JJJJ-MM-TT`, Auszeichnungen, Zahl der Anzeigen, Zahl der Fotos |
| `summary` | ein bis zwei Sätze in eigenen Worten |
| `criteria` | nur, was der Text ausdrücklich sagt, jeweils `{"v": …, "src": "text"}` |
| `prices` | nur bei durchgestrichenem alten Preis: `[{"price": alt, "at": "<postedAt>T12:00:00+01:00", "note": "laut Anzeige vorher"}, {"price": neu, "at": <Abrufzeit>, "note": "Datum der Senkung unbekannt"}]` |

**Keine Namen von Verkäufern** speichern, das Repository ist öffentlich.

Kriterien: `variante` standard | limited | xl · `netzteil`, `usb`, `ovp`, `rechnung`, `garantie`, `funktion`, `klett` ja | nein · `zubehoer` Liste aus tasche, fussschalter, expression, kabel, sonstiges · `kaufjahr` als Jahr.

`zustand` in Punkten, nur am Gerät, im Zweifel die niedrigere Stufe:
5 unbenutzt, keine Spur · 4 benutzt, Text nennt keine Spur („keine Mängel“, „wie neu“) · 3 jede genannte Spur, auch „kaum Gebrauchsspuren“, Kratzer, Klett · 2 deutliche Spuren (Abplatzer, Delle, Displaykratzer) · 1 etwas funktioniert nicht.
Sagt der Text nichts über den Zustand, bleibt das Feld weg.

`vertrauen` nur bei einem harten Warnzeichen im Text auf `"1"` setzen: Zahlung nur ohne Käuferschutz (nur Überweisung, PayPal Freunde, bar) oder Kontakt nur außerhalb von Kleinanzeigen. Sonst weglassen; das bewertet der Nutzer selbst.

## 4. Eintragen und veröffentlichen

```
python3 kleinanzeigen/werkzeug/abruf.py kleinanzeigen/erfasst/line6-hx-stomp.json /tmp/beobachtung.json
```

Das Skript prüft alles und schreibt nur, wenn es stimmt. Dann auf einem Zweig `abruf-JJJJ-MM-TT` committen, pushen, Pull Request über `gh api repos/patrickkies-web/haushalt/pulls` anlegen und per `gh api -X PUT …/pulls/<nr>/merge -f merge_method=squash` zusammenführen. Nach etwa zwei Minuten prüfen, dass `https://patrickkies-web.github.io/haushalt/kleinanzeigen/erfasst/line6-hx-stomp.json` das neue `updatedAt` hat.

## 5. Bericht

Kurz auf Deutsch: Preisänderungen (Ort, alt → neu), verschwundene Inserate mit letztem Preis, neue Inserate mit Preis, und was unklar blieb.
