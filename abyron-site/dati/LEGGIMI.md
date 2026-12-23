# Contenuti del sito

Qui si aggiornano news, staff, ban, mute, store e FAQ. Il resto (indirizzo, link, menu, candidature) sta in `js/config.js`.

Questi file sono pubblici: non scriverci password o chiavi.

## Regole dei file JSON

- Nomi dei campi e testi vanno tra virgolette doppie: `"nick": "JustRob26"`.
- Le righe `{ ... }` sono separate da virgole. Dopo l'ultima la virgola **non** ci va.
- Per scrivere le virgolette dentro un testo usa `\"`.
- Le date sono `"AAAA-MM-GG"`.
- Se un file ha un errore, la sua sezione mostra un avviso e il resto del sito funziona. Se è sbagliata una sola riga, viene saltata solo quella. Il motivo è nella console del browser (F12).

## news.json

`data`, `titolo`, `testo`; facoltativi `immagine` e `link` (https://...). L'ordine per data è automatico.

`immagine`: `"faction"`, `"sito"` o `"bedrock"`, oppure un file del sito o un link https. Orizzontale, almeno 960x600. Vuota = immagine del sito.

## staff.json

`nick`, `ruolo`; facoltativi `bio`, `skin`, `azione`.

- `skin`: nick Minecraft del giocatore, un file .png del sito o un link https. Vuota = skin d'esempio.
- `azione`: cosa fa nella scena con tutti: `"plugin"`, `"build"`, `"chat"`, `"parkour"`, `"server"`, `"pulizie"`, ognuna una volta sola. Vuota = in piedi, saluta.

## ban.json e mute.json

`null` = elenco non ancora collegato: si vedono le righe di prova (`esempi` in `js/config.js`). `[]` = nessuna sanzione.

```json
[
  { "nick": "Giocatore", "motivo": "Uso di cheat", "data": "2026-12-20", "scadenza": "2027-01-20" }
]
```

- `scadenza` `""` = permanente (rosso), futura = temporanea (giallo), passata = terminata (grigio). Va sempre scritta.
- `"tolto": true` = terminata prima del tempo.

## store.json

`nome`, `prezzo` (testo, es. `"4,99 €"`), `vantaggi` (elenco di testi); facoltativi `popolare` (`true` o `false`) e `link`, la pagina del pacchetto su Tebex, CraftingStore o simili.

## faq.json

`domanda`, `risposta`; facoltativi `link` (una pagina del sito, es. `"regole"`) e `testoLink`, da scrivere insieme.
