// Modulo 'fs' con promesse per gestire operazioni sui file in modo asincrono
const fs = require('fs').promises;
// Modulo 'path' per costruire percorsi di file in modo portabile
const path = require('path');
//  classe Corsi, responsabile della gestione dei corsi nel database
class Corsi {
    // Costruttore riceve un'istanza del database per eseguire query SQL
    constructor(db) {
        this.db = db;
    }

    /**
     * Recupera tutti i corsi, includendo l'URL della foto associata e il nome del personal trainer
     * Usa LEFT JOIN per includere dati anche se alcune foto o personal trainer non sono presenti
     * @returns {Promise} - risultati della query (array di corsi)
     */
    async getCorsi() {
        const sql = `
          SELECT corso.*, foto.url_foto, utente.nome_account
          FROM corso
          LEFT JOIN foto ON corso.id_foto = foto.id_foto
          LEFT JOIN utente ON corso.personal_trainer = utente.email
        `;
        return this.db.query(sql);
    }

    /**
     * Recupera un singolo corso tramite il suo ID
     * @param {number} id_corso - ID del corso da recuperare
     * @returns {Promise} - corso corrispondente all'ID, o null se non trovato
     */
    async getCorsoById(id_corso) {
        const sql = `SELECT * FROM corso WHERE id_corso = ?`;
        return this.db.getOne(sql, [id_corso]);
    }

    /**
     * Inserisce un nuovo corso nel database con tutti i dettagli forniti
     * @param {string} nome - nome del corso
     * @param {string} descrizione - descrizione del corso
     * @param {number|null} id_foto - ID della foto associata (opzionale)
     * @param {string} personal_trainer - email del personal trainer
     * @param {string} ora_inizio - orario di inizio corso
     * @param {string} ora_fine - orario di fine corso
     * @param {string} nome_palestra - nome della palestra
     * @param {string} citta - città dove si tiene il corso
     * @param {string} giorno - giorno della settimana
     * @returns {Promise} - risultato dell'inserimento
     */
    async inserisciCorso(nome, descrizione, id_foto, personal_trainer, ora_inizio, ora_fine, nome_palestra, citta, giorno) {
        const sql = `
          INSERT INTO corso (
            nome, descrizione, id_foto, personal_trainer, 
            ora_inizio, ora_fine, nome_palestra, citta, giorno
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        return this.db.execute(sql, [nome, descrizione, id_foto, personal_trainer, ora_inizio, ora_fine, nome_palestra, citta, giorno]);
    }

    /**
     * Modifica i dati di un corso esistente identificato dall'ID
     * @param {number} id_corso - ID del corso da modificare
     * @param {string} nome - nuovo nome del corso
     * @param {string} descrizione - nuova descrizione
     * @param {string} ora_inizio - nuovo orario inizio
     * @param {string} ora_fine - nuovo orario fine
     * @param {number|null} id_foto - nuovo ID foto (o null se non presente)
     * @param {string} nome_palestra - nuova palestra
     * @param {string} citta - nuova città
     * @param {string} giorno - nuovo giorno della settimana
     * @returns {Promise} - risultato dell'aggiornamento
     */
    async modificaCorso(id_corso, nome, descrizione, ora_inizio, ora_fine, id_foto, nome_palestra, citta, giorno) {
        const sql = `
          UPDATE corso 
          SET nome = ?, descrizione = ?, ora_inizio = ?, ora_fine = ?, id_foto = ?, nome_palestra = ?, citta = ?, giorno = ?
          WHERE id_corso = ?
        `;
        return this.db.execute(sql, [nome, descrizione, ora_inizio, ora_fine, id_foto || null, nome_palestra, citta, giorno, id_corso]);
    }

    /**
     * Elimina un corso dato il suo ID, e cancella anche la foto associata (file e record nel DB)
     * Procedura:
     *  - Recupera ID foto associata al corso (se esiste)
     *  - Se foto presente, recupera URL immagine e prova a cancellare il file dal filesystem
     *  - Elimina il corso dal DB
     *  - Elimina la foto dal DB (se presente)
     * Gestisce gli errori di cancellazione file con un warning, ma procede comunque
     * @param {number} id_corso - ID del corso da eliminare
     * @returns {Promise} - risultato delle eliminazioni
     * @throws Error in caso di problemi nella query o eliminazione
     */
    async eliminaCorso(id_corso) {
        try {
            // Recupera l'id della foto collegata al corso
            const corso = await this.db.getOne(`SELECT id_foto FROM corso WHERE id_corso = ?`, [id_corso]);

            if (corso?.id_foto) {
                // Recupera il percorso della foto da eliminare
                const foto = await this.db.getOne(`SELECT url_foto FROM foto WHERE id_foto = ?`, [corso.id_foto]);

                if (foto?.url_foto) {
                    const filePath = path.join(__dirname,'..', 'public', 'foto', foto.url_foto);
                    try {
                        // Prova a cancellare il file immagine dal filesystem
                        await fs.unlink(filePath);
                    } catch (err) {
                        // Se fallisce la cancellazione del file, logga l'errore ma continua
                        console.warn(`Errore eliminando file immagine: ${err.message}`);
                    }
                }

                // Elimina il corso dal database
                await this.db.execute(`DELETE FROM corso WHERE id_corso = ?`, [id_corso]);
                // Elimina la foto dal database
                return this.db.execute(`DELETE FROM foto WHERE id_foto = ?`, [corso.id_foto]);
            } else {
                // Se non c'è una foto associata, elimina solo il corso
                return this.db.execute(`DELETE FROM corso WHERE id_corso = ?`, [id_corso]);
            }
        } catch (err) {
            // In caso di errore critico, logga e rilancia l'eccezione
            console.error("Errore durante l'eliminazione del corso:", err.message);
            throw err;
        }
    }
}

// Esporta la classe Corsi per poterla usare in altri moduli
module.exports = Corsi;
