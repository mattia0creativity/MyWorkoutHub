/**
 * Classe Api: gestisce le chiamate API verso il backend.
 */
class Api {

  //--------------ESERCIZI.JS------------------------------------------------------------------------------

  /**
   * Recupera tutti gli esercizi, eventualmente filtrati per muscolo.
   * @param {string|null} [muscolo] - Nome del muscolo per filtrare gli esercizi (opzionale)
   * @returns {Promise<Object>} - Risposta JSON contenente la lista degli esercizi
   * @throws {Error} - Se la chiamata API fallisce
   */
  static getEsercizi = async (muscolo = null) => {
    let url = '/api/esercizi/getes';
    if (muscolo !== null) {
      url += `?muscolo=${muscolo}`;
    }

    const res = await fetch(url);
    if (!res.ok) throw new Error('Errore nel recupero esercizi');
    return await res.json();
  }

  /**
   * Recupera gli esercizi filtrati per un muscolo specifico.
   * @description Usa encodeURIComponent per evitare problemi nell'URL con caratteri speciali.
   * @param {string} muscolo - Nome del muscolo da filtrare
   * @returns {Promise<Object>} - Risposta JSON con la lista degli esercizi filtrata
   * @throws {Error} - Se la chiamata API fallisce
   */
  static getEserciziPerMuscolo = async (muscolo) => {
    // uso encodeURIComponent per prevenire errori in caso di spazi o simboli
    const res = await fetch(`/api/esercizi?muscolo=${encodeURIComponent(muscolo)}`);
    if (!res.ok) throw new Error(`Errore nel recupero esercizi per il muscolo: ${muscolo}`);
    return await res.json();
  }


  //--------------CORSI.JS------------------------------------------------------------------------------

  /**
   * Recupera l'elenco di tutti i corsi disponibili.
   * @returns {Promise<Object>} - Risposta JSON con l'elenco dei corsi
   * @throws {Error} - Se la chiamata API fallisce
   */
  static getCorsi = async () => {
    const res = await fetch('/api/corsi/get');
    if (!res.ok) throw new Error('Errore nel recupero corsi');
    return await res.json();
  }

  /**
   * Crea un nuovo corso inviando dati form al server.
   * @param {FormData} formData - Dati del corso da creare
   * @returns {Promise<Object>} - Risposta JSON con il corso creato
   * @throws {Error} - Se la chiamata API fallisce
   */
  static addCorso = async (formData) => {

    const res = await fetch('/api/corsi/post', {
      method: 'POST',
      body: formData
    });

    if (!res.ok) {
      const text = await res.text();
      console.error('Errore risposta server:', text);
      throw new Error('Errore durante il salvataggio del corso');
    }

    const data = await res.json();
    console.log('Risposta server:', data);
    return data.nuovoCorso;
  }

  /**
   * Aggiorna un corso esistente tramite PUT.
   * @param {string} id - ID del corso da modificare
   * @param {FormData} formData - Nuovi dati del corso
   * @returns {Promise<Object>} - Risposta JSON con il corso aggiornato
   * @throws {Error} - Se la chiamata API fallisce
   */
  static updateCorso = async (id, formData) => {
    const res = await fetch(`/api/corsi/modifica/${id}`, {
      method: 'PUT',
      body: formData
    });

    if (!res.ok) {
      const text = await res.text();
      console.error('Errore risposta server:', text);
      throw new Error('Errore durante la modifica del corso');
    }

    const data = await res.json();
    console.log('Risposta server (modifica):', data);
    return data.updatedCorso;
  }

  /**
   * Elimina un corso dato il suo ID.
   * @param {string} id - ID del corso da eliminare
   * @returns {Promise<Object>} - Risposta JSON dal server
   * @throws {Error} - Se la chiamata API fallisce
   */
  static deleteCorso = async (id) => {
    const res = await fetch(`/api/corsi/delete/${id}`, {
      method: 'DELETE'
    });

    if (!res.ok) {
      const text = await res.text();
      console.error('Errore risposta server:', text);
      throw new Error('Errore durante l\'eliminazione del corso');
    }

    return await res.json();
  }


  //--------------UTENTI.JS------------------------------------------------------------------------------

