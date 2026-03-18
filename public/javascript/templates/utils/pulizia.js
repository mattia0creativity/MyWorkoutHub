/**
 * Sanifica un input utente sostituendo i caratteri speciali HTML con le relative entità.
 * Utile per prevenire attacchi XSS quando si inserisce testo dinamico nel DOM.
 * @param {string} input - Il testo da sanificare
 * @returns {string} - Testo sicuro da utilizzare in contesto HTML
 */
export function sanitizeInput(input) {
  return input.replace(/&/g, "&amp;") // Sostituisce '&' con '&amp;'
             .replace(/</g, "&lt;")  // Sostituisce '<' con "&lt;" (Less Than)
             .replace(/>/g, "&gt;") // Sostituisce '>' con "&gt;" (Greater Than)
             .replace(/"/g, "&quot;")  // Sostituisce il doppio apice '"' con '&quot;'
             .replace(/'/g, "&#x27;"); // Sostituisce l'apostrofo "'" con '&#x27;'
}

/**
 * Verifica se una email è valida.
 * @param {string} email - L'email da validare
 * @returns {boolean} true se l'email è valida, false altrimenti
 */
export function isValidEmail(email) {
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(email);
}


/**
 * Decodifica le entità HTML in una stringa (es. &amp; diventa &).
 * @param {string} text - Il testo contenente entità HTML da decodificare
 * @returns {string} La stringa con le entità HTML decodificate
 */
export function decodeHTMLEntities(text) {
  const txt = document.createElement("textarea");
  txt.innerHTML = text;
  return txt.value;// Restituisce il valore decodificato 
}
