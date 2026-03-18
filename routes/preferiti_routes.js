const express = require('express');
/**
 * Configura le rotte per la gestione dei preferiti (schede e corsi).
 * 
 * @param {Object} preferitiDAO - Oggetto DAO per operazioni sui preferiti.
 * @returns {import('express').Router} Router configurato con le rotte preferiti.
 */
module.exports = function setupPreferitiRoutes(preferitiDAO) {
    const router = express.Router();

    //-------------------------- SCHEDE PREFERITE -----------------------------------------------

    // ===== POST /scheda_preferita =====
    // Aggiunge una scheda ai preferiti dell'utente autenticato
    router.post('/scheda_preferita', async (req, res) => {
        // Controlla autenticazione
        if (!req.isAuthenticated()) {
            return res.status(401).json({ error: 'Utente non ha effettuato l\'accesso' });
        }

        const email = req.user.email;
        const { id_scheda } = req.body;

        // Controlla presenza id scheda
        if (!id_scheda) {
            return res.status(400).json({ error: 'ID scheda mancante' });
        }

        try {
            // Verifica se la scheda è già nei preferiti dell'utente
            const giaPreferito = await preferitiDAO.isSchedaGiaNeiPreferiti(email, id_scheda);

            if (giaPreferito) {
                return res.status(400).json({ error: 'Questa scheda è già nei tuoi preferiti' });
            }

            // Inserisce la scheda tra i preferiti
            await preferitiDAO.inserisciSchedaPreferita(email, id_scheda);

            // Risposta di successo
            res.json({ success: true, message: 'Scheda preferita salvata' });
        } catch (err) {
            console.error("Errore inserimento scheda preferita:", err);
            res.status(500).json({ error: 'Errore interno' });
        }
    });

    // ===== GET /schede =====
    // Recupera tutte le schede preferite dell'utente autenticato
    router.get('/schede', async (req, res) => {
        if (!req.isAuthenticated()) {
            return res.status(401).json({ error: 'Utente non autenticato' });
        }

        const email = req.user.email;

        try {
            // Ottiene tutte le schede preferite dell'utente
            const schedePreferite = await preferitiDAO.getSchedePreferite(email);
            res.json(schedePreferite);
        } catch (err) {
            console.error("Errore nel recupero delle schede preferite:", err);
            res.status(500).json({ error: "Errore interno" });
        }
    });

    // ===== DELETE /schede =====
    // Rimuove una scheda dai preferiti dell'utente
    router.delete('/schede', async (req, res) => {
        if (!req.isAuthenticated()) {
            return res.status(401).json({ error: 'Utente non autenticato' });
        }

        const { id_scheda } = req.body;
        const email = req.user.email;

        if (!id_scheda) {
            return res.status(400).json({ error: 'ID della scheda richiesto' });
        }

        try {
            // Elimina la scheda dai preferiti
            await preferitiDAO.eliminaSchedaPreferita(email, id_scheda);
            res.json({ success: true, message: 'Scheda rimossa dai preferiti' });
        } catch (err) {
            console.error("Errore nella rimozione della scheda dai preferiti:", err);
            res.status(500).json({ error: "Errore durante la rimozione della scheda" });
        }
    });

    //--------------------------- CORSI PREFERITI -----------------------------------------------

    // ===== POST /corso_preferito =====
    // Aggiunge un corso ai preferiti dell'utente autenticato
    router.post('/corso_preferito', async (req, res) => {
        if (!req.isAuthenticated()) {
            return res.status(401).json({ error: 'Utente non ha effettuato l\'accesso' });
        }

        const email = req.user.email;
        const { id_corso } = req.body;

        if (!id_corso) {
            return res.status(400).json({ error: 'ID corso mancante' });
        }

        try {
            // Controlla se il corso è già nei preferiti
            const giaPreferito = await preferitiDAO.isCorsoGiaNeiPreferiti(email, id_corso);

            if (giaPreferito) {
                return res.status(400).json({ error: 'Questo corso è già nei tuoi preferiti' });
            }

            // Inserisce il corso tra i preferiti
            await preferitiDAO.inserisciCorsoPreferito(email, id_corso);
            res.json({ success: true, message: 'Corso preferito salvato' });
        } catch (err) {
            console.error("Errore inserimento corso preferito:", err);
            res.status(500).json({ error: 'Errore interno' });
        }
    });

    // ===== GET /corsi =====
    // Recupera tutti i corsi preferiti dell'utente autenticato
    router.get('/corsi', async (req, res) => {
        if (!req.isAuthenticated()) {
            return res.status(401).json({ error: 'Utente non autenticato' });
        }

        const email = req.user.email;

        try {
            // Ottiene i corsi preferiti dall'utente
            const corsiPreferiti = await preferitiDAO.getCorsiPreferiti(email);
            res.json(corsiPreferiti);
        } catch (err) {
            console.error("Errore nel recupero dei corsi preferiti:", err);
            res.status(500).json({ error: "Errore interno" });
        }
    });

    // ===== DELETE /corsi =====
    // Rimuove un corso dai preferiti dell'utente
    router.delete('/corsi', async (req, res) => {
        if (!req.isAuthenticated()) {
            return res.status(401).json({ error: 'Utente non autenticato' });
        }

        const { id_corso } = req.body;
        const email = req.user.email;

        if (!id_corso) {
            return res.status(400).json({ error: 'ID del corso richiesto' });
        }

        try {
            // Elimina il corso dai preferiti
            await preferitiDAO.eliminaCorsoPreferito(email, id_corso);
            res.json({ success: true, message: 'Corso rimosso dai preferiti' });
        } catch (err) {
            console.error("Errore nella rimozione del corso dai preferiti:", err);
            res.status(500).json({ error: "Errore durante la rimozione del corso" });
        }
    });

    return router; 
}