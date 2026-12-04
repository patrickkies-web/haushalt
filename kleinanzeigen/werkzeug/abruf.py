#!/usr/bin/env python3
"""Trägt einen Abruf in die Erfassungsdatei des Kleinanzeigen-Trackers ein.

    python3 kleinanzeigen/werkzeug/abruf.py kleinanzeigen/erfasst/line6-hx-stomp.json beobachtung.json

beobachtung.json beschreibt, was beim Abruf gesehen wurde:

    {
      "at": "2026-12-05T06:40:00+01:00",
      "seen":   {"3587752019": 420},
      "gone":   ["3545065673"],
      "relist": {"3589359865": {"as": "3589506419", "endedAt": "2026-12-03T17:46:00+01:00"}},
      "new":    [ { vollständiger Eintrag, siehe ABRUF.md } ]
    }

at      Zeitpunkt des Abrufs, mit Zeitzone.
seen    Aktive Inserate, die heute in einer frischen Trefferliste standen, mit ihrem Preis heute.
gone    Aktive Inserate, die in keiner frischen Trefferliste mehr stehen, auch nicht in der gezielten Suche.
relist  Aktive Inserate, die gelöscht und vom selben Verkäufer neu eingestellt wurden (gleiches Gerät).
        "as" ist die ID des neuen Inserats, "endedAt" der Zeitpunkt, zu dem es eingestellt wurde, falls bekannt.
new     Inserate, die noch nicht in der Datei stehen.

Was weder in seen noch in gone oder relist steht, bleibt unverändert und wird als unklar gemeldet.
Die Datei wird nur geschrieben, wenn alles stimmt.
"""
import json, re, sys
from datetime import datetime

TRI = ["netzteil", "usb", "ovp", "rechnung", "garantie", "funktion", "klett", "eigenefotos"]
ALLOWED = {"variante": {"standard", "limited", "xl"}, "zustand": set("12345"), "vertrauen": set("1234"), **{k: {"ja", "nein"} for k in TRI}}
ZUBEHOER = {"tasche", "fussschalter", "expression", "kabel", "sonstiges"}
REQUIRED = ["id", "url", "title", "price", "priceType", "place", "postedAt", "criteria", "summary"]
DEFAULTS = {"kaCondition": "", "shipping": "", "shippingNote": "", "securePay": "", "sellerType": "privat", "sellerSince": "", "sellerBadges": []}


def fail(msg):
    sys.exit(f"Abgebrochen, nichts geschrieben: {msg}")


def when(s, what):
    try:
        t = datetime.fromisoformat(s)
    except (TypeError, ValueError):
        fail(f"{what}: kein gültiger Zeitpunkt ({s!r})")
    if t.tzinfo is None:
        fail(f"{what}: Zeitpunkt ohne Zeitzone ({s})")
    return t


def check_criteria(i, crit):
    for k, c in crit.items():
        if c.get("src") not in ("text", "foto", "erfragt"):
            fail(f"{i}: Kriterium {k} ohne gültige Quelle")
        v = c.get("v")
        if k in ALLOWED and v not in ALLOWED[k]:
            fail(f"{i}: Kriterium {k} hat den Wert {v!r}, erlaubt sind {sorted(ALLOWED[k])}")
        if k == "zubehoer" and (not isinstance(v, list) or not set(v) <= ZUBEHOER):
            fail(f"{i}: zubehoer muss eine Liste aus {sorted(ZUBEHOER)} sein")
        if k == "kaufjahr" and not re.fullmatch(r"20\d\d", str(v)):
            fail(f"{i}: kaufjahr {v!r} ist kein Jahr")
        if k not in ALLOWED and k not in ("zubehoer", "kaufjahr"):
            fail(f"{i}: unbekanntes Kriterium {k}")


