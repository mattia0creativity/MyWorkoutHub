
/**
 * Aggiorna la visibilità dei pulsanti di autenticazione ("Accedi", "Registrati")
 * in base alla pagina corrente e allo stato dell'utente (autenticato o meno).
 *
 * I pulsanti vengono nascosti:
 * - Su determinate pagine (profilo, accesso, registro)
 * - Se l'utente è già autenticato
 *
 * @param {string} currentPage - Nome della pagina attualmente visualizzata (es. 'home', 'profilo')
 * @param {Object|null} currentUser - Oggetto utente autenticato, oppure null se non loggato
 */
export function updateAuthButtonsVisibility(currentPage, currentUser) {
  // Seleziona i pulsanti desktop e mobile dal DOM
  const authButtons = document.getElementById("authButtons");
  const mobileAuthButtons = document.querySelector(".mobile-auth-buttons");
  const hiddenPages = ["profilo", "accesso", "registro"];
  // Determina se siamo su una pagina in cui devono essere nascosti i pulsanti OPPURE l'utente è autenticato
  const shouldHide = hiddenPages.includes(currentPage) || !!currentUser;

  // Nasconde/mostra i pulsanti desktop
  if (authButtons) {
    authButtons.style.display = shouldHide ? "none" : "flex";
  }
  // Nasconde/mostra i pulsanti mobili
  if (mobileAuthButtons) {
    mobileAuthButtons.style.display = shouldHide ? "none" : "block";
  }
}
