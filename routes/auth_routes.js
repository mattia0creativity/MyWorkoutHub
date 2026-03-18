
const express = require('express');

/**
 * Configura le rotte per l'autenticazione usando Passport e il DAO utenti.
 * 
 * @param {Object} passport - Middleware Passport per autenticazione.
 * @param {Object} utenteDAO - DAO per operazioni sugli utenti.
 * @returns {import('express').Router} Router configurato con le rotte di autenticazione.
 */
module.exports = function setupAuthRoutes(passport, utenteDAO) {
  const router = express.Router();

  // ===== POST /login =====
  // Gestisce la richiesta di login usando Passport con strategia 'local'
  router.post('/login', (req, res, next) => {
    // Autentica l'utente con Passport
    passport.authenticate('local', (err, user, info) => {
      if (err) return next(err); // Errore durante l'autenticazione
      if (!user) return res.status(401).json({ error: info.message }); // Credenziali errate

      // Effettua il login della sessione se l'autenticazione è ok
      req.logIn(user, (err) => {
        if (err) return next(err);
        // Crea una versione sicura senza password
        const safeUser = { ...user };
        delete safeUser.password;
        // Risposta positiva con i dati utente
        return res.json({ success: true, safeUser });
      });
    })(req, res, next);
  });

  // ===== POST /logout =====
  // Gestisce la richiesta di logout: termina la sessione utente
  router.post('/logout', (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      // Pulisce il cookie della sessione
      res.clearCookie('connect.sid');
      // Risposta di successo
      res.json({ success: true });
    });
  });

  // ===== GET /me =====
  // Restituisce i dati dell'utente autenticato, se esiste una sessione valida
  router.get('/me', (req, res) => {
    if (req.isAuthenticated()) {
      // Utente autenticato: restituisce i dati utente
      res.json(req.user);
    } else {
      res.status(401).json({ error: 'Non autenticato' });
    }
  });

  // ===== POST /register =====
  // Registra un nuovo utente con i dati inviati nel body
  router.post('/register', async (req, res) => {
    const { email, nome_account, password, confermaPassword, tipo_utente } = req.body;

    // Controlla che tutti i campi obbligatori siano presenti
    if (!email || !nome_account || !password || !confermaPassword || !tipo_utente) {
      return res.status(400).json({ error: "Tutti i campi sono richiesti" });
    }

    // Verifica che le password corrispondano
    if (password !== confermaPassword) {
      return res.status(400).json({ error: "Le password non corrispondono" });
    }

    try {
      // Controlla che non esista già un utente con la stessa email o nome account
      const existingUser = await utenteDAO.getUtenteByEmail(email);
      const existingAccount = await utenteDAO.getUtenteByNomeAccount(nome_account);

      if (existingUser) {
        return res.status(400).json({ error: "Email già utilizzata" });
      }
      if (existingAccount) {
        return res.status(400).json({ error: "Nome account già utilizzato" });
      }

      // Registra l'utente nel database
      await utenteDAO.registraUtente(email, nome_account, password, confermaPassword, tipo_utente);

      // Recupera i dati utente appena registrato
      const user = await utenteDAO.getUtenteByEmail(email);

      // Effettua il login automatico dopo la registrazione
      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ error: "Errore login post-registrazione" });
        }
        return res.json({ success: true, user });
      });

    } catch (err) {
      console.error("Errore durante la registrazione:", err);
      // Risposta in caso di errore lato server
      res.status(500).json({ error: "Errore durante la registrazione" });
    }
  });

  return router;
};