  /**
   * Effettua il login dell'utente.
   * @param {string} email - Email dell'utente
   * @param {string} password - Password dell'utente
   * @returns {Promise<Object>} - Dati dell'utente autenticato
   * @throws {Error} - Se il login fallisce
   */
  static login = async (email, password) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
      //'include' permette l'invio di cookie HTTP (per sessione JWT/refresh token)
      credentials: 'include' // Includo le credenziali per mantenere la sessione autenticata
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Errore durante il login');
    }

    return await res.json();
  };

  /**
   * Effettua il logout dell'utente.
   * @returns {Promise<Object>} - Risposta JSON dal server
   * @throws {Error} - Se il logout fallisce
   */
  static logout = async () => {
    const res = await fetch('/api/auth/logout', {
      method: 'POST'
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Errore durante il logout');
    }

    return await res.json();
  }

  /**
   * Verifica se l'utente è autenticato.
   * @returns {Promise<Object>} - Dati dell'utente autenticato
   * @throws {Error} - Se l'utente non è autenticato
   */
  static checkAuth = async () => {
    const res = await fetch('/api/auth/me', {
      credentials: 'include' // Permette al server di verificare la sessione attiva
    });

    const data = await res.json();

    if (!res.ok || !data || !data.email) {
      throw new Error('Non autenticato');
    }
    if (data.password) {// Verifica che non ci sia la password
      delete data.password;
    }

    return data;
  };

  /**
   * Registra un nuovo utente.
   * @param {string} email - Email dell'utente
   * @param {string} nome_account - Nome utente scelto
   * @param {string} password - Password dell'utente
   * @param {string} confermaPassword - Conferma della password
   * @param {string} tipo_utente - Ruolo dell'utente (es. "utente", "istruttore")
   * @returns {Promise<Object>} - Risposta JSON con i dati del nuovo utente
   * @throws {Error} - Se la registrazione fallisce
   */
  static register = async (email, nome_account, password, confermaPassword, tipo_utente) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, nome_account, password, confermaPassword, tipo_utente }),
      credentials: 'include' // Includo le credenziali per permettere l'autenticazione automatica dopo la registrazione
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Errore durante la registrazione');
    }

    return await res.json();
  }


  //--------------PROFILO.JS------------------------------------------------------------------------------

  /**
   * Recupera i dati del profilo dell'utente autenticato.
   * @returns {Promise<Object>} - Dati del profilo utente
   * @throws {Error} - Se il recupero fallisce o l'utente non è autenticato
   */
  static getProfilo = async () => {
    const res = await fetch('/api/profilo/get', {
      credentials: 'include' // Le credenziali sono incluse per abilitare l'autenticazione basata su cookie
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Errore nel recupero dati profilo');
    }

    return await res.json();
  }

  /**
   * Elimina il profilo dell'utente autenticato.
   * @returns {Promise<Object>} - Risposta JSON dal server
   * @throws {Error} - Se l'eliminazione fallisce
   */
  static deleteProfilo = async () => {
    const res = await fetch('/api/profilo/delete', {
      method: 'DELETE',
      credentials: 'include'  // Richiede credenziali per verificare l'identità dell'utente prima di eliminare il profilo
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Errore nell\'eliminazione del profilo');
    }

    return await res.json();
  }

  /**
   * Aggiorna i dati del profilo dell'utente.
   * @param {Object} dati - Oggetto con i nuovi dati del profilo
   * @returns {Promise<Object>} - Risposta JSON con i dati aggiornati
   * @throws {Error} - Se l'aggiornamento fallisce
   */
  static aggiornaProfilo = async (dati) => {
    const res = await fetch('/api/profilo/put', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(dati),
      credentials: 'include' // Richiede credenziali per verificare l'identità dell'utente prima di aggiornare il profilo
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Errore durante l\'aggiornamento del profilo');
    }

    return await res.json();
  };

  //-------------SCHEDE.JS------------------------------------------------------------------------------

  /**
   * Recupera tutte le schede con i relativi esercizi.
   * @returns {Promise<Object>} - Lista delle schede con esercizi
   * @throws {Error} - Se la chiamata API fallisce
   */
  static getSchedeConEsercizi = async () => {
    const res = await fetch('/api/schede/get');
    if (!res.ok) throw new Error('Errore nel recupero delle schede con esercizi');
    return await res.json();
  }

  /**
   * Crea una nuova scheda con un titolo, un personal trainer e una lista di esercizi.
   * @param {string} titolo - Titolo della scheda
   * @param {string} personal_trainer - ID o nome del personal trainer
   * @param {Array} esercizi - Lista degli esercizi da associare alla scheda
   * @returns {Promise<Object>} - Risposta JSON dal server
   * @throws {Error} - Se la creazione della scheda fallisce
   */
  static creaScheda = async (titolo, personal_trainer, esercizi) => {
    const res = await fetch('/api/schede/post', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titolo, personal_trainer, esercizi })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Errore nella creazione della scheda');
    }

    return await res.json();
  }

  /**
   * Modifica una scheda esistente.
   * @param {string} id_scheda - ID della scheda da modificare
   * @param {string} titolo - Nuovo titolo della scheda
   * @param {Array} esercizi - Nuova lista di esercizi
   * @returns {Promise<Object>} - Risposta JSON dal server
   * @throws {Error} - Se la modifica della scheda fallisce
   */
  static modificaScheda = async (id_scheda, titolo, esercizi) => {
    const res = await fetch(`/api/schede/put/${id_scheda}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titolo, esercizi })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Errore nella modifica della scheda');
    }
    return await res.json();
  }

  /**
   * Elimina una scheda dato il suo ID.
   * @param {string} id_scheda - ID della scheda da eliminare
   * @returns {Promise<Object>} - Risposta JSON dal server
   * @throws {Error} - Se l'eliminazione della scheda fallisce
   */
  static eliminaScheda = async (id_scheda) => {
    const res = await fetch(`/api/schede/delete/${id_scheda}`, {
      method: 'DELETE'
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Errore nell\'eliminazione della scheda');
    }
    return await res.json();
  }





  //--------------PREFERITI------------------------------------------------------------------------------

  /**
   * Imposta una scheda come preferita per l'utente autenticato.
   * @param {string} id_scheda - ID della scheda da aggiungere ai preferiti
   * @returns {Promise<Object>} - Risposta JSON dal server
   * @throws {Error} - Se l'operazione fallisce
   */
  static setSchedaPreferita = async (id_scheda) => {
    const res = await fetch('/api/preferiti/scheda_preferita', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_scheda }),
      credentials: 'include' // Include le credenziali dell'utente (come i cookie di sessione) per assicurarsi che solo l'utente autenticato possa salvare una scheda nei preferiti
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Errore nel salvataggio della scheda preferita');
    }

    return await res.json();
  };

  /**
   * Imposta un corso come preferito per l'utente autenticato.
   * @param {string} id_corso - ID del corso da aggiungere ai preferiti
   * @returns {Promise<Object>} - Risposta JSON dal server
   * @throws {Error} - Se l'operazione fallisce
   */
  static setCorsoPreferito = async (id_corso) => {
    const res = await fetch('/api/preferiti/corso_preferito', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_corso }),
      credentials: 'include' // Invia le credenziali dell’utente per permettere il salvataggio del corso tra i preferiti solo a chi ha effettuato l’accesso
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Errore nel salvataggio del corso preferito');
    }

    return await res.json();
  };

  /**
   * Recupera i corsi preferiti dell'utente autenticato.
   * @returns {Promise<Object>} - Lista dei corsi preferiti
   * @throws {Error} - Se la richiesta fallisce
   */
  static getCorsiPreferiti = async () => {
    const res = await fetch('/api/preferiti/corsi', {
      credentials: 'include' // Recupera i corsi preferiti dell’utente, includendo i dati di accesso per identificare l’utente attualmente loggato
    });

    const text = await res.text();

    if (!res.ok) {
      try {
        const err = JSON.parse(text);
        throw new Error(err.error || 'Errore nel recupero dei corsi preferiti');
      } catch {
        throw new Error(text || 'Errore nel recupero dei corsi preferiti');
      }
    }

    try {
      return JSON.parse(text);
    } catch {
      throw new Error('Risposta non valida dal server');
    }
  };

  /**
   * Rimuove un corso dai preferiti dell'utente autenticato.
   * @param {string} id_corso - ID del corso da rimuovere
   * @returns {Promise<Object>} - Risposta JSON dal server
   * @throws {Error} - Se la rimozione fallisce
   */
  static removeCorsoPreferito = async (id_corso) => {
    const res = await fetch('/api/preferiti/corsi', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_corso }),
      credentials: 'include' // Serve a garantire che solo l’utente autenticato possa rimuovere un corso dai propri preferiti
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Errore nella rimozione del corso dai preferiti');
    }

    return await res.json();
  };

  /**
   * Recupera le schede preferite dell'utente autenticato.
   * @returns {Promise<Object>} - Lista delle schede preferite
   * @throws {Error} - Se la richiesta fallisce
   */
  static getSchedePreferite = async () => {
    const res = await fetch('/api/preferiti/schede', {
      credentials: 'include' // Invia le credenziali dell’utente per recuperare solo le schede preferite del profilo attualmente loggato
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Errore nel recupero delle schede preferite');
    }
    return await res.json();
  };

  /**
   * Rimuove una scheda dai preferiti dell'utente autenticato.
   * @param {string} id_scheda - ID della scheda da rimuovere
   * @returns {Promise<Object>} - Risposta JSON dal server
   * @throws {Error} - Se la rimozione fallisce
   */
  static removeSchedaPreferita = async (id_scheda) => {
    const res = await fetch('/api/preferiti/schede', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_scheda }),
      credentials: 'include' // Include le credenziali per autorizzare l’utente a rimuovere una scheda dai suoi preferiti
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Errore nella rimozione della scheda dai preferiti');
    }

    return await res.json();
  };





  //-------------ESERCIZI_UTENTE.JS------------------------------------------------------------------------------

  /**
   * Recupera gli esercizi dell'utente loggato.
   * @returns {Promise<Object>} - Lista degli esercizi utente
   * @throws {Error} - Se la richiesta fallisce
   */
  static getEserciziUtente = async () => {
    const res = await fetch('/api/esercizi/getesercizi_utente');
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Errore nel recupero degli esercizi');
    }
    return await res.json();
  };

  /**
   * Aggiunge un nuovo esercizio all'utente autenticato.
   * @param {string} id_esercizio - ID dell'esercizio da aggiungere
   * @param {number} peso - Peso utilizzato
   * @param {number} ripetizioni - Numero di ripetizioni
   * @param {number} serie - Numero di serie completate
   * @param {number} pausa - Durata della pausa tra le serie (in secondi)
   * @returns {Promise<Object>} - Risposta JSON dal server
   * @throws {Error} - Se l'aggiunta dell’esercizio fallisce
   */
  static aggiungiEsercizioUtente = async (id_esercizio, peso, ripetizioni, serie, pausa) => {
    const res = await fetch('/api/esercizi/postesercizi_utente', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_esercizio, peso, ripetizioni, serie, pausa }),
      credentials: 'include' // Include le credenziali per assicurarsi che l’esercizio venga aggiunto al profilo dell’utente autenticato
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Errore nell’aggiunta dell’esercizio');
    }

    return await res.json();
  };

  /**
   * Modifica i dati di un esercizio già completato dall'utente.
   * @param {string} id_esercizio_utente - ID dell'esercizio utente da modificare
   * @param {number} peso - Nuovo peso utilizzato
   * @param {number} ripetizioni - Nuovo numero di ripetizioni
   * @param {number} serie - Nuovo numero di serie completate
   * @param {number} pausa - Nuova durata della pausa tra le serie (in secondi)
   * @returns {Promise<Object>} - Risposta JSON dal server
   * @throws {Error} - Se la modifica dell’esercizio fallisce
   */
  static modificaEsercizioUtente = async (id_esercizio_utente, peso, ripetizioni, serie, pausa) => {
    const res = await fetch(`/api/esercizi/modesercizi_utente/${id_esercizio_utente}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ peso, ripetizioni, serie, pausa }),
      credentials: 'include' // Serve per autorizzare la modifica dell’esercizio associato al proprio profilo, evitando che altri utenti possano accedere
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Errore nella modifica dell’esercizio');
    }

    return await res.json();
  };

  /**
   * Elimina un esercizio completato dall'utente.
   * @param {string} id_esercizio_utente - ID dell'esercizio utente da eliminare
   * @returns {Promise<Object>} - Risposta JSON dal server
   * @throws {Error} - Se l'eliminazione dell’esercizio fallisce
   */
  static eliminaEsercizioUtente = async (id_esercizio_utente) => {
    const res = await fetch(`/api/esercizi/deleteesercizi_utente/${id_esercizio_utente}`, {
      method: 'DELETE',
      credentials: 'include' // Invia le credenziali per eliminare un esercizio registrato, assicurandosi che l’utente abbia i permessi per farlo
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Errore nell’eliminazione dell’esercizio');
    }

    return await res.json();
  };
}
// Con esportazione della classe, gli altri componenti possono richiamare le funzioni API da un unico punto centrale.
export default Api;