def main(feed_path, obs_path):
    feed = json.load(open(feed_path, encoding="utf-8"))
    obs = json.load(open(obs_path, encoding="utf-8"))
    at = obs.get("at")
    t = when(at, "at")
    offset = at[-6:]
    noon = lambda d: f"{d}T12:00:00{offset}"
    ads = feed["ads"]
    by = {a["id"]: a for a in ads}
    report = {"preis": [], "weg": [], "neu": [], "unklar": []}

    # New listings first, so that a relist can point at one of them
    new_ids = set()
    for n in obs.get("new", []):
        n = {**DEFAULTS, **n, "id": str(n.get("id", ""))}
        i = n["id"]
        missing = [k for k in REQUIRED if n.get(k) in (None, "")]
        if missing:
            fail(f"neues Inserat {i or '?'}: es fehlt {', '.join(missing)}")
        if i in by:
            fail(f"{i}: steht schon in der Datei")
        if not re.fullmatch(rf"https://www\.kleinanzeigen\.de/s-anzeige/[^/?#]+/{i}-\d+-\d+", n["url"]):
            fail(f"{i}: Link passt nicht zur ID ({n['url']})")
        if not isinstance(n["price"], int) or n["price"] <= 0:
            fail(f"{i}: Preis muss eine ganze Zahl in Euro sein")
        if n["priceType"] not in ("fest", "vb"):
            fail(f"{i}: priceType muss fest oder vb sein")
        if not re.fullmatch(r"\d{4}-\d\d-\d\d", n["postedAt"]):
            fail(f"{i}: postedAt muss JJJJ-MM-TT sein")
        check_criteria(i, n["criteria"])
        if "prices" in n:
            ps = n["prices"]
            for e in ps:
                when(e.get("at"), f"{i} prices")
            if any(when(a["at"], i) > when(b["at"], i) for a, b in zip(ps, ps[1:])) or ps[-1]["price"] != n["price"]:
                fail(f"{i}: prices muss zeitlich aufsteigen und mit dem heutigen Preis enden")
        n.update(productId=feed["product"], capturedAt=at, checks=[{"at": at, "online": True, "price": n["price"]}], rev=2)
        ads.append(n)
        by[i] = n
        new_ids.add(i)
        report["neu"].append(f"{n['place']}: {n['title']}, {n['price']} € {'VB' if n['priceType'] == 'vb' else 'fest'}")

    seen = {str(k): v for k, v in obs.get("seen", {}).items()}
    gone = {str(x) for x in obs.get("gone", [])}
    relist = {str(k): v for k, v in obs.get("relist", {}).items()}
    for group, ids in (("seen", seen), ("gone", gone), ("relist", relist)):
        for i in ids:
            if i not in by or i in new_ids:
                fail(f"{group}: {i} ist kein Inserat aus der Datei")
            if by[i].get("status") == "archiv":
                fail(f"{group}: {i} ist schon als verschwunden eingetragen")
    both = (set(seen) & gone) | (set(seen) & set(relist)) | (gone & set(relist))
    if both:
        fail(f"steht mehrfach: {', '.join(sorted(both))}")
    for i, p in seen.items():
        if not isinstance(p, int) or p <= 0:
            fail(f"seen: Preis für {i} muss eine ganze Zahl sein")
    for i, r in relist.items():
        if str(r.get("as")) not in by:
            fail(f"relist: {i} zeigt auf {r.get('as')}, das weder in der Datei noch unter new steht")
        if r.get("endedAt"):
            when(r["endedAt"], f"relist {i} endedAt")

    for a in ads:
        i = a["id"]
        if a.get("status") == "archiv" or i in new_ids:
            continue
        last = a["checks"][-1]["at"] if a.get("checks") else a.get("capturedAt")
        if when(last, i) >= t:
            fail(f"{i}: Der Abruf ({at}) ist nicht neuer als der letzte ({last})")
        if i in seen:
            p = seen[i]
            if p != a["price"]:
                if not a.get("prices"):
                    old = a.get("oldPrice")
                    a["prices"] = ([{"price": old, "at": noon(a["postedAt"]), "note": "laut Anzeige vorher"}, {"price": a["price"], "at": a["capturedAt"], "note": "Datum der Senkung unbekannt"}]
                                   if old and old != a["price"] else [{"price": a["price"], "at": noon(a["postedAt"])}])
                a["prices"].append({"price": p, "at": at, "note": "gesehen, geändert seit dem letzten Abruf"})
                report["preis"].append(f"{a['place']}: {a['price']} → {p} €")
                a["price"] = p
            a["checks"].append({"at": at, "online": True, "price": p})
        elif i in gone or i in relist:
            r = relist.get(i)
            c = {"at": at, "online": False}
            if r:
                c["relist"] = str(r["as"])
                if r.get("endedAt"):
                    c["endedAt"] = r["endedAt"]
                by[c["relist"]]["relistOf"] = i
            lastseen = next((x["at"] for x in reversed(a.get("checks", [])) if x.get("online")), a.get("capturedAt"))
            a["checks"].append(c)
            a.update(status="archiv", lastSeenAt=lastseen, removedAt=c.get("endedAt", at), removedApprox="endedAt" not in c, removedReason="neu" if r else "weg")
            if r:
                a["relistedAs"] = c["relist"]
            report["weg"].append(f"{a['place']}: zuletzt {a['price']} €" + (f", neu eingestellt als {c['relist']}" if r else ""))
        else:
            report["unklar"].append(f"{i} ({a['place']}, {a['price']} €)")

    ads.sort(key=lambda a: int(a["id"]), reverse=True)
    feed["updatedAt"] = at
    json.dump(feed, open(feed_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    online = sum(1 for a in ads if a.get("status") != "archiv")
    print(f"Geschrieben. {online} Inserate online.")
    for k, label in (("preis", "Preisänderungen"), ("weg", "Verschwunden"), ("neu", "Neu"), ("unklar", "Unklar, nicht geändert")):
        print(f"{label}: {len(report[k])}")
        for line in report[k]:
            print(f"  - {line}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
