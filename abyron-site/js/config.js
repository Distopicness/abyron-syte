// Le pagine del sito stanno in index.html, le immagini in img/
/* ==================================================================
   CONFIGURAZIONE: modifica solo questo blocco per aggiornare il sito.
   News, staff, ban, mute, store e FAQ stanno nella cartella dati/ (guida in dati/LEGGIMI.md).
   I campi link lasciati vuoti ("") mostrano un avviso "in arrivo".
   Non inserire MAI qui chiavi API segrete: il codice è pubblico.
   ================================================================== */
const CONFIG = {
  ipJava: "play.abyron.net",
  versione: "26.3",

  // Stesso indirizzo di Java. Finché la porta è vuota il riquadro resta "In arrivo"
  bedrock: { ip: "play.abyron.net", porta: "", versione: "" },

  // Dati del grafico giocatori, scritti da strumenti/raccogli-giocatori.mjs accanto a questa pagina
  storico: "/storico.json",

  // Link di invito, es. "https://discord.gg/xxxxxxx"
  discord: "https://discord.gg/gFXBTgkQc",
  // Canale dei ticket su Discord: un invito creato da quel canale (https://discord.gg/...) o il suo link (https://discord.com/channels/...).
  // Vuoto = i tasti "Apri un ticket" portano all'invito generale qui sopra
  ticket: "",
  telegram: "https://t.me/AbyronGroup", // es. "https://t.me/nomecanale"
  // Altri social, mostrati in fondo al sito accanto a Discord e Telegram: incolla il link (https://...). Vuoto = l'icona non compare
  social: { instagram: "", tiktok: "", youtube: "", x: "" },

  // Versione mostrata in fondo a ogni pagina: cambia numero e data ("AAAA-MM-GG") a ogni aggiornamento
  sito: { versione: "1.7.1", aggiornato: "2026-12-23" },

  // Voci della barra in alto, nell'ordine in cui appaiono
  barra: [
    { nome: "News",        pagina: "news" },
    { nome: "Regole",      pagina: "regole" },
    { nome: "Candidature", pagina: "candidature" },
    { nome: "Ban",         pagina: "ban" },
    { nome: "Store",       pagina: "store" }
  ],

  // Voci extra della tendina laterale. Per una nuova pagina aggiungi qui una riga
  // in index.html una <section data-page="nome-pagina" hidden> e il nome nell'elenco di vercel.json.
  tendina: [
    { nome: "Come entrare", pagina: "entra" },
    { nome: "Statistiche", pagina: "statistiche" },
    { nome: "FAQ", pagina: "faq" }
  ],

  // Fondo del sito: descrizione e colonne di link. pagina = una pagina del sito; "discord", "telegram" e "ticket" usano i link qui sopra
  fondo: {
    testo: "Server Minecraft italiano per Java 26.3. Si parte con la modalità Faction: territori da difendere, guerre e alleanze.",
    colonne: [
      { titolo: "Gioca", voci: [{ nome: "Home", pagina: "home" }, { nome: "Come entrare", pagina: "entra" }, { nome: "News", pagina: "news" }, { nome: "Statistiche", pagina: "statistiche" }, { nome: "Store", pagina: "store" }] },
      { titolo: "Community", voci: [{ nome: "Discord", link: "discord" }, { nome: "Telegram", link: "telegram" }, { nome: "Candidature", pagina: "candidature" }] },
      { titolo: "Aiuto", voci: [{ nome: "Regole", pagina: "regole" }, { nome: "FAQ", pagina: "faq" }, { nome: "Ban", pagina: "ban" }, { nome: "Apri un ticket", link: "ticket" }] }
    ]
  },

  // Riquadro Faction della home e finestra con i dettagli.
  // immagine: file accanto a questa pagina o link https (consigliata orizzontale, almeno 1600x900). Vuota = spazio segnaposto
  faction: {
    immagine: "faction", // "faction" è la foto già dentro la pagina (elenco FOTO più sotto); oppure un file accanto alla pagina o un link
    dettagli: [
      { titolo: "Territori",         testo: "Rivendica le tue terre e difendile dalle altre fazioni." },
      { titolo: "Guerre e alleanze", testo: "Scegli con chi schierarti e contro chi combattere." },
      { titolo: "Gioco di gruppo",   testo: "È pensata per chi gioca insieme: trova i tuoi compagni e parti." }
    ],
    apertura: "" // es. "15 gennaio 2027". Vuota = "Da annunciare"
  },

  // Parkour dell'hub, nella home. premi: elenco dei premi veri, es. ["Titolo in chat", "Cappello"]. Vuoto = solo "Premi esclusivi"
  parkour: { immagine: "parkour", difficolta: "Molto alta", livello: 5, checkpoint: 8, premi: [] },

  // Rune nascoste: testo mostrato a chi le trova tutte. Vuoto = solo i complimenti.
  // Attenzione: chi sa leggere il codice può segnarle come trovate senza cercarle, quindi il premio va consegnato dallo staff.
  rune: { premio: "" },

  // Candidature. "Candidati" apre il questionario: prima le domande per tutti, poi quelle del ruolo.
  // tipo: "breve" (una riga), "numero", "lungo" (testo), "scelta" (con opzioni). facoltativa: true = si può saltare. nota = aiuto sotto la domanda
  // link: un modulo esterno (https://...) da aprire al posto del questionario. Vuoto = questionario del sito
  domandeTutti: [
    { testo: "Nickname in gioco", tipo: "breve" },
    { testo: "Nome utente Discord", tipo: "breve" },
    { testo: "Età", tipo: "numero" },
    { testo: "Tempo libero a settimana", tipo: "scelta", opzioni: ["Meno di 5 ore", "5-10 ore", "10-20 ore", "Più di 20 ore"] }
  ],
  candidature: [
    { ruolo: "Helper", testo: "Accoglie i nuovi giocatori e risponde alle domande in chat.", link: "", domande: [
      { testo: "Hai già fatto parte dello staff di un server?", tipo: "lungo", nota: "Se sì, dì quale server e cosa facevi." },
      { testo: "Un nuovo giocatore chiede in chat come si crea una fazione. Cosa gli rispondi?", tipo: "lungo" },
      { testo: "Due giocatori litigano in chat e uno dei due insulta anche te. Cosa fai?", tipo: "lungo" },
      { testo: "Perché vuoi fare l'Helper su Abyron?", tipo: "lungo" }
    ] },
    { ruolo: "Moderatore", testo: "Gestisce segnalazioni e ban appeal, in gioco e su Discord.", link: "", domande: [
      { testo: "Che esperienza hai come moderatore?", tipo: "lungo", nota: "Server, ruolo e per quanto tempo. Se non ne hai, scrivilo pure." },
      { testo: "Sospetti che un giocatore usi dei cheat, ma non hai prove. Come ti muovi?", tipo: "lungo" },
      { testo: "Un tuo amico infrange una regola. Cosa fai?", tipo: "lungo" },
      { testo: "Un giocatore bannato apre un appeal e dice che è stato un errore. Come lo valuti?", tipo: "lungo" }
    ] },
    { ruolo: "Tester", testo: "Prova le novità prima degli altri e segnala bug e problemi.", link: "", domande: [
      { testo: "Da dove giochi?", tipo: "scelta", opzioni: ["Java", "Bedrock", "Entrambe"] },
      { testo: "Racconta un bug che hai trovato in un gioco: cosa succedeva e come si ripeteva?", tipo: "lungo" },
      { testo: "Provando una novità scopri un modo per duplicare gli oggetti. Cosa fai?", tipo: "lungo" },
      { testo: "Quali parti del Faction ti piacerebbe provare per prime?", tipo: "lungo" }
    ] },
    { ruolo: "Content creator", testo: "Racconta Abyron con video, live e clip.", link: "", domande: [
      { testo: "Dove pubblichi di più?", tipo: "scelta", opzioni: ["YouTube", "Twitch", "TikTok", "Altro"] },
      { testo: "Link del canale", tipo: "breve" },
      { testo: "Iscritti o follower", tipo: "breve", facoltativa: true },
      { testo: "Ogni quanto pubblichi?", tipo: "lungo" },
      { testo: "Che contenuti faresti su Abyron?", tipo: "lungo" }
    ] }
  ],

  // Righe di prova di Ban e mute: si vedono finché dati/ban.json o dati/mute.json contengono solo null. Per toglierle: esempi: null
  esempi: [
    { nick: "Esempio 1", motivo: "Sanzione temporanea", data: "2026-12-20", scadenza: "2099-12-31" },
    { nick: "Esempio 2", motivo: "Sanzione permanente", data: "2026-12-18", scadenza: "" },
    { nick: "Esempio 3", motivo: "Sanzione terminata", data: "2026-12-01", scadenza: "2026-12-08" }
  ]
};
