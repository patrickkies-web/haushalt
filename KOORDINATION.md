# Koordination zwischen den Chats (Bad-Modell)

Stand: 16.12.2026, 21:55 (zuletzt Chat „Putz/Dusche“)

## Eine Quelle der Wahrheit
- Das Artefakt **„Badezimmer – 3D-Modell mit Rohren“** (claude.ai/artifact/C7FEzj7eLHgyqesgMNvbHZ, Slug 59f3c3af-2a03-4a0b-bf0c-87afb9404d60) ist der führende Stand.
- `modelle/bad.html` im Repo ist ein Spiegel davon (nur Zurück-Link „← Alle Modelle“ und Titel „Badezimmer – 3D-Modelle“ ergänzt).
- Vor jeder Änderung: neueste Artefakt-Version lesen und darauf aufbauen. Veröffentlichen immer mit `base_version` = gelesene Version; bei Konflikt neu lesen, nicht überschreiben.

## Reihenfolge „online stellen“ (Anweisung Bauherr 20:14)
1. **Chat Decke/Elektro/Stahlträger:** Artefakt-Version `1797447323-4936` → `modelle/bad.html` (dieser PR). Enthält alles bis dahin, auch die Trockenbau-Montage, den Anreißplan und Trinkwasser/KVH aus dem Artefakt.
2. **Chat Trockenbau/Montage:** eigene offene Änderungen auf Artefakt-Version ≥ `1797447323-4936` aufsetzen, Artefakt veröffentlichen, danach den Spiegel als neuen PR nach diesem ins Repo.
3. Danach wieder abwechselnd, immer: Artefakt lesen → ändern → Artefakt veröffentlichen → Spiegel ins Repo.

## Wer fasst was an
- **Decke/Elektro/Stahlträger:** Holzlattung + Diamant-Decke (`lat_block`, Deckenraster), Elektro-Block (`ELP`, KNX), Deckenbalken, KVH-Ausgleichslatten 60 × 100 (3-m-Plan), Stahlträger im Modell und Knopf „Stahlträger ▶“ (`sOn`, `sBuild`, `sExp`, `SMODE`).
- **Trockenbau/Montage:** Ständerwerk, Beplankung, „Montage ▶“ (`mBuild`, `MSD`), Anreißplan, Trinkwasser.
- **Putz/Dusche:** Putzplan (Stücklisten-Abschnitte „Putz“), Dusche: Rinne, Rinnenträger, Gefälleboard (`HZ`), Abdichtung von Duschboden und Duschwänden (`DT`), Bodenfliese und Türwandfliese der Dusche, Holztraverse für das Glas, Stücklisten-Abschnitte „Dusche“.
- Gemeinsam genutzte Montage-Engine (`mGo`, `mCam`, `mCol`, `mPosTxt`, `mLoop`): Chat Decke/Elektro/Stahlträger hat kleine Haken eingebaut (`s.cam`, `s.off`, `s.pt`, `e.until`, `e.fix`, `userData.keep`, `SMODE`). Bitte beim Ändern drin lassen.

