#!/usr/bin/env python3
"""Nolasa kanāla publisko RSS plūsmu un papildina videos.js. Vecie video sarakstā paliek.

Ja YouTube nav sasniedzams, esošais videos.js netiek aiztikts un skripts
beidzas veiksmīgi — nākamā plānotā palaišana mēģinās vēlreiz.
"""
import json, pathlib, sys, time, urllib.error, urllib.request
import xml.etree.ElementTree as ET

URL = "https://www.youtube.com/feeds/videos.xml?channel_id=UCU7aowqZVcIRkaxIBKG-c0w"
FAILS = pathlib.Path(__file__).resolve().parent.parent / "videos.js"
N = {"a": "http://www.w3.org/2005/Atom", "y": "http://www.youtube.com/xml/schemas/2015"}
GALVENES = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
                  "(KHTML, like Gecko) Chrome/120.0 Safari/537.36",
    "Accept": "application/atom+xml, application/xml, text/xml",
}


def nolasa_rss():
    """Mēģina nolasīt RSS vairākas reizes. Atgriež saknes elementu vai None."""
    pedeja_kluda = None
    for meginajums, pauze in enumerate([0, 5, 15, 30], start=1):
        if pauze:
            time.sleep(pauze)
        try:
            pieprasijums = urllib.request.Request(URL, headers=GALVENES)
            with urllib.request.urlopen(pieprasijums, timeout=30) as atbilde:
                return ET.fromstring(atbilde.read())
        except (urllib.error.URLError, TimeoutError, ET.ParseError) as kluda:
            pedeja_kluda = kluda
            print(f"RSS mēģinājums {meginajums} neizdevās: {kluda}", file=sys.stderr)
    print(f"Brīdinājums: YouTube RSS nav sasniedzams ({pedeja_kluda}). "
          "Esošais videos.js paliek nemainīts.", file=sys.stderr)
    return None


def main():
    # Vispirms ielasa esošos video — tie nekad netiek dzēsti, tikai papildināti.
    visi = {}
    if FAILS.exists():
        try:
            visi = {v["id"]: v for v in json.loads(
                FAILS.read_text("utf-8").split("=", 1)[1].strip().rstrip(";"))}
        except (ValueError, KeyError, TypeError, IndexError) as kluda:
            print(f"Brīdinājums: nevar nolasīt esošo videos.js ({kluda}). "
                  "Fails paliek nemainīts.", file=sys.stderr)
            return 0
    vecais_skaits = len(visi)

    saknes = nolasa_rss()
    if saknes is None:
        return 0

    for e in saknes.findall("a:entry", N):
        i = e.findtext("y:videoId", namespaces=N)
        virsraksts = e.findtext("a:title", namespaces=N)
        datums = e.findtext("a:published", namespaces=N)
        if not i or not virsraksts or not datums:
            continue
        visi[i] = {"id": i, "title": virsraksts.strip(), "date": datums}

    if len(visi) < vecais_skaits:
        print("Brīdinājums: jaunais saraksts būtu īsāks par esošo. "
              "videos.js paliek nemainīts.", file=sys.stderr)
        return 0
    if not visi:
        print("Brīdinājums: nav neviena video. videos.js paliek nemainīts.",
              file=sys.stderr)
        return 0

    saraksts = sorted(visi.values(), key=lambda v: v["date"], reverse=True)
    # Raksta caur pagaidu failu, lai pārtraukta rakstīšana nesabojātu videos.js.
    pagaidu = FAILS.with_suffix(".js.tmp")
    pagaidu.write_text(
        "window.VIDEO = " + json.dumps(saraksts, ensure_ascii=False, indent=1) + ";\n",
        "utf-8")
    pagaidu.replace(FAILS)
    print(len(saraksts), "video, jaunākais:", saraksts[0]["title"])
    return 0


if __name__ == "__main__":
    sys.exit(main())
