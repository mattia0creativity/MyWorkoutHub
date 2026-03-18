'use strict';

import Messaggio from './utils/messaggi.js'; // Importa la classe Messaggio per mostrare notifiche/avvisi all'utente
/**
 * Crea e restituisce il markup HTML della pagina di accesso.
 * @returns {string} - Template HTML della pagina di login
 */
export function createAccesso() {
  return `
    <main class="hero">
      <div class="login-form text-start">
        <h2 class="fw-bold mb-4 fs-1">Login</h2>
        <div id="formMessage" class="alert d-none" role="alert"></div>
        <form id="loginForm" method="post" novalidate>
          <div class="mb-4">
            <label for="email" class="form-label fs-5">Email</label>
            <input type="email" class="form-control form-control-lg" id="email" placeholder="Inserisci la tua email" required>
          </div>
          <div class="mb-4">
            <label for="password" class="form-label fs-5">Password</label>
            <input type="password" class="form-control form-control-lg" id="password" placeholder="Inserisci la tua password" required>
          </div>
          <button type="submit" class="btn btn-custom w-100">Accedi</button>
        </form>
        <p class="mt-3 fs-6">Non hai un account? <a href="#" data-page="registro" class="text-white text-decoration-underline">Registrati</a></p>
      </div>
    </main>
  `;
}



/**
 * Inizializza il form di accesso con validazione e invio asincrono.
 * @param {Function} onSubmit - Funzione chiamata all'avvio del form
 */
export function inizializzaAccesso(onSubmit) {
  // Seleziona il form dal DOM
  const form = document.getElementById('loginForm');
  if (!form) return;
  // Flag per evitare invii multipli
  let submitting = false;
  // Aggiunge l'evento 'submit' al form
  form.addEventListener('submit', async (e) => {
    e.preventDefault();//Evita la ricarica della pagina,  il refresh della pagina interromperebbe l’applicazione.
    e.stopPropagation();  // Fermiamo la propagazione dell'evento per evitare conflitti
    //Evita invii multipli 
    if (submitting) return; 
    submitting = true;
    // Valida i campi usando
    if (!form.checkValidity()) {

      form.classList.add('was-validated');// Attiva il feedback visivo di Bootstrap
      submitting = false;  // Riabilita se invalidi i dati
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML ;

    // Disabilita il bottone 
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Accedi...';
    //recupera i dati inseriti
    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = document.getElementById('password').value;

    let successo = false;
    try {
      // Chiama la callback fornita dall'esterno
      if (onSubmit && typeof onSubmit === 'function') {
        const userData = await onSubmit({ email, password });
        if (userData) {
          successo = true;
          
          
        }
      }
    } catch (err) {
      console.error(err);
      Messaggio.mostraMessaggio("Errore durante il login", 'danger');
    } finally {
      // Ripristina lo stato del bottone solo se non c'è stato l'accesso
      if (!successo) {
        submitting = false;
        btn.disabled = false;
        btn.innerHTML  = originalText;
      }
    }
  });
}
