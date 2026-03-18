// Importa la libreria bcrypt per l'hashing e la verifica sicura delle password
const bcrypt = require('bcrypt');

// classe Utente per la gestione degli utenti nel database
class Utente {
  // Il costruttore riceve un'istanza del database per eseguire query SQL
  constructor(db) {
    this.db = db;
  }

  /**
   * Recupera l'email e la password hashata di un utente dal database
   * @param {string} email - Email dell’utente da cercare
   * @returns {Promise<object|null>} - Oggetto con email e password, o null se non trovato
   */
  async getCredenzialiUtente(email) {
    return this.db.getOne(`SELECT email, password FROM utente WHERE email = ?`, [email]);
  }

  /**
   * Verifica se email e password inseriti corrispondono a un utente nel database
   * @param {string} email - Email dell’utente
   * @param {string} password - Password da verificare
   * @returns {Promise<object|null>} - Dati dell’utente se le credenziali sono corrette, altrimenti null
   */
  async verificaCredenziali(email, password) {
    const user = await this.getCredenzialiUtente(email);
    if (!user) return null;

    // Confronta la password inserita con l'hash salvato nel database
    const isValid = await bcrypt.compare(password, user.password);
    return isValid ? user : null;
  }

  /**
   * Recupera i dati completi di un utente tramite email
   * @param {string} email
   * @returns {Promise<object|null>}
   */
  async getUtenteByEmail(email) {
    return this.db.getOne(`SELECT email, nome_account, tipo_utente, 
                      nome, cognome, data_nascita, citta  FROM utente WHERE email = ?`, [email]);
  }

  /**
   * Recupera i dati completi di un utente tramite nome_account (username)
   * @param {string} nome_account
   * @returns {Promise<object|null>}
   */
  async getUtenteByNomeAccount(nome_account) {
    return this.db.getOne(`SELECT * FROM utente WHERE nome_account = ?`, [nome_account]);
  }

  /**
   * Registra un nuovo utente nel database, con controllo e hash della password
   * @param {string} email - Email utente
   * @param {string} nome_account - Nome visualizzato
   * @param {string} password - Password scelta
   * @param {string} confermaPassword - Password di conferma
   * @param {string} tipo_utente - Tipo dell’utente (es. admin, cliente, trainer, ecc.)
   * @returns {Promise<any>} - Risultato della query di inserimento
   * @throws {Error} - Se le password non corrispondono
   */
  async registraUtente(email, nome_account, password, confermaPassword, tipo_utente) {
    if (password !== confermaPassword) throw new Error("Le password non corrispondono");

    // Crea un hash sicuro della password
    const hashed = await bcrypt.hash(password, 10);

    // Inserisce il nuovo utente nel database
    return this.db.execute(
      `INSERT INTO utente (email, nome_account, password, tipo_utente)
       VALUES (?, ?, ?, ?)`,
      [email, nome_account, hashed, tipo_utente]
    );
  }

  /**
   * Elimina un utente dal database tramite email
   * @param {string} email
   * @returns {Promise<any>}
   */
  async eliminaUtente(email) {
    return this.db.execute(`DELETE FROM utente WHERE email = ?`, [email]);
  }

  /**
   * Aggiorna i dati personali di un utente. Se `data_nascita` non è fornita, la omette dalla query.
   * @param {string} email - Identificatore dell’utente
   * @param {string} nome - Nome aggiornato
   * @param {string} cognome - Cognome aggiornato
   * @param {string} citta - Città di residenza
   * @param {string|null} data_nascita - Data di nascita (opzionale)
   * @param {string} tipo_utente - Ruolo dell’utente
   * @returns {Promise<any>}
   */
  async aggiornaDatiUtente(email, nome, cognome, citta, data_nascita, tipo_utente) {
    // Se data_nascita non è fornita, escludila dall’update
    if (!data_nascita) {
      return this.db.execute(
        `UPDATE utente SET nome = ?, cognome = ?, citta = ?, tipo_utente = ? WHERE email = ?`,
        [nome, cognome, citta, tipo_utente, email]
      );
    }

    // Altrimenti includila
    return this.db.execute(
      `UPDATE utente SET nome = ?, cognome = ?, citta = ?, data_nascita = ?, tipo_utente = ? WHERE email = ?`,
      [nome, cognome, citta, data_nascita, tipo_utente, email]
    );
  }
}

// Esporta la classe Utente per poterla usare in altri moduli
module.exports = Utente;
