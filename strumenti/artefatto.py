#!/usr/bin/env python3
"""Crea la copia del sito da pubblicare come artefatto di Claude.

    python3 strumenti/artefatto.py CARTELLA

L'originale è sempre abyron-site/: le modifiche si fanno lì, poi si rilancia questo comando e si ripubblica CARTELLA.
La copia non si modifica mai a mano. Testi, grafica e dati restano gli stessi. Cambia solo quello che in un artefatto non funziona:
  - i file si leggono con percorsi relativi ("img/foto.webp" e non "/img/foto.webp");
  - la pagina aperta è scritta dopo il # ("#entra-java" e non "/entra/java").
Se una riga da adattare non si trova più nel sito, il comando si ferma e dice quale.
"""
import re, shutil, sys
from pathlib import Path

SITO = Path(__file__).resolve().parent.parent / "abyron-site"
TITOLO = "Abyron, copia di lavoro"
CARTELLE = "css|js|img|font|dati"

# Al posto di location e history nel file che gestisce le pagine: stesso comportamento, ma l'indirizzo sta dopo il #
INDIRIZZI = '''/* Solo nell'artefatto: "/entra/java" diventa "#entra-java" */
const barra = {
  get pathname() { const n = location.hash.slice(1); return !n || n === "home" ? "/" : "/" + n.replace("-", "/"); },
  get state() { return history.state; },
  nome: to => "#" + (to.replace(/^\\//, "").replace("/", "-") || "home"),
  pushState(stato, _, to) { history.pushState(stato, "", this.nome(to)); },
  replaceState(stato, _, to) { history.replaceState(stato, "", this.nome(to)); },
  back() { history.back(); }
};
'''


def cambia(testo, vecchio, nuovo, dove, volte=1):
    trovati = testo.count(vecchio)
    if trovati == 0 or volte and trovati != volte:
        sys.exit(f"{dove}: mi aspettavo {volte or 'almeno 1'} volte «{vecchio}», ne trovo {trovati}. Aggiorna strumenti/artefatto.py")
    return testo.replace(vecchio, nuovo)


def adatta(nome, t):
    if nome == "index.html":
        t = re.sub(r"<title>.*?</title>", f"<title>{TITOLO}</title>", t, count=1)
    if nome.endswith(".css"):
        t = re.sub(rf"url\(([\"']?)/({CARTELLE})/", r"url(\1../\2/", t)
    else:
        t = re.sub(rf"([\"'`])/({CARTELLE})/", r"\1\2/", t)
    if nome == "js/config.js":
        t = cambia(t, '"/storico.json"', '"storico.json"', nome)
    if nome == "js/sito.js":
        t = cambia(t, r'''/^([a-z]+:|\/)/i.test(f) ? f : "/" + f;''', r'''f.replace(/^\/(?!\/)/, "");''', nome)
    if nome == "js/rune-pagine.js":
        t = cambia(t, '  daCancelletto(); if (location.pathname === "/index.html") history.replaceState(null, "", "/" + location.search + location.hash);\n', "", nome)
        t = re.sub(r"// I vecchi indirizzi con #.*?\n}\n", "", t, count=1, flags=re.S)
        t = cambia(t, "location.pathname", "barra.pathname", nome, 0)
        t = re.sub(r"\bhistory\.(state|pushState|replaceState|back)\b", r"barra.\1", t)
        t = cambia(t, "const pages = ", INDIRIZZI + "const pages = ", nome)
        if "daCancelletto" in t or "location.search" in t:
            sys.exit(f"{nome}: la gestione degli indirizzi è cambiata. Aggiorna strumenti/artefatto.py")
    rimasti = re.findall(rf"[\"'`(]/(?:{CARTELLE})/[^\"'`)]*", t)
    if rimasti:
        sys.exit(f"{nome}: percorsi non adattati: {rimasti}")
    return t


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    copia = Path(sys.argv[1]).resolve()
    if copia == SITO or SITO in copia.parents or copia in SITO.parents:
        sys.exit("Scegli una cartella fuori dal sito.")
    if copia.exists() and any(copia.iterdir()):
        sys.exit(f"{copia} non è vuota: scegline una nuova.")
    for f in sorted(SITO.rglob("*")):
        nome = f.relative_to(SITO).as_posix()
        if not f.is_file() or f.name.startswith(".") or f.suffix == ".md" or nome == "404.html":
            continue
        meta = copia / nome
        meta.parent.mkdir(parents=True, exist_ok=True)
        if f.suffix in (".html", ".css", ".js"):
            meta.write_text(adatta(nome, f.read_text("utf-8")), "utf-8")
        else:
            shutil.copyfile(f, meta)
        print(nome)


main()
