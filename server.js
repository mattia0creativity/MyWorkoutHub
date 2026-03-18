// ====== IMPORTAZIONI PRINCIPALI ======
const express = require('express');                         // Framework web
const path = require('path');                               // Utilità per percorsi file
const morgan = require('morgan');                           // Logger HTTP per debug
const session = require('express-session');                 // Gestione delle sessioni
const cookieParser = require('cookie-parser');              // Parsing dei cookie
const passport = require('passport');                       // Middleware per autenticazione
const SQLiteStore = require('connect-sqlite3')(session);    // Store sessioni su SQLite

// ====== IMPORTAZIONE DAO E DATABASE ======
const { Utente, Database, Preferiti, Corsi, Esercizi, Schede, Foto } = require('./classi_dao');

// ====== ISTANZA DATABASE ======
const db = new Database('database.db');

// ====== ISTANZE DEI DAO ======
const utenteDAO = new Utente(db);
const preferitiDAO = new Preferiti(db);
const corsiDAO = new Corsi(db);
const eserciziDAO = new Esercizi(db);
const schedeDAO = new Schede(db);
const fotoDAO = new Foto(db);

// ====== CONFIGURAZIONE SERVER EXPRESS ======
const app = express();
const port = 3000;

// ====== MIDDLEWARE DI SISTEMA ======
app.use(express.json());                                    // Parsing JSON delle richieste
app.use(morgan('dev'));                                     // Log delle richieste
app.use(express.static(path.join(__dirname, 'public')));    // File statici (HTML, CSS, JS)
app.use(cookieParser());                                    // Parsing dei cookie

// ====== SESSIONI ======
app.use(session({
  store: new SQLiteStore({ db: 'sessions.db', dir: './sessions' }), // Store su SQLite
  secret: 'chiave_super_segreta',                                   // Chiave per firmare i cookie
  resave: false,                                                    // Non salva se non modificata
  saveUninitialized: false,                                         // Non salva sessioni vuote
  cookie: {
    secure: false,             // Solo HTTPS in produzione
    httpOnly: true,            // Inaccessibile da JavaScript lato client
    maxAge: 24 * 60 * 60 * 1000 // Scadenza: 1 giorno
  }
}));
app.use(passport.initialize());         // Inizializzazione di Passport
app.use(passport.session());            // Salvataggio sessione utente

// ====== CONFIGURAZIONE AUTENTICAZIONE ======
require('./config/passport')(passport, utenteDAO); // Inizializza strategia locale con DAO utente

// ====== ROTTA DI HOME (INDEX HTML) ======
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ====== IMPORTAZIONE E CONFIGURAZIONE ROTTE API ======
const setupAuthRoutes = require('./routes/auth_routes');
const authRoutes = setupAuthRoutes(passport, utenteDAO);

const setupUtenteRoutes = require('./routes/profilo_routes');
const profiloRoutes = setupUtenteRoutes(utenteDAO);

const setupCorsiRoutes = require('./routes/corsi_routes');
const corsiRoutes = setupCorsiRoutes(corsiDAO, fotoDAO);

const setupEserciziRoutes = require('./routes/esercizi_routes');
const eserciziRoutes = setupEserciziRoutes(eserciziDAO);

const setupSchedeRoutes = require('./routes/schede_routes');
const schedeRoutes = setupSchedeRoutes(schedeDAO);

const setupPreferitiRoutes = require('./routes/preferiti_routes');
const preferitiRoutes = setupPreferitiRoutes(preferitiDAO);

// ====== MONTAGGIO DELLE ROTTE API NEL SERVER ======
app.use('/api/auth', authRoutes);
app.use('/api/corsi', corsiRoutes);
app.use('/api/esercizi', eserciziRoutes);
app.use('/api/profilo', profiloRoutes);
app.use('/api/schede', schedeRoutes);
app.use('/api/preferiti', preferitiRoutes);


// ====== CATCH-ALL PER SPA (React, Vue, ecc.) ======
app.get('/{*any}', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ====== AVVIO DEL SERVER ======
async function startServer() {
  try {
    // Inizializza il database e crea tabelle + dati se non presenti
    await db.initializeDatabase();

    // Avvia il server Express sulla porta definita
    app.listen(port, () => {
      console.log(`✅ Server avviato su http://localhost:${port}`);
    });
  } catch (err) {
    console.error("❌ Errore inizializzazione DB:", err);
  }
}

startServer(); // Lancia l'applicazione
