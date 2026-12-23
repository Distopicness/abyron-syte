// Le pagine del sito stanno in index.html, le immagini in img/
/* ==================================================================
   CONFIGURAZIONE: modifica solo questo blocco per aggiornare il sito.
   I campi link lasciati vuoti ("") mostrano un avviso "in arrivo".
   Non inserire MAI qui chiavi API segrete: il codice è pubblico.
   ================================================================== */
const CONFIG = {
  ipJava: "play.abyron.net",
  versione: "26.3",

  // Stesso indirizzo di Java. Finché la porta è vuota il riquadro resta "In arrivo"
  bedrock: { ip: "play.abyron.net", porta: "", versione: "" },

  // Dati del grafico giocatori, scritti da strumenti/raccogli-giocatori.mjs accanto a questa pagina
  storico: "storico.json",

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
  // e, più sotto nel file, una <section data-page="nome-pagina" hidden>.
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

  // Domande frequenti (pagina FAQ). Per aggiungerne una copia una riga. link è facoltativo: una pagina del sito, es. "regole"
  faq: [
    { domanda: "Qual è l'indirizzo del server?", risposta: "Entra con Minecraft Java 26.3 all'indirizzo play.abyron.net.", link: "entra", testoLink: "Come entrare" },
    { domanda: "Posso giocare da Bedrock?", risposta: "Non ancora: per ora si entra solo da Java. Quando il supporto a Bedrock sarà pronto pubblicheremo indirizzo e porta tra le news.", link: "news", testoLink: "Vai alle news" },
    { domanda: "Quando apre il server?", risposta: "La data non è ancora stata annunciata. Abyron aprirà con la modalità Faction e la data uscirà tra le news.", link: "news", testoLink: "Vai alle news" },
    { domanda: "Quali mod posso usare?", risposta: "Vanno bene quelle per prestazioni e grafica, come OptiFine, Sodium e shader. Se hai un dubbio, chiedi prima allo staff.", link: "regole", testoLink: "Leggi le regole" },
    { domanda: "Come segnalo un giocatore?", risposta: "Apri un ticket su Discord con il tuo nickname, il numero della regola e uno screenshot o un video.", link: "regole", testoLink: "Leggi le regole" },
    { domanda: "Come entro nello staff?", risposta: "Scegli un ruolo nella pagina Candidature e compila il questionario.", link: "candidature", testoLink: "Vai alle candidature" }
  ],

  // Per pubblicare una news aggiungi una riga. data: "AAAA-MM-GG".
  // link è facoltativo (https://...). L'ordine per data è automatico.
  // immagine: "faction", "sito" o "bedrock" (già dentro la pagina), oppure un file accanto alla pagina o un link https. Orizzontale, almeno 960x600. Vuota = immagine del sito
  news: [
    { data: "2026-12-22", titolo: "Si apre con Faction", immagine: "faction", testo: "Abbiamo scelto: Abyron aprirà con la modalità Faction. La data di apertura uscirà in questa pagina.", link: "" },
    { data: "2026-12-22", titolo: "Il sito di Abyron è online", immagine: "sito", testo: "Qui trovi l'indirizzo del server, le regole, lo staff e lo store. Gli annunci usciranno in questa pagina.", link: "" },
    { data: "2026-12-22", titolo: "Bedrock arriverà più avanti", immagine: "bedrock", testo: "Per ora si entra solo da Java 26.3. Quando il supporto a Bedrock sarà pronto pubblicheremo indirizzo e porta.", link: "" }
  ],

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

  // Ban e mute. null = elenco non ancora collegato: al suo posto si vedono le righe di "esempi" (toglile quando vuoi, con esempi: null)
  // Formato di una riga: { nick: "...", motivo: "...", data: "AAAA-MM-GG", scadenza: "AAAA-MM-GG" }
  // scadenza "" = permanente (rosso); scadenza futura = temporanea (giallo); scadenza passata, oppure tolto: true = terminata (grigio)
  ban: null,
  mute: null,
  esempi: [
    { nick: "Esempio 1", motivo: "Sanzione temporanea", data: "2026-12-20", scadenza: "2099-12-31" },
    { nick: "Esempio 2", motivo: "Sanzione permanente", data: "2026-12-18", scadenza: "" },
    { nick: "Esempio 3", motivo: "Sanzione terminata", data: "2026-12-01", scadenza: "2026-12-08" }
  ],

  // azione: cosa fa nella scena con tutti ("plugin", "build", "chat", "parkour", "server", "pulizie"; ognuna una volta sola). Vuota = in piedi, saluta
  // skin: nick Minecraft del giocatore (skin inclusa nella pagina, vedi SAVED, oppure presa da minotar.net) oppure un file .png accanto a questa pagina o un link https. Vuota = skin d'esempio
  staff: [
    { nick: "MttwVibes", ruolo: "Founder", bio: "Si occupa dei plugin e della gestione dello staff.", skin: "MttwVibes", azione: "plugin" },
    { nick: "detriixxx", ruolo: "Founder", bio: "Si occupa delle build.", skin: "detriixxx", azione: "build" },
    { nick: "Distopicness", ruolo: "Admin+", bio: "Si occupa della gestione dello staff e del server Discord.", skin: "Distopicness", azione: "chat" },
    { nick: "JustRob26", ruolo: "Admin", bio: "Si occupa dei parkour e del sito web.", skin: "JustRob26", azione: "parkour" },
    { nick: "patatuffol0", ruolo: "Developer", bio: "Sviluppa il server, i plugin e tutto quello che ci gira intorno.", skin: "patatuffol0", azione: "server" },
    { nick: "MONKE1824", ruolo: "Mod+", bio: "Schiavo dello staff.", skin: "MONKE1824", azione: "pulizie" }
  ],

  // link: pagina del pacchetto su Tebex, CraftingStore o simili
  store: [
    { nome: "Cometa",    prezzo: "4,99 €",  popolare: false, link: "",
      vantaggi: ["Prefisso Cometa in chat", "Nickname colorato", "Scia di particelle"] },
    { nome: "Nebula",    prezzo: "9,99 €",  popolare: true,  link: "",
      vantaggi: ["Tutto quello che include Cometa", "Prefisso Nebula animato", "Cappelli cosmetici", "Ruolo dedicato su Discord"] },
    { nome: "Supernova", prezzo: "19,99 €", popolare: false, link: "",
      vantaggi: ["Tutto quello che include Nebula", "Effetto speciale all'ingresso", "Pet cosmetico", "Accesso anticipato agli eventi di prova"] }
  ]
};
