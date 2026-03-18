const express = require('express');
const multer = require('multer');

// Configurazione di multer per salvare i file caricati (es. immagini)
const storage = multer.diskStorage({
    // Directory dove salvare i file caricati
    destination: function (req, file, cb) {
        cb(null, './public/foto');  // cartella pubblica /foto
    },
    // Nome file: aggiunge un timestamp per renderlo unico
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

// Crea l'upload middleware con la configurazione sopra
const upload = multer({ storage: storage });


/**
 * Configura le rotte per la gestione dei corsi e delle foto associate.
 * 
 * @param {Object} corsiDAO - DAO per operazioni sui corsi.
 * @param {Object} fotoDAO - DAO per operazioni sulle foto.
 * @returns {import('express').Router} Router configurato con le rotte corsi.
 */
module.exports = function setupCorsiRoutes(corsiDAO, fotoDAO) {
    const router = express.Router();

    // ===== GET /get =====
    // Recupera tutti i corsi dal database e li ritorna come JSON
    router.get('/get', async (req, res) => {
        try {
            const corsi = await corsiDAO.getCorsi();
            res.json(corsi);
        } catch (err) {
            console.error('Errore recupero corsi:', err);
            res.status(500).json({ error: "Errore nel recupero corsi" });
        }
    });

    // ===== POST /post =====
    // Inserisce un nuovo corso e la foto associata (upload singolo file chiamato 'immagine')
    router.post('/post', upload.single('immagine'), async (req, res) => {
        // Controlla se l'utente è autenticato
        if (!req.isAuthenticated()) {
            return res.status(401).json({ error: "Non sei autenticato" });
        }

        const user = req.user;
        // Solo i personal trainer possono creare corsi
        if (user.tipo_utente !== 'personal_trainer') {
            return res.status(403).json({ error: "Solo i personal trainer possono creare corsi" });
        }

        // Estrae i dati inviati nel body e il file
        const { nome, descrizione, ora_inizio, ora_fine, nome_palestra, citta, giorno } = req.body;
        const file = req.file;

        // Validazione base dei campi obbligatori
        if (!nome || !descrizione || !ora_inizio || !ora_fine || !nome_palestra || !citta || !giorno) {
            return res.status(400).json({ error: "Campi obbligatori mancanti" });
        }

        try {
            // Inserisce la foto nel DB e ottiene l'id
            const fotoResult = await fotoDAO.inserisciFoto(file.filename);
            const id_foto = fotoResult.insertId;

            // Inserisce il corso nel DB, associando la foto e l'email del personal trainer
            const corsoResult = await corsiDAO.inserisciCorso(
                nome,
                descrizione,
                id_foto,
                user.email,
                ora_inizio,
                ora_fine,
                nome_palestra,
                citta,
                giorno
            );

            // Risposta di successo con i dati del nuovo corso
            res.status(201).json({
                success: true,
                nuovoCorso: {
                    id: corsoResult.insertId,
                    nome,
                    descrizione,
                    url_foto: file.filename,
                    personal_trainer: user.email,
                    ora_inizio,
                    ora_fine,
                    nome_palestra,
                    citta,
                    giorno
                }
            });

        } catch (err) {
            console.error("Errore nell'aggiunta del corso:", err);
            res.status(500).json({ error: "Errore salvataggio corso" });
        }
    });

    // ===== DELETE /delete/:id =====
    // Elimina un corso dal DB in base all'id passato come parametro
    router.delete('/delete/:id', async (req, res) => {
        const id = req.params.id;

        try {
            await corsiDAO.eliminaCorso(id);
            res.json({ success: true });
        } catch (err) {
            console.error("Errore durante l'eliminazione del corso:", err);
            res.status(500).json({ error: "Errore durante l'eliminazione del corso" });
        }
    });

    // ===== PUT /modifica/:id =====
    // Modifica i dati di un corso esistente, con eventuale aggiornamento della foto
    router.put('/modifica/:id', upload.single('immagine'), async (req, res) => {
        const id = parseInt(req.params.id);  // parseInt converte la stringa in un numero intero
        if (isNaN(id)) {  // isNaN verifica se il valore risultante NON è un numero (NaN = Not a Number)
            return res.status(400).json({ error: "ID corso non valido" });
        }

        const { nome, descrizione, ora_inizio, ora_fine, personal_trainer, nome_palestra, citta, giorno } = req.body;
        const file = req.file;

        // Validazione campi
        if (!nome || !descrizione || !ora_inizio || !ora_fine || !nome_palestra || !citta || !giorno) {
            return res.status(400).json({ error: "Dati mancanti o non validi" });
        }

        try {
            const corsoEsistente = await corsiDAO.getCorsoById(id);

            // Controlla che l'utente autenticato sia il personal trainer proprietario del corso
            if (corsoEsistente.personal_trainer !== req.user.email) {
                return res.status(403).json({
                    error: "Non puoi modificare un corso di un altro personal trainer"
                });
            }
            if (!corsoEsistente) {
                return res.status(404).json({ error: "Corso non trovato" });
            }

            let id_foto = corsoEsistente.id_foto;
            // Se è stata caricata una nuova foto, la inserisce e aggiorna l'id_foto
            if (file) {
                const fotoResult = await fotoDAO.inserisciFoto(file.filename);
                id_foto = fotoResult.insertId;
            }

            // Aggiorna il corso nel DB con i nuovi dati e l'id della foto aggiornata (se presente)
            await corsiDAO.modificaCorso(
                id,
                nome,
                descrizione,
                ora_inizio,
                ora_fine,
                id_foto,
                nome_palestra,
                citta,
                giorno
            );

            // Risposta con i dati aggiornati
            res.json({
                success: true,
                updatedCorso: {
                    id_corso: id,
                    nome,
                    descrizione,
                    ora_inizio,
                    ora_fine,
                    url_foto: file ? file.filename : corsoEsistente.url_foto,
                    personal_trainer,
                    nome_palestra,
                    citta,
                    giorno
                }
            });

        } catch (err) {
            console.error("Errore durante la modifica del corso:", err);
            res.status(500).json({ error: "Errore durante la modifica del corso" });
        }
    });

    return router;
};
