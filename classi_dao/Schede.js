// Classe Schede, responsabile della gestione delle schede di allenamento nel database
class Schede {
  // Il costruttore riceve un'istanza del database per eseguire query SQL
  constructor(db) {
    this.db = db;
  }

  /**
   * Crea una nuova scheda di allenamento per un personal trainer
   * @param {string} titolo - Il titolo della scheda
   * @param {string} personal_trainer - Email del personal trainer che crea la scheda
   * @returns {Promise<any>} - Risultato dell'inserimento
   */
  async creaScheda(titolo, personal_trainer) {
    const sql = `INSERT INTO scheda (titolo, personal_trainer) VALUES (?, ?)`;
    return this.db.execute(sql, [titolo, personal_trainer]);
  }

  /**
   * Recupera tutte le schede presenti nel sistema, insieme agli esercizi associati,
   * i dettagli del personal trainer e i muscoli coinvolti
   * @returns {Promise<any[]>} - Lista completa delle schede con relativi dettagli
   */
  async getSchedeConEsercizi() {
    const sql = `
      SELECT 
        s.id_scheda,
        s.titolo,
        s.personal_trainer,
        u.nome_account AS nome_account_trainer,
        e.id_esercizio,
        e.nome AS nome_esercizio,
        e.descrizione,
        es.ripetizione,
        es.serie,
        es.pausa,
        m.nome AS muscolo
      FROM scheda s
      LEFT JOIN utente u ON s.personal_trainer = u.email
      LEFT JOIN esercizi_scheda es ON s.id_scheda = es.id_scheda
      LEFT JOIN esercizio e ON es.id_esercizio = e.id_esercizio
      LEFT JOIN muscolo_esercizio me ON e.id_esercizio = me.id_esercizio
      LEFT JOIN muscolo m ON me.muscolo = m.nome
      ORDER BY s.id_scheda, e.id_esercizio;
    `;
    return this.db.query(sql);
  }

  /**
   * Elimina una scheda di allenamento dal database
   * @param {number} id_scheda - L'ID della scheda da eliminare
   * @returns {Promise<any>} - Risultato della cancellazione
   */
  async eliminaScheda(id_scheda) {
    const sql = `DELETE FROM scheda WHERE id_scheda = ?`;
    return this.db.execute(sql, [id_scheda]);
  }

  /**
   * Modifica il titolo di una scheda di allenamento esistente
   * @param {number} id_scheda - ID della scheda da aggiornare
   * @param {string} titolo - Nuovo titolo da assegnare alla scheda
   * @returns {Promise<any>} - Risultato dell'aggiornamento
   */
  async modificaScheda(id_scheda, titolo) {
    const sql = `UPDATE scheda SET titolo = ? WHERE id_scheda = ?`;
    return this.db.execute(sql, [titolo, id_scheda]);
  }

  /**
   * Elimina tutti gli esercizi associati a una specifica scheda di allenamento
   * @param {number} id_scheda - ID della scheda di cui rimuovere gli esercizi
   * @returns {Promise<any>} - Risultato della cancellazione
   */
  async eliminaEserciziScheda(id_scheda) {
    const sql = `DELETE FROM esercizi_scheda WHERE id_scheda = ?`;
    return this.db.execute(sql, [id_scheda]);
  }

  /**
   * Aggiunge un esercizio a una scheda specifica, indicando dettagli sull'esecuzione
   * @param {number} id_scheda - ID della scheda
   * @param {number} id_esercizio - ID dell'esercizio da aggiungere
   * @param {number} ripetizione - Numero di ripetizioni previste
   * @param {number} serie - Numero di serie previste
   * @param {number} pausa - Pausa in secondi tra le serie
   * @returns {Promise<any>} - Risultato dell'inserimento nella tabella di relazione
   */
  async aggiungiEsercizioAScheda(id_scheda, id_esercizio, ripetizione, serie, pausa) {
    const sql = `
      INSERT INTO esercizi_scheda (id_scheda, id_esercizio, ripetizione, serie, pausa)
      VALUES (?, ?, ?, ?, ?)
    `;
    return this.db.execute(sql, [id_scheda, id_esercizio, ripetizione, serie, pausa]);
  }
}

// Esporta la classe Schede per poterla usare in altri moduli del progetto
module.exports = Schede;
