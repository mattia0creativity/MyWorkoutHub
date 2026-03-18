// Moduli necessari per SQLite e gestione file
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');


// Classe responsabile della gestione del database SQLite, incluse query, inserimenti e inizializzazione
class Database {

    // Database.js
constructor(dbFilename) {
  this.dbPath = path.join(__dirname, '..', 'myworkouthub-data', dbFilename);

  const dir = path.dirname(this.dbPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  this.db = null;
}

  /**
   * Inizializza il database.
   * Se `reset` è true, elimina il database esistente e lo ricrea da zero utilizzando gli script SQL forniti.
   * @param {boolean} reset - Se true, resetta il database eliminandolo e ricreandolo da zero
   */
  initializeDatabase(reset = false) {
    // Se reset è attivo ed esiste già un database, viene eliminato
    if (reset && fs.existsSync(this.dbPath)) {
      fs.unlinkSync(this.dbPath);
      console.log('Database esistente eliminato per reset.');
    }

    
    // Apertura del database
    this.db = new sqlite3.Database(this.dbPath, (err) => {
      if (err) {
        console.error('Errore durante l\'apertura del database:', err.message);
      } else {
        console.log('Connesso al database.');
      }
    });

    // Lettura dello schema e dei dati iniziali
    const schemaPath = path.join(__dirname, '../myworkouthub-data', 'database.sql');
    const dataPath = path.join(__dirname, '../myworkouthub-data', 'inputdata.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    const data = fs.readFileSync(dataPath, 'utf8');
    

    // Esecuzione dello schema e dei dati iniziali
    this.db.serialize(() => {
      this.db.exec(schema, (err) => {
        if (err) {
          console.error('Errore durante la creazione delle tabelle:', err.message);
        } else {
          console.log('✅ Tabelle create.');
          this.db.get("SELECT COUNT(*) as count FROM utente", [], (err, row) => {
            if (row && row.count === 0) {
              this.db.exec(data, (err) => {
                if (err) {
                  console.error(" Errore nell'inserimento dei dati iniziali:", err.message);
                } else {
                  console.log(" Dati iniziali inseriti.");
                }
              });
            } else {
              console.log(" Dati iniziali già presenti.");
            }
          });
        }
      });
    });
  }

  /**
   * Esegue una query SELECT che restituisce tutte le righe risultanti.
   * @param {string} sql - Query SQL da eseguire
   * @param {any[]} params - Parametri opzionali per la query
   * @returns {Promise<any[]>} - Risultato della query (array di righe)
   */
  query(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  /**
   * Esegue una query di modifica (INSERT, UPDATE, DELETE) e restituisce l'ID dell'ultima riga inserita (se applicabile).
   * @param {string} sql - Query SQL da eseguire
   * @param {any[]} params - Parametri per la query
   * @returns {Promise<number>} - ID dell’ultima riga inserita
   */
  execute(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function (err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.lastID);
        }
      });
    });
  }

  /**
   * Esegue una query SELECT che restituisce una singola riga.
   * @param {string} sql - Query SQL da eseguire
   * @param {any[]} params - Parametri opzionali per la query
   * @returns {Promise<any>} - Riga risultante (oggetto)
   */
  getOne(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }
}

// Esporta la classe Database per poterla utilizzare in altri moduli
module.exports = Database;
