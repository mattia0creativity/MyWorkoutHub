const express = require('express');

/**
 * Configura le rotte per la gestione delle schede di allenamento.
 * 
 * @param {Object} schedeDAO - Oggetto DAO per operazioni su schede.
 * @returns {import('express').Router} Router configurato con le rotte per schede.
 */
module.exports = function setupSchedeRoutes(schedeDAO) {
    const router = express.Router();



    // ===== GET /get =====
    // Recupera tutte le schede con gli esercizi associati
    router.get('/get', async (req, res) => {
        try {
            // Ottiene tutte le schede raggruppate con i relativi esercizi
            const schedeConEsercizi = await schedeDAO.getSchedeConEsercizi();
            // Invia i dati come JSON
            res.json(schedeConEsercizi);
        } catch (err) {
            console.error("Errore recupero schede:", err);
            res.status(500).json({ error: "Errore nel recupero delle schede" });
        }
    });



    // ===== POST /post =====
    // Crea una nuova scheda con gli esercizi associati
    router.post('/post', async (req, res) => {
        const { titolo, personal_trainer, esercizi } = req.body;

        // Validazione: titolo obbligatorio e esercizi deve essere un array non vuoto
        if (!titolo || !Array.isArray(esercizi) || esercizi.length === 0) {
            return res.status(400).json({ error: "Dati mancanti o invalidi" });
        }

        try {
            // Crea la scheda e ottiene il suo ID
            const id_scheda = await schedeDAO.creaScheda(titolo, personal_trainer);

            // Aggiunge ogni esercizio alla scheda
            for (const esercizio of esercizi) {
                const { id_esercizio, ripetizione, serie, pausa } = esercizio;
                await schedeDAO.aggiungiEsercizioAScheda(id_scheda, id_esercizio, ripetizione, serie, pausa);
            }

            // Risposta di successo con ID della scheda creata
            res.status(201).json({ success: true, id_scheda });
        } catch (err) {
            console.error("Errore nella creazione della scheda:", err);
            res.status(500).json({ error: "Errore interno" });
        }
    });


    // ===== PUT /put/:id =====
    // Modifica una scheda esistente e aggiorna gli esercizi associati
    router.put('/put/:id', async (req, res) => {
        const id_scheda = parseInt(req.params.id);
        const { titolo, esercizi } = req.body;

        // Validazione: titolo obbligatorio e esercizi deve essere un array
        if (!titolo || !Array.isArray(esercizi)) {
            return res.status(400).json({ error: "Dati mancanti o invalidi" });
        }

        try {
            // Modifica il titolo della scheda
            await schedeDAO.modificaScheda(id_scheda, titolo);

            // Elimina gli esercizi esistenti associati alla scheda
            await schedeDAO.eliminaEserciziScheda(id_scheda);

            // Aggiunge i nuovi esercizi alla scheda
            for (const esercizio of esercizi) {
                const { id_esercizio, ripetizione, serie, pausa } = esercizio;
                await schedeDAO.aggiungiEsercizioAScheda(id_scheda, id_esercizio, ripetizione, serie, pausa);
            }

            // Risposta di successo
            res.json({ success: true });
        } catch (err) {
            console.error("Errore modifica scheda:", err);
            res.status(500).json({ error: "Errore interno" });
        }
    });



    // ===== DELETE /delete/:id =====
    // Elimina una scheda esistente
    router.delete('/delete/:id', async (req, res) => {
        const id_scheda = parseInt(req.params.id);

        try {
            // Chiama il DAO per eliminare la scheda
            await schedeDAO.eliminaScheda(id_scheda);
            // Risposta di successo
            res.json({ success: true });
        } catch (err) {
            console.error("Errore eliminazione scheda:", err);
            res.status(500).json({ error: "Errore interno" });
        }
    });

    return router;
}
