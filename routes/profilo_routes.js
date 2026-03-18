const express = require('express');

/**
 * Configura le rotte per la gestione del profilo utente.
 * 
 * @param {Object} utenteDAO - Oggetto DAO per operazioni sugli utenti.
 * @returns {import('express').Router} Router configurato con le rotte utente.
 */
module.exports = function setupUtenteRoutes(utenteDAO) {
    const router = express.Router();

    //-------------------------- PROFILO UTENTE -----------------------------------------------

    // ===== GET /get =====
    // Invia i dati del profilo dell'utente autenticato
    router.get('/get', (req, res) => {
        // Controlla se l'utente è autenticato
        if (req.isAuthenticated()) {
            // Estrae i dati dell'utente dalla sessione
            const { nome_account, email, nome, cognome, data_nascita, citta, tipo_utente } = req.user;

            // Invia i dati come JSON
            res.json({ nome_account, email, nome, cognome, data_nascita, citta, tipo_utente });
        } else {
            // Se non autenticato, ritorna errore 401
            res.status(401).json({ error: 'Utente non ha effettuato l\'accesso' });
        }
    });

    // ===== DELETE /delete =====
    // Elimina il profilo dell'utente autenticato
    router.delete('/delete', async (req, res) => {
        // Controlla autenticazione
        if (!req.isAuthenticated()) {
            return res.status(401).json({ error: 'Utente non ha effettuato l\'accesso' });
        }

        try {
            const email = req.user.email;

            // Effettua il logout dell'utente dalla sessione
            req.logout((err) => {
                if (err) 
                    return res.status(500).json({ error: "Errore durante il logout" });

                // Chiama il DAO per eliminare l'utente dal database
                utenteDAO.eliminaUtente(email)
                    .then(() => {
                        // Pulisce il cookie di sessione
                        res.clearCookie('connect.sid');
                        // Risposta di successo
                        res.json({ success: true, message: 'Account eliminato con successo' });
                    })
                    .catch((err) => {
                        console.error("Errore eliminazione account:", err);
                        res.status(500).json({ error: 'Errore durante l\'eliminazione dell\'account' });
                    });
            });

        } catch (err) {
            console.error("Errore:", err);
            res.status(500).json({ error: 'Errore interno del server' });
        }
    });

    // ===== PUT /put =====
    // Modifica i dati del profilo utente autenticato
    router.put('/put', async (req, res) => {
        // Controlla autenticazione
        if (!req.isAuthenticated()) {
            return res.status(401).json({ error: 'Utente non ha effettuato l\'accesso' });
        }

        // Estrae i dati aggiornati dal body della richiesta
        const { nome, cognome, citta, data_nascita, tipo_utente } = req.body;
        const email = req.user.email;

        // Validazione di base: email deve essere presente
        if (!email) {
            return res.status(400).json({ error: 'Email mancante' });
        }

        try {
            // Aggiorna i dati utente tramite il DAO
            await utenteDAO.aggiornaDatiUtente(email, nome, cognome, citta, data_nascita, tipo_utente);
            // Risposta di successo
            res.json({ success: true });
        } catch (err) {
            console.error("Errore durante l'aggiornamento del profilo:", err);
            res.status(500).json({ error: 'Errore interno durante l\'aggiornamento' });
        }
    });

    return router; 
}