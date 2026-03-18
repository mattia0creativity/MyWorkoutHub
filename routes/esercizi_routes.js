const express = require('express');

/**
 * Configura le rotte per la gestione degli esercizi.
 * 
 * @param {Object} eserciziDAO - Oggetto DAO per operazioni sugli esercizi.
 * @returns {import('express').Router} Router configurato con le rotte esercizi.
 */
module.exports = function setupEserciziRoutes(eserciziDAO) {
    const router = express.Router();

    // ===== GET /getesercizi_utente =====
    // Recupera tutti gli esercizi associati all'utente autenticato
    router.get('/getesercizi_utente', async (req, res) => {
        // Controlla che l'utente sia autenticato
        if (!req.isAuthenticated()) {
            return res.status(401).json({ error: 'Utente non autenticato' });
        }

        try {
            // Chiede al DAO di ottenere gli esercizi per l'email dell'utente
            const esercizi = await eserciziDAO.getEserciziUtente(req.user.email);
            res.json(esercizi); // Ritorna la lista degli esercizi in JSON
        } catch (err) {
            console.error("Errore nel recupero esercizi utente:", err);
            res.status(500).json({ error: 'Errore nel recupero degli esercizi' });
        }
    });

    // ===== POST /postesercizi_utente =====
    // Aggiunge un nuovo esercizio per l'utente autenticato
    router.post('/postesercizi_utente', async (req, res) => {
        // Controlla autenticazione utente
        if (!req.isAuthenticated()) {
            return res.status(401).json({ error: 'Utente non autenticato' });
        }

        // Estrae i dati dal body della richiesta
        const { id_esercizio, peso, ripetizioni, serie, pausa } = req.body;
        const email = req.user.email;

        // Validazione: controlla che tutti i campi siano presenti
        if (!id_esercizio || peso === undefined || ripetizioni === undefined ||
            serie === undefined || pausa === undefined) {
            return res.status(400).json({ error: 'Campi mancanti' });
        }

        try {
            // Chiede al DAO di aggiungere l'esercizio associato all'utente
            await eserciziDAO.aggiungiEsercizioUtente(email, id_esercizio, peso, ripetizioni, serie, pausa);
            // Ritorna conferma di successo con codice 201 Created
            res.status(201).json({ success: true, message: 'Esercizio aggiunto con successo' });
        } catch (err) {
            console.error("Errore nell’inserimento dell’esercizio:", err);
            res.status(500).json({ error: 'Errore nell\'aggiunta dell’esercizio' });
        }
    });

    // ===== PUT /modesercizi_utente/:id =====
    // Modifica un esercizio esistente dell'utente
    router.put('/modesercizi_utente/:id', async (req, res) => {
        const { id } = req.params; // Id dell'esercizio da modificare
        const { peso, ripetizioni, serie, pausa } = req.body; // Nuovi valori

        // Validazione: tutti i parametri devono essere presenti
        if (!id || !peso || !ripetizioni || !serie || !pausa) {
            return res.status(400).json({ error: 'Parametri mancanti' });
        }

        try {
            // Chiama il DAO per modificare l'esercizio e controlla il risultato
            const risultato = await eserciziDAO.modificaEsercizioUtente(id, peso, ripetizioni, serie, pausa);
            if (risultato.changes === 0) {
                // Nessuna modifica effettuata o esercizio non trovato
                return res.status(404).json({ error: 'Esercizio non trovato o nessuna modifica effettuata' });
            }
            // Ritorna messaggio di successo
            res.json({ success: true, message: 'Esercizio modificato correttamente' });
        } catch (err) {
            console.error("Errore nella modifica dell'esercizio:", err);
            res.status(500).json({ error: 'Errore durante la modifica' });
        }
    });

    // ===== DELETE /deleteesercizi_utente/:id =====
    // Elimina un esercizio dell'utente dato l'id
    router.delete('/deleteesercizi_utente/:id', async (req, res) => {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ error: 'ID mancante' });
        }

        try {
            // Chiama il DAO per eliminare l'esercizio e verifica il risultato
            const risultato = await eserciziDAO.eliminaEsercizioUtente(id);
            if (risultato.changes === 0) {
                // Esercizio non trovato
                return res.status(404).json({ error: 'Esercizio non trovato' });
            }
            // Conferma eliminazione con successo
            res.json({ success: true, message: 'Esercizio eliminato con successo' });
        } catch (err) {
            console.error("Errore nell'eliminazione dell'esercizio:", err);
            res.status(500).json({ error: 'Errore durante l\'eliminazione' });
        }
    });

    // ===== GET /getes =====
    // Recupera tutti gli esercizi oppure filtra per muscolo se presente query param
    router.get('/getes', async (req, res) => {
        try {
            const muscolo = req.query.muscolo;

            if (muscolo) {
                // Se presente filtro muscolo, ritorna solo quelli corrispondenti
                const risultati = await eserciziDAO.getEserciziPerMuscolo(muscolo);
                return res.json(risultati);
            }

            // Altrimenti ritorna tutti gli esercizi
            const tutti = await eserciziDAO.getEsercizi();
            res.json(tutti);
        } catch (err) {
            console.error("Errore nella route /getes:", err);
            res.status(500).json({ error: "Errore nel recupero esercizi" });
        }
    });

    return router; 
}