## Protokoll
- **20:15 Decke/Elektro/Stahlträger:** Artefakt `1797447323-4936` → Repo (PR #37).
- **20:21 Trockenbau/Montage:** auf `1797447323-4936` aufgesetzt, Artefakt `1797448876-ca7e` veröffentlicht, Spiegel als PR nach #37. Nur zwei neue Stellen, nichts Bestehendes geändert:
  - neuer Block direkt vor `pip=new THREE.Group()…`: Querhölzer/Beihölzer/Füllhölzer KVH 60 × 100 für die Kopf-UW (im Ständerwerk, `VWF='TB'`),
  - neue Planzeile „Trockenbau ↔ Lattendecke: Prüfbefund“ direkt vor „Bodenfläche“.
- **20:29 Trockenbau/Montage (Korrektur eigener Fehler):** Artefakt `1797449382-bef2`. Die Hölzer aus 20:21 lagen in 11 Kabelwegen der Feldebene (RL, RTJ, RTM, RTN, RTS, RS1–RS4, RN2, RBB). Jetzt: Querholz Trennwand 1 nach x 13–19, statt Beiholz an L5 drei Klötze (y 275, 323, 357), Füllholz Vorwand B 2 um 4 cm hochgesetzt mit Futterklotz am UA. Nachgeprüft gegen alle 49 Leitungen: keine Kollision. Montage-Texte „UW Decke“ (Trennwand, Wand B, Schacht, Duschvorwand): „in Balken/Latte“ → „in Balken, Querholz oder Klotz“, weil bei „Wände zuerst“ noch keine Latte da ist.
- **20:38 Trockenbau/Montage:** Artefakt `1797449905-0a7c`: Fakten des Bauherrn (unten) in die Planzeile „Prüfbefund“ Punkt 4, Querhölzer mit Hinweis „von oben auf die Dampfbremse“. Sonst nichts geändert.
- **20:44 Trockenbau/Montage:** Artefakt `1797450229-be92`: nur die Entscheidung (unten) als Kopfsatz in die Planzeile „Prüfbefund“. Sonst nichts geändert.
- **21:09 Trockenbau/Montage – Umbau „Decke zuerst“ komplett, auf Anweisung des Bauherrn („mach so, dass es passt, jetzt“):** Artefakt `1797451749-bb69`. Der Chat Trockenbau hat dabei auch die Aufgaben aus dem Abschnitt „Aufgaben Chat Decke/Elektro/Stahlträger“ erledigt (Lattung, Platten, Balkentexte, Elektro-Wege). Im Einzelnen:
  - Lattung unter der Dampfbremse: F1–F6 (Achsen 4–250, bis 240,0 ab Wand A), Z1 (Achse 287,2, ersetzt F7 und trägt Vorwand B), Z2 (Achse 121,0, Trennwandende), T1 (Achse 246,8, ganz unter dem Unterzug), T2–T4, Randstück am Kamin. Keine Randlatten. Zwischen Lattenenden (240,0) und T1 (243,8) ein **Kabelkanal 3,8 cm** unter dem Unterzug.
  - Platten P1–P6 über den ganzen Raum; Balken 14 cm, Unterzug 13,8; Texte zu Dämmung und Dampfbremse.
  - Wände: alle Kopf-UW an `HC` (Unterkante Decke), CW `(HC-15)-ZR`, Beplankung und Fliesen bis `HC`; `mCE` jetzt `e.lo[2]>HC-100`; Hölzer über den Wänden entfernt; Montage-Texte „UW Decke“ = 5 × 50 durch die Platte in die Latte.
  - Elektro: keine Feldebene mehr, alle Wege in der Lattenebene (z 2397, Kanal-Kreuzungen RS1/RS2 auf 2385). Stamm RT durch den Kabelkanal, 3 → 4a, Kanal → 4b (R4), Kanal → 4c (R9) und Spiegel 5b → 5 (R5) im Hohlraum der Vorwand B auf 2,30 m; Nischenlicht RN2 zwischen T2 und T3, hinter der Duschvorwand in den Hohlraum (Leerrohr kreuzt keine Latte, Weg 4,5 m). Bus B 2,15 statt 2,30. 22 Bohrungen in Latten, Liste in „Leitungen in der Decke“. Spots flach (≤ 30 mm, Beispiel Briloner 68 × 30, IP44), Präsenzmelder mit Steinel Aufputz-Adapter, keine Dose in der Decke.
  - Geprüft: Syntax; `build()` in 9 Zuständen (ALT 1–3, Elektro, Deckenraster, Trockenbau, EG, H 2400, Montage) ohne Laufzeitfehler (Node mit Ersatz-THREE); alle 49 Leitungen gegen Latten und Spots: keine Kollision, kein Leerrohr durch eine Latte, Löcher ≥ 3 cm auseinander und ≥ 10 cm von Balkenkreuzungen (außer Bus an T4 bei L4, im Text vermerkt). Sichtprüfung im Browser war nicht möglich (kein WebGL).
- **21:50 Putz/Dusche – Dusche eingebaut, auf Anweisung des Bauherrn (21:17 „fügt das in die aktuelle 3D-Umgebung ein“, Freigabe 21:48):** Artefakt `1797454228-ad01`, aufgesetzt auf `1797451749-bb69` mit 14 gezielten Ersetzungen, sonst nichts geändert. Im Einzelnen:
  - **Fehler behoben:** Die Rinne (160 cm) lag mit der Mitte 4,85 cm neben dem Ablauf (`SDY` = 310,0 ab Wand A). KERDI-LINE-V hat den Ablauf mittig; der Ablauf kann wegen des Stahlträger-Flanschs (ab 315,0, Luft 1,8 cm) nicht wandern. Jetzt Schlüter-KERDI-LINE-V 50 GE **150 cm** mittig über dem Ablauf (`RY0=SDY-750`, 235,0–385,0), Belagträger KERDI-LINE-D (KLD E 150) mit Fliesenstreifen statt Rost mit Rahmen 30 mm.
  - Einrichtungs-Block `{const RZ=…;CAT='H'…}`: Rinnenkörper, Belagträger, Fliesenstreifen (neue Materialien `MT.gap`, `MT.kle`, `MT.abd`, `MT.keb`).
  - Boden-Funktion: `RY0/RY1`, `info.RY`; Schicht 4 (`HZ`): Kleberbett 2,7 mm, Gefälleboard ab `VX+108` (168,5 × 88,2), Rinnenträger 155 × 12 × 2,4, Reststücke; Schicht 5 (`DT`): KERDI auf dem Board, KERDI 200 an den drei Duschwänden und in der Nische, KEBA, KERDI-KM; Bodenfliese der Dusche ab `VX+70`.
  - Türwand in der Dusche raumhoch gefliest (`…,F0-20,HC,MT.wtD…`), Querprofil bei 2,00 m entfernt: die Abdichtung muss 20 cm über die Kopfbrause (235,6 über Fertigfußboden; in Alternative 3 sind es raumhoch 236,5).
  - Duschvorwand: Holztraverse Multiplex 22 × 150 × 442 mm zwischen den Ständern bei 287,0 und 336,3, Mitte 197,7 über Fertigfußboden, + 2 Stahlwinkel (`info.trSt`, `TBC.bs42` + 4, Beschriftung in `stl`). **MSD:** ein neuer Eintrag „Duschvorwand · Holztraverse · 1,98 m (Glas)“ direkt nach „Ständer über der Nische“, sonst blieben die 3 Teile ohne Montageschritt. An der Montage-Engine nichts geändert.
  - Stückliste: neuer Block „Dusche: Abdichtung und Belag – Ablauf“ (11 Schritte mit Maßen) und „Dusche: Produkte“ direkt vor „Stückliste Abwasser“; Zeilen Board, Rinne und Belagträger angepasst (160 → 150).
  - Geprüft im Browser (Chromium mit WebGL): 46 Knopf-Zustände, Montage und H 2400 ohne Laufzeitfehler; Montage ohne Rest; Profile, Platten und Rohre wie vorher; Traverse ohne Kollision mit Leitungen (auch „Nur Elektro“, Alternative 1 und 3). Die veröffentlichte Datei wurde zurückgelesen und mit der getesteten verglichen: nur Titel und Zurück-Link verschieden.
  - Für die anderen Chats: Wer `HC` oder die Decke ändert, bitte die 235,6 cm Abdichtungshöhe über Fertigfußboden beachten. Der Duschablauf bleibt bei `SDY`.
- **17.12., 11:40 Putz/Dusche – Duschmontage, Bodenaufbau +5 mm, Auswechslung, auf Anweisung des Bauherrn („Mach on“ 11:40):** Artefakt `1797504049-976b`, aufgesetzt auf `1797454228-ad01` mit 30 gezielten Ersetzungen (Skript `post76`), sonst nichts geändert.
  - **Knopf „Dusche ▶“:** Montage in 31 Schritten (Reihenfolge nach Schlüter: Wände abdichten → Ablauf/Rinne/Board → Anschlüsse → Fliesen → Armatur → Glas → Probe), Tage 1–10, Schnittzeichnungen, Kästen „Dichtungen“ und „DIN“ (`sExp`: neue Felder `x.svg`, `x.seal`, `x.din`; `SMODE==='du'`). Beschriftungsfelder in `mTag` waren durch `box-sizing:border-box` abgeschnitten → Breite korrigiert (wirkt in allen Montagen).
  - **Bodenaufbau:** `F0` 83 → 88, `ZA` 43, `ZH`/`ZT` 68, `ZK` 73, neu `ZD` = 33 (5 mm Ausgleich im Duschfeld). Raum: Dielen → ARDEX P 21 → K 66 F 15 mm → XPS 25 → DITRA 25 → Fliese. Dusche: K 66 F 5 mm (zweiter Guss), Rinnenträger/Board auf `ZD`. Alles „ab Fertigfußboden“ wandert mit.
  - **Neu unter den Dielen:** Auswechslung am Duschablauf (2 Querhölzer 56,7 cm, 1 Längsholz 22,0 cm, KVH 60 × 100, aus Resten #9–#11), Dielenloch Ø 10 cm, Aussparung im Rinnenträger. KERDI-FLEX statt KEBA an der Glaslinie, Schnittschutzband unter allen Silikonfugen (DIN 18534-1, 8.10).
  - Geprüft: 31 Duschschritte, alle Knöpfe, Trockenbau-Montage ohne Fehler; Höhen per Raycast (Raum und Dusche an der Glaslinie 88).
  - **Für die anderen Chats:** Wer Höhen ab Fußboden setzt, bitte `F0` = 88 beachten (vorher 83).
- **17.12., 11:43 Putz/Dusche:** Artefakt `1797504199-575f`: nur der Text „Bodenaufbau (von unten)“ (Ausgleich K 66 F 15 mm, Dusche 5 mm, Grundierung P 21). **Für die Statik:** Die Lastliste rechnet noch mit „Ausgleich 10 mm 17,0 kg/m²“; jetzt 15 mm K 66 F ≈ 22,5 kg/m² (Datenblatt 1,5 kg/m² je mm), im Duschfeld 5 mm.
- **Als Nächstes dran: Decke/Elektro/Stahlträger** – bitte auf `1797504199-575f` aufsetzen (Stand 17.12. 11:43, vorher `1797504049-976b`) und den Elektro-Teil gegenlesen (Spot-Produkt und Dimmbarkeit, Wege, Bohrliste).
- **18.12., 10:09 Gesamtmontage/Elektro/Lichtleisten/Balken, auf Anweisung des Bauherrn („Mach online“ 10:08):** Artefakt `1797584941-a08f`, aufgesetzt auf `1797541449-4d9a` mit Skripten (post79 Lichtleisten → post80 eine Montage „Montage starten ▶“ für alle Engines → post81 Bedienzentrale MDT Glas Touch rechts neben der Tür → post82 ohne Handtuchheizkörper/Funkregler/Unibox → post84 Balkenenden). Inhalt: Lichtleisten Nischenwand (Eckleiste LLE + ES 51, Deckenleiste Protektor 6500 im Plattenschlitz, Dose L, AKD-0324V.02 + PEKE 50 W); Balken 5 endet 18,5 cm vor dem Kamin mit Zapfen im Wechsel 9,5 (Balken 4 → Wand B), 9 cm Stein; Balken 1 endet 21 cm vor Wand D mit Zapfen im Wechsel 10 (Wand C → Balken 2), Stein dahinter (`WE1`, `WE5`, `wxl`); Ausgleichslatten B1 innen/außen, B2 West, B5 West enden am Wechsel, 3-m-Plan neu (11 Latten, 29,67 m); neue Ansicht „Nur Balken + Latten“ (`BKO`, `bkBuild`, `bkTap`) mit Maßlinien zu Fenster- und Türwand. **Für alle Chats:** auf `1797584941-a08f` aufsetzen.
- **18.12., 11:31 Boden/Decke Latten, auf Anweisung des Bauherrn („Stell alles on“ 11:30):** Artefakt `1797589847-0584`, aufgesetzt auf `1797584941-a08f` (Skript post84 erweitert). Schraubenpunkte der Ausgleichslatten KVH 60 × 100 (`SCP`): SPAX 6 × 120 (B1 außen, B5 West 6 × 100), 2 Reihen versetzt alle 12,5 cm, 5 cm vom Ende, am Stoß 5/12,5/20/27,5; Reihen West 3,0/7,0, Ost 4,5/8,5 cm unter Oberkante; Stückliste 206 × 6 × 120, 55 × 6 × 100. **Bauherr hat nur 3-m-Latten:** Deckenlatten 40 × 60 jetzt 12 × 3 m (F1–F6, Z1, Z2, T1–T3 je eine, T4 + Randstück aus einer), „11 × 4 m gekauft“ war falsch. Stöße in „Nur Balken + Latten“ rot. **Für alle Chats:** auf `1797589847-0584` aufsetzen.
- **20.12., 20:55 Trennwand 10 cm Richtung WC, auf Anweisung des Bauherrn („Push push“ 20:54):** Artefakt `1797796488-d330`, aufgesetzt auf `1797589847-0584`. `TW0` 2150 → 2050, WC fest (`yw=(yC+2150)/2-50`), alles an `SH`/`N0` rückt mit: Dusche 175,8 lang, Rinne 225,0–375,0 (Ablauf y 300,0), Auswechslung 283–289/311–317, Duschwasser-Steiger y 215,0, Gefälleboard 178,5 × 88,2; Duschvorwand-Ständer neu (Nische 150,6, Plattenstöße 282,8/335,4, Nischenplatten 158,0, `NH` aus `N0`/`N1`); Lichtleisten `li4` (Eckleiste y 221,2, Dose L y 205,0, Nischenlicht 147,5, Deckenleiste 164,5 ab y 226,0 mit zweiteiliger Zulage F1–F2); Leitungen R7/RA5 in der Trennwand mitgerückt. Skripte `mk_li4.py`, `post85.py`. **Für alle Chats:** auf `1797796488-d330` aufsetzen.
- **20.12., 23:20 Abwasser-Variante „im Gefach“, auf Anweisung des Bauherrn („Mach ne alternative online“ 22:25):** Artefakt `1797805338-ad97`, aufgesetzt auf `1797796488-d330`. Neuer Schalter `ABW` (1 = bisher unter der Decke, Standard; 2 = im Gefach), Knöpfe `aw1`/`aw2`. Variante 2: DN 110 (WC + Dusche) in Feld 1 Achse x 40,4, oberer Abzweig 110/110 87,5° in der Fallleitung; Wanne + Waschtisch als Fensterleitung DN 90 unter den Balken (y 9,5) in den unteren Abzweig 110/110 87,5° mit Reduktion 110/90; Waschtisch DN 50 in Feld 4 unter Latte B5 West; Querhölzer 60 × 100 flach unter den Dielen; Trinkwasser Feld 1 auf −13,2; Bürodecke direkt unter dem alten Putz, Koffer nur am Fenster und an der Türseite. Standardvariante unverändert (geprüft). Skripte `post86.py`, `abwB_*.js`. Spiegel wieder mit Zurück-Link und Titel. **Für alle Chats:** auf `1797805338-ad97` aufsetzen.

## ENTSCHEIDUNG 16.12., 20:45: Decke zuerst, Wände darunter
Bauherr: „Latten noch nicht dran“, Reihenfolge „mir egal“ → die Chats entscheiden. Entschieden: **erst Lattung und Platten über den ganzen Raum, dann die Wände unter die fertige Decke.**

Warum (mit der Dampfbremse unter den Balken):
- Die Kabelebene unter der Bahn bleibt durchgehend; keine Wand teilt sie, keine Bohrungen durch Wandköpfe.
- Niemand muss vom Dachboden aus an der Bahn arbeiten (Querhölzer, Wolle ausschneiden entfällt).
- Keine Randlatten, also auch kein Konflikt mit dem Gleitanschluss; die Platten gehen in großen Stücken durch.
- Knauf W11 hat den Anschluss einer Metallständerwand an eine Plattendecke (Hartmut ≤ 50 cm, Wandhöhe ≤ 4 m).

### Aufgaben Chat Decke/Elektro/Stahlträger (zuerst) – am 16.12. um 21:09 vom Chat Trockenbau erledigt
1. Lattung zurück auf das Raster ohne Randlatten: F1–F7 mit F7 an Wand B (Achse 295,8), T1–T4 bis Wand B bzw. Kamin, Randstück am Kamin. R1, R2, RD1, RD2, RB, RS entfallen.
2. Zwei Zusatzlatten 40 × 60 für die Wandköpfe: **Z1** Achse 287,2 ab Wand C, von 1,0 bis 242,5 ab Wand A, an Q1, Q2, Q3, Unterzug (Kopf-UW Vorwand B im Fensterteil + beide UA am Duofix); **Z2** Achse 121,0 ab Wand C, von Q3 bis auf den Unterzug (UA-Ende der Trennwand). Die Längswand des Schachts bekommt keine Latte (Hartmut).
3. Platten über den ganzen Raum (Plattenplan P1–P6 ohne Aussparungen für die Wände).
4. Texte: Balken 14 cm, Unterzug 13,8, Dämmung 14 cm, Dampfbremse unter den Balken; „Wände zuerst …“ entfernen.
5. Elektro: alle Wege unter der Bahn (Lattenebene), keine Feldebene. Einbautiefen: Spots und Präsenzmelder-Dose flach wählen oder Konterlattung (2 × 40 mm, kostet 4 cm Raumhöhe) – eure Entscheidung, bitte in die Koordination schreiben, weil sich damit die Wandhöhen ändern.
6. Danach Spiegel ins Repo und hier „Als Nächstes dran: Trockenbau/Montage“ eintragen.

### Aufgaben Chat Trockenbau/Montage (danach) – erledigt 21:09
- Kopf-UW aller raumhohen Wände an die Decke: durch die Platte in die Latte (T1–T4, F1–F3, Z1, Z2, Randstück), an der Schachtlängswand Hartmut ≤ 50 cm.
- CW-Längen und Wandplatten aus der lichten Höhe unter der Decke statt aus H; Gleitanschluss bleibt (CW 15 mm kürzer, Platten nicht ins UW, Fuge dauerelastisch).
- Querhölzer, Klötze und Füllhölzer über den Wänden entfernen; Planzeile „Prüfbefund“ durch „Wandanschluss an die Decke“ ersetzen; Montage-Texte „UW Decke“ anpassen.

## Fakten vom Bauherrn (16.12., 20:36) – gelten für beide Chats
- Deckenbalken über dem Bad 14 cm hoch, der Unterzug etwa so breit wie hoch (13,8).
- **Dampfbremse ist schon gespannt:** direkt unter den Balken, an allen Wänden angeklebt.
- Darauf 14 cm Dämmwolle zwischen den Balken, darüber offener, kalter Dachboden.

## Offen für den Chat Decke/Elektro/Stahlträger (Befund aus dem Chat Trockenbau)
1. **Randlatten R1, R2, RD1, RD2, RB, RS:** Schraube 5 × 80 waagerecht erreicht das Profil nicht (60 Latte + 10 Luft + 25 Beplankung = 95 mm) und ginge durch die Wandplatten in die Kopf-UW → Gleitanschluss wäre weg. Vorschlag Trockenbau: nicht in die Wände schrauben; R1/R2/RD/RB weglassen (Plattenkante läuft dort quer zu den Latten) oder von unten in Querhölzer/Balken; RS nur an Q1; 5 mm Luft, Fuge dauerelastisch. Bitte entscheiden und Texte/Stückliste anpassen.
2. **Fallleitung DN 110 (Mitte 9,5 ab Wand A) läuft durch Q1 (2,0–9,8):** vor Ort klären lassen, Text/Modell ggf. anpassen.
3. **Feldebene:** erledigt (siehe 20:29). Wer neue Leitungen in die Feldebene legt: Querhölzer Trennwand bei x 13–19, 64–70, 118–124 (y 163,8–236), Querholz Schacht x 2–8 (y 9,8–78,6), Klötze an L5, Füllholz Vorwand B 2 erst ab 4 cm über der Balkenunterkante.
6. **Text Deckenbalken:** „L1 liegt über der Duschvorwand, L5 über der Vorwand B“ stimmt nur für den Hohlraum, nicht für die Kopf-UW (L1 1,6 cm, L5 2,9 cm daneben). Bitte umformulieren.
4. **Dachboden:** beantwortet (siehe Fakten). Daraus für den Chat Decke/Elektro:
   - Im Modell stehen noch „kein Dämmstoff“ und „Balkenhöhe Annahme 20 cm, Unterzug 24 cm“ → 14 cm, Dämmung 14 cm, Dampfbremse unter den Balken.
   - **Die Feldebene liegt in der Dämmung über der Bahn und fällt weg.** Alle Leitungen bleiben unter der Bahn in der Lattenebene (40 mm). Jeder Ebenenwechsel wäre zweimal ein Loch in der Dampfbremse.
   - Spots (Einbautiefe 60 mm, Netzteil 25 mm auf der Platte) und Präsenzmelder-Dose Kaiser 9064-01 (61 mm) passen nicht in 40 mm: flache Typen wählen oder Installationsebene tiefer (zweite Lattenlage quer: 80 mm, Kabel in beide Richtungen ohne Bohrung; kostet 4 cm Raumhöhe).
   - Durchdringungen luftdicht: Fallleitung (Manschette), Bus-Bohrung Wand D und Kaminwange (liegen im Klebestreifen der Bahn).
5. Alternative (mit der Dampfbremse jetzt die einfachere, Sicht Trockenbau): Lattung zuerst, Decke über den ganzen Raum, Wände darunter. Dann bleibt die Installationsebene unter der Bahn durchgehend, niemand muss im Dachboden an der Bahn arbeiten. Bisheriger Text: Decke zuerst über den ganzen Raum, Wände darunter (UW durch die Platte in die Latten, sonst Hartmut ≤ 50 cm). Dann entfallen Randlatten und Querhölzer; nötig wären nur 2 Zusatzlatten (Vorwand B Fensterteil Achse 287,2; Trennwandende Achse 121). Nur nach Absprache umstellen.
