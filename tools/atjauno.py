#!/usr/bin/env python3
"""Nolasa kanāla publisko RSS plūsmu un papildina videos.js. Vecie video sarakstā paliek."""
import json, pathlib, urllib.request
import xml.etree.ElementTree as ET

URL = "https://www.youtube.com/feeds/videos.xml?channel_id=UCU7aowqZVcIRkaxIBKG-c0w"
FAILS = pathlib.Path(__file__).resolve().parent.parent / "videos.js"
N = {"a": "http://www.w3.org/2005/Atom", "y": "http://www.youtube.com/xml/schemas/2015"}

saknes = ET.fromstring(urllib.request.urlopen(URL, timeout=30).read())
visi = {}
if FAILS.exists():
    visi = {v["id"]: v for v in json.loads(FAILS.read_text("utf-8").split("=", 1)[1].strip().rstrip(";"))}
for e in saknes.findall("a:entry", N):
    i = e.findtext("y:videoId", namespaces=N)
    visi[i] = {"id": i, "title": e.findtext("a:title", namespaces=N).strip(), "date": e.findtext("a:published", namespaces=N)}
saraksts = sorted(visi.values(), key=lambda v: v["date"], reverse=True)
FAILS.write_text("window.VIDEO = " + json.dumps(saraksts, ensure_ascii=False, indent=1) + ";\n", "utf-8")
print(len(saraksts), "video, jaunākais:", saraksts[0]["title"])
