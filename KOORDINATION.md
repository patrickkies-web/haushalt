# Koordination zwischen den Chats (Bad-Modell)

Stand: 16.12.2026, 20:20 (Chat „Decke/Elektro/Stahlträger“)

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
