PRAGMA foreign_keys = ON;

-- Utente
CREATE TABLE IF NOT EXISTS utente (
    email TEXT PRIMARY KEY,
    nome_account TEXT UNIQUE NOT NULL,
    nome TEXT ,
    cognome TEXT ,
    citta TEXT,
    data_nascita DATE,
    password TEXT NOT NULL,
    tipo_utente TEXT CHECK(tipo_utente IN ('normale', 'personal_trainer')) NOT NULL DEFAULT 'normale'
);



-- Foto
CREATE TABLE IF NOT EXISTS foto (
    id_foto INTEGER PRIMARY KEY AUTOINCREMENT,
    url_foto TEXT NOT NULL
);

-- Corso
CREATE TABLE IF NOT EXISTS corso (
    id_corso INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    descrizione TEXT,
    id_foto INTEGER,
    personal_trainer TEXT,
    ora_inizio TEXT NOT NULL,  
    ora_fine TEXT NOT NULL,       
    nome_palestra TEXT NOT NULL,   
    citta TEXT NOT NULL,
    giorno TEXT,
    FOREIGN KEY(id_foto) REFERENCES foto(id_foto),
    FOREIGN KEY(personal_trainer) REFERENCES utente(email) ON DELETE CASCADE
);

-- Scheda
CREATE TABLE IF NOT EXISTS scheda (
    id_scheda INTEGER PRIMARY KEY AUTOINCREMENT,
    titolo TEXT NOT NULL,
    personal_trainer TEXT,
    FOREIGN KEY(personal_trainer) REFERENCES utente(email) ON DELETE CASCADE
);

-- Esercizio (puoi usare id_esercizio invece di nome)
CREATE TABLE IF NOT EXISTS esercizio (
    id_esercizio INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT UNIQUE NOT NULL,
    descrizione TEXT,
    id_foto INTEGER,
    FOREIGN KEY(id_foto) REFERENCES foto(id_foto)
);

-- Muscolo
CREATE TABLE IF NOT EXISTS muscolo (
    nome TEXT UNIQUE PRIMARY KEY
);

-- Corsi Preferiti
CREATE TABLE IF NOT EXISTS corso_preferito (
    id_corso INTEGER,
    email TEXT,
    PRIMARY KEY(id_corso, email),
    FOREIGN KEY(id_corso) REFERENCES corso(id_corso) ON DELETE CASCADE,
    FOREIGN KEY(email) REFERENCES utente(email) ON DELETE CASCADE
);

-- Schede Preferite
CREATE TABLE IF NOT EXISTS scheda_preferita (
    id_scheda INTEGER,
    email TEXT,
    PRIMARY KEY(id_scheda, email),
    FOREIGN KEY(id_scheda) REFERENCES scheda(id_scheda) ON DELETE CASCADE,
    FOREIGN KEY(email) REFERENCES utente(email) ON DELETE CASCADE
);

-- Esercizi nella Scheda
CREATE TABLE IF NOT EXISTS esercizi_scheda (
    id_scheda INTEGER,
    id_esercizio INTEGER,
    ripetizione INTEGER NOT NULL,
    serie INTEGER NOT NULL,
    pausa INTEGER,
    PRIMARY KEY(id_scheda, id_esercizio),
    FOREIGN KEY(id_scheda) REFERENCES scheda(id_scheda) ON DELETE CASCADE,
    FOREIGN KEY(id_esercizio) REFERENCES esercizio(id_esercizio)
);

-- Relazione Muscolo-Esercizio
CREATE TABLE IF NOT EXISTS muscolo_esercizio (
    id_esercizio INTEGER,
    muscolo TEXT,
    PRIMARY KEY(id_esercizio, muscolo),
    FOREIGN KEY(id_esercizio) REFERENCES esercizio(id_esercizio),
    FOREIGN KEY(muscolo) REFERENCES muscolo(nome)
);

-- Esercizi salvati dall'utente
CREATE TABLE IF NOT EXISTS esercizi_utente (
    id_esercizio_utente INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT,
    id_esercizio INTEGER,
    peso REAL,
    ripetizioni INTEGER,
    serie INTEGER,
    pausa INTEGER,
    FOREIGN KEY(email) REFERENCES utente(email) ON DELETE CASCADE,
    FOREIGN KEY(id_esercizio) REFERENCES esercizio(id_esercizio)
);


