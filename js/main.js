/* ================================================================
   MAIN.JS — Luna Franconi, Psicologa Clinica
   ================================================================
   INDICE:
   1. Anno corrente nel footer
   2. Hamburger menu (mobile)
   3. Animazioni scroll (IntersectionObserver)
   4. Gestione form di contatto
================================================================ */

document.addEventListener('DOMContentLoaded', () => {


  /* --------------------------------------------------------------
     1. ANNO CORRENTE
     Aggiorna automaticamente il copyright nel footer ogni anno.
  -------------------------------------------------------------- */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }


  /* --------------------------------------------------------------
     2. HAMBURGER MENU — mobile
     Apre/chiude il menu a voci e aggiorna aria-expanded
     per l'accessibilità degli screen reader.
  -------------------------------------------------------------- */
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');

  if (navToggle && navLinks) {

    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Chiudi il menu quando si clicca su qualsiasi voce
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }


  /* --------------------------------------------------------------
     3. ANIMAZIONI SCROLL — IntersectionObserver
     Ogni elemento con classe .fade-in riceve la classe .visible
     non appena entra nel viewport, scatenando la transizione CSS.

     threshold: 0.1   → si attiva quando il 10% è visibile
     rootMargin       → piccolo offset dal basso per anticipare
                        leggermente l'animazione
  -------------------------------------------------------------- */
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);   // osserva una sola volta
        }
      });
    },
    {
      threshold:  0.1,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));


  /* --------------------------------------------------------------
     4. FORM DI CONTATTO
     Di default simula l'invio (nessuna email reale).

     Per attivare l'invio reale hai due opzioni:

     A) FORMSPREE (consigliato — no backend):
        - Registrati su https://formspree.io
        - Aggiungi action="https://formspree.io/f/TUO_ID" al <form>
        - Rimuovi l'attributo onsubmit dal <form> in index.html
        - Commenta o cancella la funzione handleSubmit qui sotto

     B) BACKEND PROPRIO (PHP / Node / altro):
        - Sostituisci il blocco "// Simula invio" con una fetch():
          fetch('/api/contatto', { method:'POST', body: new FormData(form) })
            .then(r => r.ok ? showFeedback() : alert('Errore invio'))
            .catch(() => alert('Errore di rete'));
  -------------------------------------------------------------- */
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');

  if (contactForm && formFeedback) {

    // ✏️ URL del backend — in sviluppo locale va bene così.
    //    In produzione sostituisci con l'URL reale del tuo server,
    //    es: 'https://api.tuodominio.it/api/contatto'
    const API_URL = 'http://localhost:3000/api/contatto';

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Validazione nativa HTML5 — browser mostra i messaggi di errore
      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      // Blocca il pulsante per evitare doppio invio
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const testoOriginale = submitBtn.textContent;
      submitBtn.disabled    = true;
      submitBtn.textContent = 'Invio in corso…';

      // Raccogli i dati del form come oggetto JSON
      const dati = {
        nome:      contactForm.nome.value.trim(),
        email:     contactForm.email.value.trim(),
        motivo:    contactForm.motivo.value,
        messaggio: contactForm.messaggio.value.trim(),
      };

      try {
        const risposta = await fetch(API_URL, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(dati),
        });

        const json = await risposta.json();

        if (risposta.ok && json.ok) {
          // ✅ Successo — mostra il messaggio di conferma
          formFeedback.textContent = '✓ Grazie per il tuo messaggio! Ti risponderò al più presto.';
          formFeedback.style.borderColor = 'var(--color-mint-deep)';
          formFeedback.classList.add('visible');
          contactForm.reset();
          formFeedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        } else {
          // ⚠️ Errore di validazione o server — mostra i dettagli
          const errori = json.errori ? json.errori.join('\n') : 'Errore sconosciuto.';
          formFeedback.textContent = '⚠ ' + errori;
          formFeedback.style.background    = '#fdecea';
          formFeedback.style.borderColor   = '#c0392b';
          formFeedback.classList.add('visible');
          formFeedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

      } catch (errore) {
        // 🔴 Errore di rete (server non raggiungibile)
        formFeedback.textContent     = '⚠ Impossibile contattare il server. Riprova più tardi.';
        formFeedback.style.background  = '#fdecea';
        formFeedback.style.borderColor = '#c0392b';
        formFeedback.classList.add('visible');
        console.error('Errore di rete:', errore);

      } finally {
        // Riabilita sempre il pulsante a prescindere dall'esito
        submitBtn.disabled    = false;
        submitBtn.textContent = testoOriginale;
      }
    });
  }


}); // fine DOMContentLoaded
