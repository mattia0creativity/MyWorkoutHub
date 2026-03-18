/**
 * Classe che rappresenta la struttura di un utente del sistema.
 * Gestisce informazioni anagrafiche e ruolo dell'utente.
 * @class
 */
export default class ClasseUtente {
    /**
 * Crea un'istanza della classe ClasseUtente.
 * @constructor
 * @param {Object} dati - Oggetto contenente i dati dell'utente
 * @param {string} [dati.nome_account] - Username dell'utente (opzionale)
 * @param {string} [dati.email] - Email dell'utente (opzionale)
 * @param {string} [dati.nome] - Nome dell'utente (opzionale)
 * @param {string} [dati.cognome] - Cognome dell'utente (opzionale)
 * @param {string|Date} [dati.data_nascita] - Data di nascita (formato ISO string o Date object)
 * @param {string} [dati.citta] - Città di residenza (opzionale)
 * @param {string} [dati.tipo_utente] - Ruolo dell'utente ('personal_trainer' o altro)
 */
    constructor(dati) {
        this.nome_account = dati.nome_account || '';
        this.email = dati.email || '';
        this.nome = dati.nome || '';
        this.cognome = dati.cognome || '';
        this.data_nascita = dati.data_nascita || null;
        this.citta = dati.citta || '';
        this.tipo_utente = dati.tipo_utente || '';
    }

    /**
    * Calcola l'età dell'utente a partire dalla data di nascita.
    * Gestisce correttamente date invalide o mancanti.
    * @returns {string} L'età formattata come "X anni" o "*Non ancora inserito" se non disponibile
    */
    calcolaEta() {
        if (!this.data_nascita || isNaN(new Date(this.data_nascita).getTime())) {
            return '*Non ancora inserito';
        }

        const oggi = new Date();
        const nascita = new Date(this.data_nascita);
        let eta = oggi.getFullYear() - nascita.getFullYear();

        // Controllo mese e giorno per calcolo preciso
        const meseOggi = oggi.getMonth();
        const meseNascita = nascita.getMonth();

        if (meseNascita > meseOggi ||
            (meseNascita === meseOggi && nascita.getDate() > oggi.getDate())) {
            eta--;
        }

        return eta + " anni"; // Aggiunta unità di misura
    }

    /**
   * Restituisce il tipo utente in formato leggibile
   * @type {string}
   * @returns {string} "Personal Trainer" se è un PT, altrimenti "Utente Normale"
   */
    get tipoFormattato() {
        return this.tipo_utente === 'personal_trainer'
            ? 'Personal Trainer'
            : 'Utente Normale';
    }

    /**
     * Formatta i dati anagrafici dell'utente per operazioni di aggiornamento
     * @returns {Object} Dati formattati per l'aggiornamento
     * @property {string} nome - Nome dell'utente
     * @property {string} cognome - Cognome dell'utente
     * @property {string} citta - Città di residenza
     * @property {string|Date} data_nascita - Data di nascita originale
     * @property {string} tipo_utente - Tipo originale dell'utente
     */
    formattaPerAggiornamento() {
        return {
            nome: this.nome,
            cognome: this.cognome,
            citta: this.citta,
            data_nascita: this.data_nascita,
            tipo_utente: this.tipo_utente
        };
    }


    /**
     * Verifica se l'utente è un personal trainer
     * @returns {boolean} True se l'utente è un personal trainer
     */
    isPersonalTrainer() {
        return this.tipo_utente === 'personal_trainer';
    }
}