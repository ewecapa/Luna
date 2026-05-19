/* ================================================================
   SERVER.JS — Backend per il form di contatto
   ================================================================
   Stack: Node.js + Express + Nodemailer
   Avvio sviluppo : npm run dev   (riavvio automatico con nodemon)
   Avvio produzione: npm start
================================================================ */

'use strict';

// ----------------------------------------------------------------
// DIPENDENZE
// ----------------------------------------------------------------
const express    = require('express');
const nodemailer = require('nodemailer');
const cors       = require('cors');
require('dotenv').config();   // carica le variabili da .env


// ----------------------------------------------------------------
// CONFIGURAZIONE APP
// ----------------------------------------------------------------
const app  = express();
const PORT = process.env.PORT || 3000;


// ----------------------------------------------------------------
// MIDDLEWARE
// ----------------------------------------------------------------

// Parsing JSON — permette di leggere req.body dalle richieste fetch()
app.use(express.json());

// CORS — permette al frontend (su porta diversa) di chiamare questo server.
// In sviluppo accetta solo Live Server; in produzione metti il dominio reale.
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://127.0.0.1:5500',
  methods: ['POST'],
}));


// ----------------------------------------------------------------
// NODEMAILER — configurazione trasporto email
//
// Usiamo Gmail come provider. Requisiti:
//   1. Account Gmail attivo
//   2. Autenticazione a due fattori attivata sull'account
//   3. App Password generata (NON la password normale)
//
// Come generare l'App Password:
//   → myaccount.google.com → Sicurezza → Verifica in due passaggi
//   → "Password per le app" → seleziona "Posta" → "Altro"
//   → copia le 16 cifre generate e incollale in .env come GMAIL_APP_PASSWORD
// ----------------------------------------------------------------
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

// Verifica la connessione SMTP all'avvio — utile per diagnosticare
// problemi di credenziali subito, senza aspettare il primo invio
transporter.verify((error) => {
  if (error) {
    console.error('❌ Connessione SMTP fallita:', error.message);
    console.error('   Controlla GMAIL_USER e GMAIL_APP_PASSWORD nel file .env');
  } else {
    console.log('✅ Connessione SMTP Gmail ok — pronto per inviare email');
  }
});


// ----------------------------------------------------------------
// VALIDAZIONE — funzione helper
// Ritorna un array di errori (vuoto = tutto ok)
// ----------------------------------------------------------------
function validateForm(body) {
  const errors = [];

  if (!body.nome    || body.nome.trim().length < 2)
    errors.push('Nome troppo corto (minimo 2 caratteri)');

  if (!body.email   || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email))
    errors.push('Indirizzo email non valido');

  if (!body.messaggio || body.messaggio.trim().length < 10)
    errors.push('Messaggio troppo corto (minimo 10 caratteri)');

  return errors;
}


