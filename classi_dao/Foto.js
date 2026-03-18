//  classe Foto, responsabile della gestione delle foto nel database
class Foto {
  // Il costruttore riceve un'istanza del database per eseguire query SQL
  constructor(db) {
    this.db = db;
  }

  /**
   * Inserisce una nuova foto nel database
   * @param {string} url_foto - Il percorso (URL relativo) dell'immagine da salvare
   * @returns {Promise<object>} - Oggetto contenente l'ID della foto inserita
   * @throws {Error} - In caso di errore durante l'inserimento
   */
  async inserisciFoto(url_foto) {
    // Query SQL per inserire una nuova riga nella tabella 'foto'
    const sql = `INSERT INTO foto (url_foto) VALUES (?)`;

    try {
      // Esegue la query passando l'URL della foto come parametro
      const insertId = await this.db.execute(sql, [url_foto]);

      // Restituisce l'ID della nuova foto inserita (utile per usarla altrove)
      return { insertId };
    } catch (err) {
      // Gestione dell'errore con messaggio personalizzato
      throw new Error(`Errore nell'inserimento della foto: ${err.message}`);
    }
  }
}

// Esporta la classe Foto per poterla usare in altri moduli
module.exports = Foto;
