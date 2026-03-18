'use strict';

// Importiamo la funzioni utili per la sicurezza e la classe per i messaggi
import { sanitizeInput, isValidEmail } from './utils/pulizia.js';
import Messaggio from './utils/messaggi.js';

/**
 * Restituisce il markup HTML della pagina di registrazione.
 * @returns {string} - Template HTML della pagina "Registro"
 */
export function createRegistro() {
  return `
    <main class="hero">
      <div class="register-form text-start">
        

        <h2 class="fw-bold mb-3 fs-3">Registrati</h2>
        <!-- Alert dinamico per feedback utente -->
        <div id="formMessage" class="alert d-none" role="alert"></div>
        <!-- Form con id per intercettare l'evento -->
        <form id="registerForm" method="post" novalidate>

         
          <div class="mb-1">
            <label for="name" class="form-label fs-5">Nome Account</label>
            <input type="text" class="form-control form-control-lg" id="name"
              placeholder="Inserisci il tuo nome" required>
          </div>

          
          <div class="mb-1">
            <label for="email" class="form-label fs-5">Email</label>
            <input type="email" class="form-control form-control-lg" id="email"
              placeholder="Inserisci la tua email" required>
          </div>

       
          <div class="mb-1">
            <label for="password" class="form-label fs-5">Password</label>
            <input type="password" class="form-control form-control-lg" id="password"
              placeholder="Crea una password" required>
          </div>

         
          <div class="mb-1">
            <label for="confirmPassword" class="form-label fs-5">Conferma Password</label>
            <input type="password" class="form-control form-control-lg" id="confirmPassword"
              placeholder="Ripeti la password" required>
          </div>

        
          <div class="mb-3">
            <label class="form-label fs-5">Tipo di Utente</label><br>
            <div class="form-check form-check-inline">
              <input class="form-check-input" type="radio" name="role" id="roleUtente" value="normale" required>
              <label class="form-check-label fs-5" for="roleUtente">Utente Normale</label>
            </div>
            <div class="form-check form-check-inline">
              <input class="form-check-input" type="radio" name="role" id="roleTrainer" value="personal_trainer" required>
              <label class="form-check-label fs-5" for="roleTrainer">Personal Trainer</label>
            </div>
          </div>

         
          <button type="submit" class="btn btn-custom w-100">Registrati</button>
        </form>

     
        <p class="mt-3 fs-6">Hai già un account? 
          <a href="#" data-page="accesso" class="text-white text-decoration-underline">Accedi</a>
        </p>
      </div>
    </main>
  `;
}





/**
 * Inizializza gli eventi sul form di registrazione.
 * Gestisce la validazione e l’invio asincrono tramite callback.
 *
 * @param {Function} onSubmit - Funzione da chiamare al submit del form
 */
export function inizializzaRegistro(onSubmit) {

  // Seleziona il form dal DOM
  const form = document.getElementById('registerForm');
  if (!form) return;

  let submitting = false; // Per evitare invii multipli

  // Ascolta l’evento submit del form
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); // Blocca invio standard del form
    e.stopPropagation(); // Ferma propagazione dell’evento

    // Blocca i doppi click sul bottone
    if (submitting) return;
    submitting = true;

    // Recupera il bottone per mostrare un loader o disabilitarlo
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;

    // Disabilita il bottone e mostra un loader 
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Registrati...';


    // Pulisci e recupera i dati
    const nome_account_raw = document.getElementById('name').value.trim();
    const nome_account = sanitizeInput(
      nome_account_raw.replace(/[^\w\sàèéìòùÀÈÉÌÒÙ']/gi, '')
    );

    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = document.getElementById('password').value;
    const confermaPassword = document.getElementById('confirmPassword').value;
    const tipo_utente = document.querySelector('input[name="role"]:checked')?.value;
    if (!isValidEmail(email)) {
      Messaggio.mostraMessaggio("Email non valida", 'danger');
      submitting = false;
      btn.disabled = false;
      btn.innerHTML = originalText;
      return; // interrompe il submit
    }

    let successo = false;
    try {
      // Chiama la callback fornita
      if (onSubmit && typeof onSubmit === 'function') {
        successo = await onSubmit({ email, nome_account, password, confermaPassword, tipo_utente });
      }
    } catch (err) {
      console.error(err);
      Messaggio.mostraMessaggio("Errore durante la registrazione", 'danger');
    } finally {
      // Ripristina lo stato originale del bottone se non è andato a buon fine
      if (!successo) {
        submitting = false;
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
    }

  });
}

