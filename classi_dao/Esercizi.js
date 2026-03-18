// Classe Esercizi responsabile della gestione degli esercizi standard, personalizzati e preferiti
class Esercizi {
  // Il costruttore riceve un'istanza del database per eseguire query SQL
  constructor(db) {
    this.db = db;
  }

  /**
   * Recupera tutti gli esercizi disponibili nel database
   * @returns {Promise<any[]>} - Lista completa di esercizi
   * @throws {Error} - In caso di errore nella query
   */
  async getEsercizi() {
    try {
      return await this.db.query(`SELECT * FROM esercizio`);
    } catch (err) {
      console.error("Errore SQL in getEsercizi:", err);
      throw err;
    }
  }

  /**
   * Restituisce tutti gli esercizi che coinvolgono un muscolo specifico,
   * includendo la foto e tutti i muscoli coinvolti (via GROUP_CONCAT)
   * @param {string} nomeMuscolo - Nome del muscolo da filtrare
   * @returns {Promise<any[]>} - Esercizi che coinvolgono il muscolo
   */
  getEserciziPerMuscolo(nomeMuscolo) {
    const sql = `
      SELECT 
        e.id_esercizio,
        e.nome,
        e.descrizione,
        e.id_foto,
        f.url_foto,
        GROUP_CONCAT(me.muscolo) AS muscoli
      FROM esercizio e
      JOIN muscolo_esercizio me ON e.id_esercizio = me.id_esercizio
      LEFT JOIN foto f ON e.id_foto = f.id_foto
      WHERE e.id_esercizio IN (
        SELECT id_esercizio FROM muscolo_esercizio WHERE muscolo = ?
      )
      GROUP BY e.id_esercizio
    `;
    return this.db.query(sql, [nomeMuscolo]);
  }

  /**
   * Salva un esercizio personalizzato eseguito da un utente, con parametri specifici
   * @param {string} email - Email dell'utente
   * @param {number} id_esercizio - ID dell'esercizio base
   * @param {number} peso - Peso utilizzato
   * @param {number} ripetizioni - Numero di ripetizioni
   * @param {number} serie - Numero di serie
   * @param {number} pausa - Pausa in secondi tra le serie
   * @returns {Promise<any>} - Risultato dell'inserimento
   */
  aggiungiEsercizioUtente(email, id_esercizio, peso, ripetizioni, serie, pausa) {
    return this.db.execute(
      `INSERT INTO esercizi_utente (email, id_esercizio, peso, ripetizioni, serie, pausa) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [email, id_esercizio, peso, ripetizioni, serie, pausa]
    );
  }

  /**
   * Elimina un esercizio personalizzato dall'elenco dell'utente
   * @param {number} id_esercizio_utente - ID dell'esercizio personalizzato
   * @returns {Promise<any>} - Risultato della cancellazione
   */
  eliminaEsercizioUtente(id_esercizio_utente) {
    return this.db.execute(
      `DELETE FROM esercizi_utente WHERE id_esercizio_utente = ?`,
      [id_esercizio_utente]
    );
  }

  /**
   * Modifica i dettagli di un esercizio personalizzato già esistente
   * @param {number} id_esercizio_utente - ID dell'esercizio personalizzato
   * @param {number} peso - Nuovo peso
   * @param {number} ripetizioni - Nuovo numero di ripetizioni
   * @param {number} serie - Nuovo numero di serie
   * @param {number} pausa - Nuova pausa in secondi
   * @returns {Promise<any>} - Risultato dell'aggiornamento
   */
  modificaEsercizioUtente(id_esercizio_utente, peso, ripetizioni, serie, pausa) {
    return this.db.execute(
      `UPDATE esercizi_utente 
       SET peso = ?, ripetizioni = ?, serie = ?, pausa = ? 
       WHERE id_esercizio_utente = ?`,
      [peso, ripetizioni, serie, pausa, id_esercizio_utente]
    );
  }

  /**
   * Recupera tutti gli esercizi personalizzati salvati da un utente
   * @param {string} email - Email dell'utente
   * @returns {Promise<any[]>} - Lista di esercizi personalizzati
   */
  getEserciziUtente(email) {
    return this.db.query(
      `SELECT eu.id_esercizio_utente, e.nome, eu.id_esercizio, eu.peso, eu.ripetizioni, eu.serie, eu.pausa
       FROM esercizi_utente eu
       JOIN esercizio e ON eu.id_esercizio = e.id_esercizio
       WHERE eu.email = ?`,
      [email]
    );
  }

  /**
   * Recupera tutti gli esercizi preferiti da un utente
   * @param {string} email - Email dell'utente
   * @returns {Promise<any[]>} - Esercizi marcati come preferiti dall’utente
   */
  getEserciziPreferiti(email) {
    return this.db.query(
      `SELECT e.* 
       FROM esercizio e 
       JOIN esercizio_preferito ep ON e.id_esercizio = ep.id_esercizio 
       WHERE ep.email = ?`,
      [email]
    );
  }
}

// Esporta la classe Esercizi per poterla utilizzare in altri moduli
module.exports = Esercizi;