// ----------------------------------------------------------------
// ROUTE POST /api/contatto
// Riceve i dati del form, li valida, invia l'email.
// ----------------------------------------------------------------
app.post('/api/contatto', async (req, res) => {

  // 1. Estrai i campi dal body
  const { nome, email, motivo, messaggio } = req.body;

  // 2. Validazione
  const errori = validateForm(req.body);
  if (errori.length > 0) {
    // 422 Unprocessable Entity = i dati arrivati ma non sono validi
    return res.status(422).json({ ok: false, errori });
  }

  // 3. Componi le email
  //    - "avviso" → arriva a Luna con i dati del contatto
  //    - "conferma" → arriva all'utente per rassicurarlo
  const motivoLabel = {
    ansia:     'Ansia e stress',
    umore:     'Umore e depressione',
    relazioni: 'Relazioni',
    crescita:  'Crescita personale',
    online:    'Colloquio online',
    altro:     'Altro',
  }[motivo] || 'Non specificato';

  // Email a Luna — avviso di nuovo contatto
  const mailAvviso = {
    from:    `"Sito Web" <${process.env.GMAIL_USER}>`,
    to:      process.env.RECIPIENT_EMAIL,
    replyTo: email,    // rispondendo a questa email si risponde all'utente
    subject: `Nuovo contatto dal sito — ${nome}`,
    text: [
      `Hai ricevuto un nuovo messaggio dal form di contatto del tuo sito.`,
      ``,
      `Nome:    ${nome}`,
      `Email:   ${email}`,
      `Area:    ${motivoLabel}`,
      ``,
      `Messaggio:`,
      messaggio.trim(),
      ``,
      `---`,
      `Rispondi direttamente a questa email per scrivere a ${nome}.`,
    ].join('\n'),
    // Versione HTML — più leggibile nel client email
    html: `
      <div style="font-family: Georgia, serif; max-width: 560px; color: #241a16;">
        <p style="color:#4a8f5a; font-size:12px; letter-spacing:2px; text-transform:uppercase;">
          Nuovo messaggio dal sito
        </p>
        <h2 style="font-weight:400; margin-top:0;">${nome}</h2>
        <table style="border-collapse:collapse; width:100%; margin-bottom:24px;">
          <tr>
            <td style="padding:8px 0; border-bottom:1px solid #ccc4b8; color:#4a3d38; width:80px;">Email</td>
            <td style="padding:8px 0; border-bottom:1px solid #ccc4b8;"><a href="mailto:${email}">${email}</a></td>
          </tr>
          <tr>
            <td style="padding:8px 0; border-bottom:1px solid #ccc4b8; color:#4a3d38;">Area</td>
            <td style="padding:8px 0; border-bottom:1px solid #ccc4b8;">${motivoLabel}</td>
          </tr>
        </table>
        <p style="color:#4a3d38; font-size:13px; margin-bottom:8px;">Messaggio:</p>
        <blockquote style="margin:0; padding:16px 20px; background:#f2efe9; border-left:3px solid #4a8f5a;">
          ${messaggio.trim().replace(/\n/g, '<br>')}
        </blockquote>
        <p style="margin-top:24px; font-size:12px; color:#8a7a75;">
          Rispondi a questa email per scrivere direttamente a ${nome}.
        </p>
      </div>
    `,
  };

  // Email all'utente — conferma ricezione
  const mailConferma = {
    from:    `"Luna Franconi" <${process.env.GMAIL_USER}>`,
    to:      email,
    subject: 'Ho ricevuto il tuo messaggio',
    text: [
      `Ciao ${nome},`,
      ``,
      `grazie per avermi scritto. Ho ricevuto il tuo messaggio`,
      `e ti risponderò al più presto.`,
      ``,
      `A presto,`,
      `Luna Franconi`,
      `Psicologa Clinica`,
    ].join('\n'),
    html: `
      <div style="font-family: Georgia, serif; max-width: 560px; color: #241a16;">
        <p>Ciao ${nome},</p>
        <p>grazie per avermi scritto. Ho ricevuto il tuo messaggio
           e ti risponderò al più presto.</p>
        <p style="margin-top:32px;">A presto,<br>
          <strong>Luna Franconi</strong><br>
          <span style="color:#4a3d38; font-size:13px;">Psicologa Clinica</span>
        </p>
      </div>
    `,
  };

  // 4. Invia entrambe le email in parallelo
  try {
    await Promise.all([
      transporter.sendMail(mailAvviso),
      transporter.sendMail(mailConferma),
    ]);

    console.log(`📧 Email inviata — da: ${email} (${nome}), area: ${motivoLabel}`);
    return res.status(200).json({ ok: true, messaggio: 'Email inviata con successo' });

  } catch (err) {
    // Logga l'errore completo sul server ma non esporlo al client
    console.error('❌ Errore invio email:', err.message);
    return res.status(500).json({ ok: false, errori: ['Errore durante l\'invio. Riprova più tardi.'] });
  }
});


// ----------------------------------------------------------------
// ROUTE DI HEALTH CHECK — utile per verificare che il server giri
// Prova con: curl http://localhost:3000/health
// ----------------------------------------------------------------
app.get('/health', (req, res) => {
  res.json({ ok: true, server: 'luna-franconi-backend', timestamp: new Date().toISOString() });
});


// ----------------------------------------------------------------
// AVVIO SERVER
// ----------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`🚀 Server in ascolto su http://localhost:${PORT}`);
  console.log(`   Frontend atteso su: ${process.env.FRONTEND_URL || 'http://127.0.0.1:5500'}`);
  console.log(`   Health check:       http://localhost:${PORT}/health`);
});
