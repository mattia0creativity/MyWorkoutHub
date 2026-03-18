// Importa la strategia "locale" di Passport, che permette l'autenticazione
// usando username e password (in questo caso, username sarà un'email).
// Questa strategia viene poi configurata per validare le credenziali fornite dall'utente.
const LocalStrategy = require('passport-local').Strategy;

/**
 * Configura Passport per l'autenticazione locale (username + password).
 * @param {object} passport - L'istanza di Passport da configurare.
 * @param {object} utenteDAO - DAO per gestire gli utenti (verifica credenziali, ecc.).
 */
module.exports = function configurePassport(passport, utenteDAO) {

  // ====== STRATEGIA DI AUTENTICAZIONE LOCALE ======
  passport.use(new LocalStrategy(
    { usernameField: 'email' }, // Specifica che il campo "username" sarà in realtà "email"

    /**
     * Funzione di verifica credenziali.
     * @param {string} email - Email inserita dall'utente.
     * @param {string} password - Password inserita dall'utente.
     * @param {function} done - Callback di Passport.
     */
    async (email, password, done) => {
      try {
        const user = await utenteDAO.verificaCredenziali(email, password);

        if (!user) {
          // Se le credenziali non sono valide
          return done(null, false, { message: 'Email o password non corretti' });
        }

        // Credenziali valide, passa l'oggetto utente
        return done(null, user);

      } catch (err) {
        // Errore durante la verifica (es. DB offline)
        return done(err);
      }
    }
  ));

  // ====== SERIALIZZAZIONE UTENTE ======
  // Indica a Passport cosa salvare nella sessione dopo il login (qui: solo l'email)
  passport.serializeUser((user, done) => {
    done(null, user.email);
  });

  // ====== DESERIALIZZAZIONE UTENTE ======
  // Recupera i dati completi dell'utente partendo dall'email salvata in sessione
  passport.deserializeUser(async (email, done) => {
    try {
      const user = await utenteDAO.getUtenteByEmail(email);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });
};
