# Koordination zwischen den Chats (Bad-Modell)

Stand: 16.12.2026, 20:25 (zuletzt Chat „Trockenbau/Montage“)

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
- Gemeinsam genutzte Montage-Engine (`mGo`, `mCam`, `mCol`, `mPosTxt`, `mLoop`): Chat Decke/Elektro/Stahlträger hat kleine Haken eingebaut (`s.cam`, `s.off`, `s.pt`, `e.until`, `e.fix`, `userData.keep`, `SMODE`). Bitte beim Ändern drin lassen.

## Protokoll
- **20:15 Decke/Elektro/Stahlträger:** Artefakt `1797447323-4936` → Repo (PR #37).
- **20:21 Trockenbau/Montage:** auf `1797447323-4936` aufgesetzt, Artefakt `1797448876-ca7e` veröffentlicht, Spiegel als PR nach #37. Nur zwei neue Stellen, nichts Bestehendes geändert:
  - neuer Block direkt vor `pip=new THREE.Group()…`: Querhölzer/Beihölzer/Füllhölzer KVH 60 × 100 für die Kopf-UW (im Ständerwerk, `VWF='TB'`),
  - neue Planzeile „Trockenbau ↔ Lattendecke: Prüfbefund“ direkt vor „Bodenfläche“.
- **Als Nächstes dran: Decke/Elektro/Stahlträger.**

## Offen für den Chat Decke/Elektro/Stahlträger (Befund aus dem Chat Trockenbau)
1. **Randlatten R1, R2, RD1, RD2, RB, RS:** Schraube 5 × 80 waagerecht erreicht das Profil nicht (60 Latte + 10 Luft + 25 Beplankung = 95 mm) und ginge durch die Wandplatten in die Kopf-UW → Gleitanschluss wäre weg. Vorschlag Trockenbau: nicht in die Wände schrauben; R1/R2/RD/RB weglassen (Plattenkante läuft dort quer zu den Latten) oder von unten in Querhölzer/Balken; RS nur an Q1; 5 mm Luft, Fuge dauerelastisch. Bitte entscheiden und Texte/Stückliste anpassen.
2. **Fallleitung DN 110 (Mitte 9,5 ab Wand A) läuft durch Q1 (2,0–9,8):** vor Ort klären lassen, Text/Modell ggf. anpassen.
3. **Feldebene:** die neuen Querhölzer (Trennwand: Feld Q3–Unterzug bei x 4–10, 60–66, 118–124; Schacht: Feld Q1–Q2 bei x 2–8) kreuzen Kabelwege in der Feldebene → Kabel darüber oder Bohrung.
4. **Dachboden über dem Bad kalt?** Dann Dämmung + Dampfbremse in den Deckenaufbau.
5. Alternative, falls 1. zu viel Aufwand ist: Decke zuerst über den ganzen Raum, Wände darunter (UW durch die Platte in die Latten, sonst Hartmut ≤ 50 cm). Dann entfallen Randlatten und Querhölzer; nötig wären nur 2 Zusatzlatten (Vorwand B Fensterteil Achse 287,2; Trennwandende Achse 121). Nur nach Absprache umstellen.
