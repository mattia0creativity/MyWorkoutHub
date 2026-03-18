// Importa tutte le classi principali del progetto
const Utente = require('./Utente');
const Database = require('./Database');
const Preferiti = require('./Preferiti');
const Corsi = require('./Corsi');
const Esercizi = require('./Esercizi');
const Schede = require('./Schede');
const Foto = require('./Foto');

// Esporta tutte le classi in un unico oggetto per semplificarne l'importazione in altri moduli
module.exports = {
  Utente,     // Gestione degli utenti (login, registrazione, ecc.)
  Database,   // Gestione connessione e query al database SQLite
  Preferiti,  // Gestione di schede e corsi preferiti degli utenti
  Corsi,      // Gestione dei corsi in palestra e relativi trainer/foto
  Esercizi,   // Gestione esercizi base e personalizzati, con filtri per muscolo
  Schede,     // Gestione schede di allenamento e relativi esercizi
  Foto        // Gestione delle foto caricate nel sistema
};
