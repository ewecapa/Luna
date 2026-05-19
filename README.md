# Luna Franconi — Sito Web
Sito one-page per Luna Franconi, Psicologa Clinica.

---

## Struttura del progetto

```
luna-franconi/
├── index.html          ← struttura e contenuto della pagina
├── css/
│   └── style.css       ← tutti gli stili (colori, layout, responsive)
├── js/
│   └── main.js         ← interazioni (menu, animazioni, form)
├── assets/
│   ├── logo-navbar.png ← logo piccolo nella barra di navigazione
│   └── foto-hero.jpg   ← immagine grande nella sezione hero
└── README.md           ← questo file
```

---

## Come personalizzare

Cerca il commento `✏️` nei file: ogni punto modificabile è segnalato.

### Contenuti (index.html)
| Cosa                  | Cerca in index.html                     |
|-----------------------|-----------------------------------------|
| Nome e titolo         | `hero__name`, `hero__title`             |
| Frase di accoglienza  | `hero__tagline`                         |
| Testo biografia       | `bio__text`                             |
| Card ambiti           | `area-card` (aggiungi/rimuovi blocchi)  |
| Citazione             | `blockquote`                            |
| Mappa Google Maps     | attributo `src` dell'`<iframe>`         |
| Indirizzo e orari     | `studio-info`                           |
| Telefono / email      | `contact__item-value`                   |
| Numero iscrizione albo| footer                                  |

### Immagini (assets/)
Sostituisci i file nella cartella `assets/` mantenendo gli stessi nomi,
oppure cambia il `src` nei rispettivi tag `<img>` in index.html.

| File                  | Usato in                  | Tag in index.html      |
|-----------------------|---------------------------|------------------------|
| `logo-navbar.png`     | Navbar (piccolo)          | `.nav__logomark`       |
| `foto-hero.jpg`       | Hero section (grande)     | `.hero__logo`          |

### Colori (css/style.css)
Modifica le variabili nella sezione `:root` in cima al file:
```css
--color-bg:        #faf9f6;   /* sfondo principale */
--color-mint:      #b8e6c1;   /* hover card        */
--color-mint-deep: #4a8f5a;   /* accenti e label   */
--color-ink:       #1e0f08;   /* titoli            */
--color-text:      #241a16;   /* testo corpo       */
```

### Dimensioni logo e immagine hero (css/style.css)
- **Logo navbar**: `.nav__logomark { height: 1.4em; }` — cambia il valore
- **Immagine hero**: `.hero__logo { width: clamp(140px, 18vw, 220px); }` — modifica i tre valori

---

## Attivare l'invio email del form

Il form usa un mini backend Node.js nella cartella `backend/`.

### 1 — Prerequisiti
- [Node.js](https://nodejs.org) installato (versione 18 o superiore)

### 2 — Installa le dipendenze
```bash
cd backend
npm install
```

### 3 — Crea il file .env
```bash
# Dalla cartella backend/
cp .env.example .env
```
Apri `.env` e compila i valori. **Non committare mai `.env` su Git** (è già nel `.gitignore`).

### 4 — Genera l'App Password Gmail
Il backend usa Gmail per inviare le email. Non puoi usare la password normale:
1. Vai su [myaccount.google.com](https://myaccount.google.com)
2. **Sicurezza** → **Verifica in due passaggi** (deve essere attiva)
3. Cerca **"Password per le app"** (o "App passwords")
4. Seleziona *Posta* → *Altro* → dai un nome (es. "Sito Luna")
5. Copia le **16 cifre** generate
6. Incollale in `.env` come valore di `GMAIL_APP_PASSWORD`

### 5 — Avvia il backend
```bash
# Sviluppo (si riavvia da solo quando modifichi server.js)
npm run dev

# Produzione
npm start
```
Il server parte su `http://localhost:3000`. Verifica che funzioni:
```bash
curl http://localhost:3000/health
# → {"ok":true,"server":"luna-franconi-backend",...}
```

### 6 — Avvia anche il frontend
Apri `index.html` con Live Server in VS Code (pulsante **Go Live** in basso a destra).
I due processi devono girare insieme: backend su porta 3000, frontend su porta 5500.

---

### Cosa succede quando l'utente invia il form
1. `main.js` fa una `fetch POST` a `http://localhost:3000/api/contatto`
2. Il backend valida i dati e invia **due email in parallelo**:
   - Una a **Luna** con i dati del contatto (con reply-to all'utente)
   - Una all'**utente** come conferma di ricezione
3. Il frontend mostra il messaggio di successo (verde) o errore (rosso)

---

## Mappa Google Maps
1. Vai su [maps.google.com](https://maps.google.com)
2. Cerca l'indirizzo dello studio
3. Clicca **Condividi** → **Incorpora una mappa**
4. Copia il valore dell'attributo `src` dall'iframe
5. Incollalo nel tag `<iframe>` in `index.html` (sezione Studio)

---

## Deploy (mettere online)
Il sito è composto solo da file statici: HTML, CSS, JS e immagini.
Funziona su qualsiasi hosting, anche il più economico.

Opzioni gratuite consigliate:
- **Netlify** — trascina la cartella su [netlify.com/drop](https://app.netlify.com/drop)
- **GitHub Pages** — carica il progetto su GitHub e attiva Pages nelle impostazioni
- **Vercel** — collega il repository GitHub su [vercel.com](https://vercel.com)
