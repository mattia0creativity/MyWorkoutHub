
import { sanitizeInput } from './pulizia.js'; // Importa la funzione di sanitizzazione
/**
 * Classe statica per mostrare messaggi di notifica all'utente.
 * Gestisce sia gli alert HTML tradizionali che i toast Bootstrap.
 */
export default class Messaggio {

    /**
  * Mostra un messaggio di tipo "alert" (es. errori, successo durante login/registrazione).
  * Nasconde automaticamente il messaggio dopo 5 secondi.
  *
  * @param {string} msg - Il testo da mostrare
  * @param {string} [tipo='success'] - Tipo di messaggio: 'success', 'danger', 'warning'.
  * @param {HTMLElement} [container=document] - Dove cercare il messaggio 
  */
    static mostraMessaggio(msg, tipo = 'success') {
        // Cerca l’elemento dove mostrare il messaggio
        const msgBox = document.getElementById('formMessage');

        
        if (!msgBox) return;
        // sanizzazione
        const safeMsg = sanitizeInput(msg);
        // Imposta il testo e aggiorna la classe CSS per lo stile
        msgBox.innerHTML  = safeMsg;
        msgBox.className = `alert alert-${tipo}`;
        msgBox.classList.remove('d-none');// Rende visibile il messaggio rimuovendo la classe d-none
        // Nasconde il messaggio dopo 5 secondi
        setTimeout(() => {
            msgBox.classList.add('d-none');// Rende invisibile il messaggio aggiungendo la classe d-none
        }, 5000);
    }


    /**
 * Mostra una notifica Bootstrap Toast.
 * Usa le classi Bootstrap dinamiche per il colore.
 *
 * @param {string} messaggio - Testo da mostrare nel toast
 * @param {string} [tipo='success'] - Tipo di toast: 'success', 'danger', 'warning'.
 */
    static mostraNotifica(messaggio, tipo = 'success') {
        // Seleziona gli elementi principali del toast
        const toastEl = document.getElementById('notificaToast');
        const toastBody = document.getElementById('toastMessaggio');
        // sanizzazione
        const safeMsg = sanitizeInput(messaggio);

        // Cambia colore in base al tipo: success, danger, warning, info
        toastEl.className = `toast align-items-center text-white bg-${tipo} border-0`;
        // Inserisce il testo della notifica
        toastBody.innerHTML  = safeMsg;
        // crea l'istanza del toast di Bootstrap
        const toastBootstrap = bootstrap.Toast.getOrCreateInstance(toastEl);
        toastBootstrap.show();
    }

}