# Istruzioni per l'installazione e il test dell'applicazione

## Requisiti di sistema
- Node.js 
- npm (Node Package Manager)
- SQLite3
- Browser 

## Video
- Link al video di presentazione: https://youtu.be/7byqSMWK0M4

## Passaggi per l'installazione

1. **Installare/aggiornare le dipendenze**:
    # 1. Aggiorna i pacchetti
        sudo apt update && sudo apt upgrade -y

    # 2. Installa curl (se non già presente)
        sudo apt install curl -y

    # 3. Installa nvm (Node Version Manager)
        curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.4/install.sh | bash

    # 4. Rendi disponibile il comando nvm
        source ~/.bashrc

    # 5. Installa l'ultima LTS di Node.js (include anche npm)
        nvm install --lts

    # 6. Installare le dipendenze
        cd /percorso_progetto/progetto_MyWorkoutHub
        npm install


2. **Installare le librerie aggiuntive:(npm install dovrebbe provvedere a installare tutte le librerie automaticamente essendo dichiarate in package.json.)**:
    npm install express sqlite3 bcryptjs passport passport-local express-session connect-sqlite3 multer morgan cookie-parser

3. ## Inizializzare il database e avvio server:
    node server.js

4. ## Accedere all'applicazione:
    Aprire il browser all'indirizzo: http://localhost:3000

## Account esistenti per testare il sito:
1. **Personal Trainer completo**:
   - Email: 20054821@studenti.uniupo.it
   - Password: pass123
   - Ruolo: Personal Trainer
   - Caratteristiche:
        - Profilo completo con tutti i dati
        - Corsi e schede già pubblicati
        - Può creare/modificare/eliminare corsi e schede
        - Può gestire esercizi personali
        - Può aggiungere/rimuovere contenuti ai preferiti

2. **Utente normale**:
    - Email: esempio@gmail.com
    - Password: pass123
    - Ruolo: Utente normale
    - Caratteristiche:
        - Può solo visualizzare corsi e schede
        - Può aggiungere/rimuovere i corsi e schede ai preferiti
        - Può visualizzare/modificare il proprio profilo
        - Può gestire esercizi personali

3. **Personal Trainer da completare**:
    - Email: personal@gmail.com
    - Password: pass123
    - Ruolo: Personal Trainer
    - Caratteristiche:
        - Profilo incompleto (senza nome, cognome, città, data di nascita)(creato anche per testare
            aggiunta/modifica di questi dati)
        - Corsi e schede già pubblicati (in modo anche da provare i filtri)
        - Può creare/modificare/eliminare corsi e schede
        - Profilo creato anche per il test di eliminazione account e quindi dei relativi corsi e schede
        - Può gestire esercizi personali
        - Può aggiungere/rimuovere contenuti ai preferiti

