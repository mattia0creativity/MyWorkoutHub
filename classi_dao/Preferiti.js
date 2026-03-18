// Classe Preferiti responsabile della gestione delle schede e dei corsi preferiti di un utente
class Preferiti {
  // Il costruttore riceve un'istanza del database per eseguire query SQL
  constructor(db) {
    this.db = db;
  }

  // ====== SCHEDE PREFERITE ======

  /**
   * Recupera le schede preferite di un utente, inclusi:
   * - dettagli della scheda,
   * - esercizi associati,
   * - muscoli coinvolti,
   * - nome del trainer.
   * @param {string} email - Email dell'utente
   * @returns {Promise<any[]>} - Lista di schede preferite con dettagli
   */
  async getSchedePreferite(email) {
    return this.db.query(`
      SELECT 
        s.id_scheda,
        s.titolo,
        u.nome_account AS nome_trainer,
        e.id_esercizio,
        e.nome AS nome_esercizio,
        es.ripetizione,
        es.serie,
        es.pausa,
        me.muscolo
      FROM scheda s
      JOIN scheda_preferita sp ON s.id_scheda = sp.id_scheda
      LEFT JOIN utente u ON s.personal_trainer = u.email
      LEFT JOIN esercizi_scheda es ON s.id_scheda = es.id_scheda
      LEFT JOIN esercizio e ON es.id_esercizio = e.id_esercizio
      LEFT JOIN muscolo_esercizio me ON e.id_esercizio = me.id_esercizio
      WHERE sp.email = ?
    `, [email]);
  }

  /**
   * Aggiunge una scheda alla lista delle preferite di un utente
   * @param {string} email - Email dell'utente
   * @param {number} id_scheda - ID della scheda da aggiungere
   * @returns {Promise<any>} - Risultato dell'inserimento
   */
  async inserisciSchedaPreferita(email, id_scheda) {
    return this.db.execute(
      `INSERT INTO scheda_preferita (email, id_scheda) VALUES (?, ?)`,
      [email, id_scheda]
    );
  }

  /**
   * Rimuove una scheda dalla lista delle preferite di un utente
   * @param {string} email - Email dell'utente
   * @param {number} id_scheda - ID della scheda da rimuovere
   * @returns {Promise<any>} - Risultato della cancellazione
   */
  async eliminaSchedaPreferita(email, id_scheda) {
    return this.db.execute(
      `DELETE FROM scheda_preferita WHERE email = ? AND id_scheda = ?`,
      [email, id_scheda]
    );
  }

  /**
   * Verifica se una determinata scheda è già presente nei preferiti dell'utente
   * @param {string} email - Email dell'utente
   * @param {number} id_scheda - ID della scheda da controllare
   * @returns {Promise<boolean>} - True se la scheda è già nei preferiti, altrimenti false
   */
  async isSchedaGiaNeiPreferiti(email, id_scheda) {
    const row = await this.db.getOne(
      `SELECT * FROM scheda_preferita WHERE email = ? AND id_scheda = ?`,
      [email, id_scheda]
    );
    return !!row;
  }

  // ====== CORSI PREFERITI ======

  /**
   * Recupera i corsi preferiti di un utente, inclusi:
   * - informazioni sul corso,
   * - nome del trainer,
   * - foto del corso.
   * @param {string} email - Email dell'utente
   * @returns {Promise<any[]>} - Lista dei corsi preferiti con dettagli
   */
  async getCorsiPreferiti(email) {
    return this.db.query(`
      SELECT 
        c.id_corso,
        c.nome,
        c.descrizione,
        c.ora_inizio,
        c.ora_fine,
        c.nome_palestra,
        c.citta,
        c.giorno,
        f.url_foto,
        u.nome_account AS nome_trainer
      FROM corso c
      JOIN corso_preferito cp ON c.id_corso = cp.id_corso
      LEFT JOIN foto f ON c.id_foto = f.id_foto
      LEFT JOIN utente u ON c.personal_trainer = u.email
      WHERE cp.email = ?
    `, [email]);
  }

  /**
   * Aggiunge un corso alla lista dei preferiti di un utente
   * @param {string} email - Email dell'utente
   * @param {number} id_corso - ID del corso da aggiungere
   * @returns {Promise<any>} - Risultato dell'inserimento
   */
  async inserisciCorsoPreferito(email, id_corso) {
    return this.db.execute(
      `INSERT INTO corso_preferito (email, id_corso) VALUES (?, ?)`,
      [email, id_corso]
    );
  }

  /**
   * Rimuove un corso dalla lista dei preferiti di un utente
   * @param {string} email - Email dell'utente
   * @param {number} id_corso - ID del corso da rimuovere
   * @returns {Promise<any>} - Risultato della cancellazione
   */
  async eliminaCorsoPreferito(email, id_corso) {
    return this.db.execute(
      `DELETE FROM corso_preferito WHERE email = ? AND id_corso = ?`,
      [email, id_corso]
    );
  }

  /**
   * Verifica se un corso è già presente tra i preferiti dell'utente
   * @param {string} email - Email dell'utente
   * @param {number} id_corso - ID del corso da controllare
   * @returns {Promise<boolean>} - True se il corso è già nei preferiti, altrimenti false
   */
  async isCorsoGiaNeiPreferiti(email, id_corso) {
    const row = await this.db.getOne(
      `SELECT * FROM corso_preferito WHERE email = ? AND id_corso = ?`,
      [email, id_corso]
    );
    return !!row;
  }
}

// Esporta la classe Preferiti per poterla utilizzare in altri moduli dell'applicazione
module.exports = Preferiti;
