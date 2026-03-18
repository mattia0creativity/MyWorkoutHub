'use strict';


import Messaggio from './utils/messaggi.js';// Modulo per mostrare notifiche all’utente (success, warning, danger)
import StrutturaScheda from './utils/classe_schede.js';// Classe che rappresenta la struttura di una scheda con metodi associati
import { sanitizeInput, decodeHTMLEntities } from './utils/pulizia.js';

// Funzione che restituisce solo l'HTML
export function createSchede() {
  return `<main class="container mt-5 pt-5">

    <!-- Intestazione: titolo e pulsante "Aggiungi Scheda" -->
    <div class="row align-items-center mb-4 main-header">
      <div class="col-md-6">
        <h1 class="fw-bold mb-3">Schede Allenamento</h1>
      </div>
      <div class="col-md-6 text-end">
        <!-- Pulsante per aprire il modal di aggiunta -->
        <button id="aggiungiSchedaBtn" class="btn btn-custom" data-bs-toggle="modal"
          data-bs-target="#aggiungiSchedaModal">
          + Aggiungi Scheda
        </button>
      </div>
    </div>

    <!-- Campo di ricerca per filtrare le schede -->
    <div class="mb-4">
      <div class="input-group">
        <span class="input-group-text" id="search-addon"><i class="bi bi-search"></i></span>
        <input type="text" id="searchInput" class="form-control" placeholder="Cerca scheda per nome...">
      </div>
    </div>

    <!-- Contenitore delle schede visualizzate dinamicamente -->
    <div class="row row-cols-1 row-cols-md-2 g-4" id="schedeContainer"></div>
  </main>

  <!-- Modal per aggiungere una nuova scheda -->
  <div class="modal fade" id="aggiungiSchedaModal" tabindex="-1" aria-labelledby="aggiungiSchedaModalLabel"
    aria-hidden="true">
    <div class="modal-dialog modal-lg">
      <form class="modal-content text-dark" id="schedaForm">
        <div class="modal-header">
          <h5 class="modal-title" id="aggiungiSchedaModalLabel">Nuova Scheda</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body">
          <!-- Campo per il titolo della scheda -->
          <div class="mb-3">
            <label for="titoloScheda" class="form-label">Titolo</label>
            <input type="text" class="form-control" id="titoloScheda" required placeholder="Titolo" />
          </div>
          <!-- Sezione esercizi (aggiunti dinamicamente) -->
          <h6>Esercizi</h6>
          <div id="eserciziContainer" class="mb-3"></div>

          <!-- Pulsante per aggiungere un nuovo esercizio -->
          <button type="button" class="btn btn-outline-secondary btn-sm mb-3" id="aggiungiEsercizioBtn">
            ➕ Aggiungi Esercizio
          </button>
        </div>
        <div class="modal-footer">
          <!-- Pulsante per salvare la scheda -->
          <button type="submit" class="btn btn-custom">Salva Scheda</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal per modificare una scheda esistente -->
  <div class="modal fade" id="modificaSchedaModal" tabindex="-1" aria-labelledby="modificaSchedaModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg">
      <form class="modal-content text-dark" id="modificaSchedaForm">
        <div class="modal-header">
          <h5 class="modal-title" id="modificaSchedaModalLabel">Modifica Scheda</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body">
         
          <!-- Campo per il nuovo titolo della scheda -->
          <div class="mb-3">
            <label for="modificaTitoloScheda" class="form-label">Titolo</label>
            <input type="text" class="form-control" id="modificaTitoloScheda" required />
          </div>
          <!-- Sezione esercizi da modificare -->
          <h6>Esercizi</h6>
          <div id="modificaEserciziContainer" class="mb-3"></div>
          
        </div>
        <div class="modal-footer d-flex justify-content-between">

          <!-- Pulsante per eliminare la scheda -->
          <button type="button" class="btn btn-danger" id="eliminaSchedaBtn">Elimina Scheda</button>
          <!-- Pulsante per salvare le modifiche -->
          <button type="submit" class="btn btn-custom">Salva Modifiche</button>
        </div>

      </form>
    </div>
  </div>
  
  <!-- Toast di notifica per operazioni di aggiunta, modifica o eliminazione -->
  <div id="messaggi-agg-mod-el" class="toast-container position-fixed top-0 start-50 translate-middle-x p-3">
    <div id="notificaToast" class="toast align-items-center text-white bg-success border-0" data-bs-delay="3000" role="alert" aria-live="assertive" aria-atomic="true">
      <div class="d-flex">
        <!-- Messaggio della toast -->
        <div class="toast-body" id="toastMessaggio">
          Operazione completata con successo.
        </div>

        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Chiudi"></button>
      </div>
    </div>
  </div>




   `;
}



/**
 * Inizializza la gestione della creazione delle schede di allenamento
 * @param {Array} listaEsercizi - Elenco di esercizi disponibili
 * @param {Object|null} currentUser - Dati dell'utente attualmente autenticato
 * @param {Function} salvaSchedaCallback - Funzione per salvare una scheda
 * @param {Function} postCreaCallback - Funzione da eseguire dopo la creazione
 */
export function inizializzaGestioneSchede(listaEsercizi = [], currentUser = null, salvaSchedaCallback, postCreaCallback) {

  const eserciziContainer = document.getElementById('eserciziContainer');
  const form = document.getElementById('schedaForm');
  const container = document.getElementById('schedeContainer');

  // Bottone per aggiungere un nuovo esercizio
  const btnAggiungi = document.getElementById('aggiungiEsercizioBtn');
  btnAggiungi.addEventListener('click', () => {
    aggiungiRigaEsercizio();// Aggiunge una nuova riga
    aggiornaTutteLeSelect();// Aggiorna le select evitando duplicati
  });

  /**
  * Crea una select per scegliere gli esercizi disponibili.
  * @returns {HTMLSelectElement} Select popolata con gli esercizi
  */
  function creaSelectEsercizi() {
    const select = document.createElement('select');
    select.classList.add('form-control');
    select.required = true;

    // Opzione di default disabilitata
    const optionDefault = document.createElement('option');
    optionDefault.value = '';
    optionDefault.innerHTML = 'Seleziona esercizio';
    optionDefault.disabled = true;
    optionDefault.selected = true;
    select.appendChild(optionDefault);

    // Popola la select con gli esercizi
    listaEsercizi.forEach(esercizio => {
      const option = document.createElement('option');
      option.value = esercizio.id_esercizio;

      option.innerHTML = esercizio.nome;
      select.appendChild(option);
    });

    return select;
  }





  /**
   * Aggiorna tutte le select esistenti evitando duplicati
   */
  function aggiornaTutteLeSelect() {
    // Ottengo tutte le select esistenti
    const selects = eserciziContainer.querySelectorAll('select');

    // Prendo tutti gli esercizi selezionati (tranne quello corrente)
    const selezionati = Array.from(selects)
      .map(s => s.value)
      .filter(val => val !== '');

    selects.forEach(select => {
      const valoreCorrente = select.value;

      select.innerHTML = ''; // Pulisce la select

      // Ricrea l'opzione default
      const optionDefault = document.createElement('option');
      optionDefault.value = '';
      optionDefault.innerHTML = 'Seleziona esercizio';
      optionDefault.disabled = true;
      optionDefault.selected = (valoreCorrente === '');
      select.appendChild(optionDefault);

      // Ricrea le opzioni filtrando i duplicati
      listaEsercizi.forEach(esercizio => {
        const idStr = esercizio.id_esercizio.toString();
        if (idStr === valoreCorrente || !selezionati.includes(idStr)) {
          const option = document.createElement('option');
          option.value = idStr;
          option.innerHTML = esercizio.nome;
          if (idStr === valoreCorrente) {
            option.selected = true;
          }
          select.appendChild(option);
        }
      });
    });

  }

  /**
  * Aggiunge una riga per inserire un nuovo esercizio nel form
  */
  function aggiungiRigaEsercizio() {
    const wrapper = document.createElement('div');
    wrapper.classList.add('exercise-wrapper', 'mb-4');

    const rowTop = document.createElement('div');
    rowTop.classList.add('row', 'mb-2');

    const colEsercizio = document.createElement('div');
    colEsercizio.classList.add('col-md-3', 'mb-2');
    const selectEsercizi = creaSelectEsercizi();
    colEsercizio.appendChild(selectEsercizi);
    rowTop.appendChild(colEsercizio);

    // Quando cambia un esercizio, aggiorna le altre select
    selectEsercizi.addEventListener('change', aggiornaTutteLeSelect);

    const rowBottom = document.createElement('div');
    rowBottom.classList.add('row', 'mb-2');
    rowBottom.innerHTML = `
      <div class="col-md-3 mb-2">
        <input type="number" class="form-control" placeholder="Ripetizioni" min="1" required>
      </div>
      <div class="col-md-3 mb-2">
        <input type="number" class="form-control" placeholder="Serie" min="1" required>
      </div>
      <div class="col-md-3 mb-2">
        <input type="number" class="form-control" placeholder="Recupero (sec)" min="0" required>
      </div>
    `;

    const removeBtnRow = document.createElement('div');
    removeBtnRow.classList.add('row', 'mb-4');
    removeBtnRow.innerHTML = `
      <div class="col-md-12 text-end">
        <button type="button" class="btn btn-danger btn-sm remove-btn">🗑</button>
      </div>
    `;

    // Quando clicchi il pulsante elimina rimuove la riga e aggiorna le select
    removeBtnRow.querySelector('.remove-btn').addEventListener('click', () => {
      wrapper.remove();
      aggiornaTutteLeSelect();
    });


    wrapper.appendChild(rowTop);
    wrapper.appendChild(rowBottom);
    wrapper.appendChild(removeBtnRow);

    eserciziContainer.appendChild(wrapper);
  }


  // Gestione invio form per la creazione di una nuova scheda
  form.addEventListener('submit', async (e) => {
    e.preventDefault();// Previene il comportamento di default

    const rawtitolo = document.getElementById('titoloScheda').value.trim();
    const titolo = sanitizeInput(rawtitolo); //evito attacchi xss
    const wrappers = eserciziContainer.querySelectorAll('.exercise-wrapper');

    if (!titolo || wrappers.length === 0) {
      Messaggio.mostraNotifica('Inserisci un titolo e almeno un esercizio.', 'danger');
      return;
    }

    let hasError = false;
    let esercizi = [];

    wrappers.forEach(wrapper => {
      const select = wrapper.querySelector('select');
      const inputs = wrapper.querySelectorAll('input');

      const esercizioId = select.value;
      const ripetizioni = inputs[0].value.trim();
      const serie = inputs[1].value.trim();
      const recupero = inputs[2].value.trim();

      if (!esercizioId || !ripetizioni || !serie || !recupero) {
        hasError = true;
      }

      esercizi.push({
        id_esercizio: esercizioId,
        ripetizione: Number(ripetizioni),
        serie: Number(serie),
        pausa: Number(recupero)
      });


    });

    if (hasError) {
      alert("Compila tutti i campi degli esercizi.");
      return;
    }

    // Prendo email personal trainer dalla sessionStorage
    const personalTrainerEmail = currentUser?.email;
    if (!personalTrainerEmail) {
      Messaggio.mostraNotifica('Errore: personal trainer non autenticato.', 'danger');
      return;
    }

    try {
      await salvaSchedaCallback(titolo, currentUser.email, esercizi);

      Messaggio.mostraNotifica('Scheda creata con successo!', 'success');
      await chiudiModal('aggiungiSchedaModal'); // chiude la modale

      if (postCreaCallback) await postCreaCallback(); // post-render

      form.reset();
      eserciziContainer.innerHTML = '';
      aggiungiRigaEsercizio(); // reset iniziale
    } catch (err) {
      Messaggio.mostraNotifica('Errore durante il salvataggio: ' + err.message, 'danger');
    }

  });

  // Clic sui pulsanti "Modifica" nelle schede
  container.addEventListener('click', (e) => {
    const btn = e.target.closest('.edit-btn');
    if (btn) {
      const idScheda = btn.dataset.id;
      const scheda = schedeGlobali.find(s => s.id_scheda.toString() === idScheda); // Può essere salvata da mostraSchedeConEsercizi
      if (scheda) {
        apriModaleModifica(scheda);
      }
    }
  });



  /**
   * Apre la modale per modificare una scheda esistente
   * @param {Object} scheda - Oggetto rappresentante la scheda da modificare, contenente titolo, ID e lista esercizi.
   */
  function apriModaleModifica(scheda) {
    const titoloInput = document.getElementById('modificaTitoloScheda');
    const eserciziContainer = document.getElementById('modificaEserciziContainer');
    titoloInput.value = decodeHTMLEntities(scheda.titolo);
    eserciziContainer.innerHTML = ''; // Pulisce il container prima di riempirlo

    scheda.esercizi.forEach(es => {
      const wrapper = document.createElement('div');
      wrapper.classList.add('exercise-wrapper', 'mb-4');

      const rowTop = document.createElement('div');
      rowTop.classList.add('row', 'mb-2');
      const colEsercizio = document.createElement('div');
      colEsercizio.classList.add('col-md-3', 'mb-2');

      const select = creaSelectEsercizi();
      select.value = es.id_esercizio;
      colEsercizio.appendChild(select);
      rowTop.appendChild(colEsercizio);

      const rowBottom = document.createElement('div');
      rowBottom.classList.add('row', 'mb-2');
      rowBottom.innerHTML = `
      <div class="col-md-3 mb-2">
        <input type="number" class="form-control" placeholder="Ripetizioni" value="${es.ripetizione}" required>
      </div>
      <div class="col-md-3 mb-2">
        <input type="number" class="form-control" placeholder="Serie" value="${es.serie}" required>
      </div>
      <div class="col-md-3 mb-2">
        <input type="number" class="form-control" placeholder="Recupero (sec)" value="${es.pausa}" required>
      </div>`;


      const removeBtnRow = document.createElement('div');
      removeBtnRow.classList.add('row', 'mb-4');
      removeBtnRow.innerHTML = `
      <div class="col-md-12 text-end">
        <button type="button" class="btn btn-danger btn-sm remove-btn">🗑</button>
      </div>`;
      // Rimuove la riga quando si clicca il pulsante
      removeBtnRow.querySelector('.remove-btn').addEventListener('click', () => {
        wrapper.remove();
      });

      wrapper.appendChild(rowTop);
      wrapper.appendChild(rowBottom);
      wrapper.appendChild(removeBtnRow);
      eserciziContainer.appendChild(wrapper);
    });

    // Salva ID scheda da modificare 
    document.getElementById('modificaSchedaForm').dataset.idScheda = scheda.id_scheda;

    const modal = new bootstrap.Modal(document.getElementById('modificaSchedaModal'));
    modal.show(); // mostra la modale
  }



  // Inizializzo con una riga di esercizio
  aggiungiRigaEsercizio();

}


let schedeGlobali = [];// Array contenente le schede attualmente visualizzate nel DOM.
let tutteLeSchede = [];// Array contenente tutte le schede disponibili, utile per filtri e ricerche.

/**
 * Mostra le schede con i relativi esercizi nel contenitore HTML.
 * 
 * @param {Array} schede - Lista delle schede da visualizzare.
 * @param {boolean} [updateTutte=false] - Se true, aggiorna anche la lista globale `tutteLeSchede`.
 * @param {Function} callbackPreferita - Callback chiamata quando si aggiunge una scheda ai preferiti.
 * @param {Object|null} user - Oggetto utente attualmente loggato, se presente.
 * @param {boolean} [isAutenticato=false] - Indica se l'utente è autenticato.
 */
export function mostraSchedeConEsercizi(schede, updateTutte = false, callbackPreferita, user, isAutenticato = false) {
  // Se richiesto, aggiorna la lista globale di tutte le schede, uso per le ricerche
  if (updateTutte) {
    tutteLeSchede = [...schede];
  }
  schedeGlobali = [...schede];// Salva le schede attualmente mostrate in una variabile globale

  setupRicerca(callbackPreferita, user, isAutenticato);// Inizializza la funzionalità di ricerca live

  const container = document.getElementById('schedeContainer');
  if (!container) return console.error("Contenitore schede non trovato");

  container.innerHTML = '';

  // Per ogni scheda, genera l'HTML corrispondente e lo aggiunge al contenitore
  schede.forEach((scheda, index) => {
    const cardHTML = scheda.generaCardHTML(
      index,
      isAutenticato,
      user ? user.email : '' // Passa l'email dell'utente se disponibile
    );
    container.insertAdjacentHTML('beforeend', cardHTML);
  });

  // Se è presente una callback per i preferiti, ricollega i listener ai nuovi bottoni generati
  if (typeof callbackPreferita === 'function') {
    container.querySelectorAll('.favorite-btn').forEach(btn => {
      // Clona il bottone per rimuovere eventuali vecchi event listener
      const nuovoBtn = btn.cloneNode(true);
      btn.replaceWith(nuovoBtn); // Evita il trigger di altri eventi parent

      // Aggiunge un nuovo event listener per la gestione dei preferiti
      nuovoBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const idScheda = nuovoBtn.dataset.idScheda;
        if (!idScheda) return;

        try {
          await callbackPreferita(idScheda);// Aggiunge la scheda ai preferiti
          Messaggio.mostraNotifica('Scheda aggiunta ai preferiti!', 'success');
        } catch (err) {
          Messaggio.mostraNotifica("Errore: " + err.message || "Impossibile aggiungere ai preferiti", 'danger');
        }
      });
    });
  }
}


/**
 * Mappa una lista di righe in un array di oggetti StrutturaScheda.
 * 
 * Ogni riga può rappresentare un'associazione scheda-esercizio-muscolo. La funzione raggruppa
 * queste informazioni in oggetti completi di esercizi e muscoli.
 * 
 * @param {Array} rows - Righe restituite dalla query al database (una per esercizio o muscolo).
 * @returns {Array<StrutturaScheda>} - Lista di oggetti StrutturaScheda con gli esercizi annidati.
 */
export function mappaSchedeConEsercizi(rows) {
  const schedeMap = new Map();// Crea una mappa per raccogliere le schede in base al loro ID

  // Scorre tutte le righe restituite dal database
  rows.forEach(row => {
    // Se la scheda non è ancora presente nella mappa, la crea e la aggiunge
    if (!schedeMap.has(row.id_scheda)) {
      schedeMap.set(row.id_scheda, new StrutturaScheda({
        id_scheda: row.id_scheda,
        titolo: row.titolo,
        personal_trainer: row.personal_trainer,
        nome_account_trainer: row.nome_account_trainer,
        esercizi: []
      }));
    }

    const scheda = schedeMap.get(row.id_scheda);// Recupera la scheda attuale dalla mappa

    // Se è presente un esercizio nella riga
    if (row.id_esercizio) {
      let esercizio = scheda.esercizi.find(e => e.id_esercizio === row.id_esercizio);// Verifica se l'esercizio è già stato aggiunto alla scheda

      // Se non esiste ancora, lo crea e lo aggiunge
      if (!esercizio) {
        esercizio = {
          id_esercizio: row.id_esercizio,
          nome_esercizio: row.nome_esercizio,
          descrizione: row.descrizione,
          ripetizione: row.ripetizione,
          serie: row.serie,
          pausa: row.pausa,
          muscoli: [] // lista di muscoli target dell’esercizio
        };
        scheda.esercizi.push(esercizio);
      }

      // Aggiunge il muscolo se presente e non già inserito
      if (row.muscolo && !esercizio.muscoli.includes(row.muscolo)) {
        esercizio.muscoli.push(row.muscolo);
      }
    }
  });
  // Converte la mappa in array e restituisce l'elenco finale delle sched
  return Array.from(schedeMap.values());
}



/**
 * Chiude una modale Bootstrap e restituisce una Promise che si risolve al termine dell'animazione.
 * 
 * @param {string} idModal - ID del contenitore della modale da chiudere.
 * @returns {Promise<void>} - Promise che si risolve quando la modale è completamente chiusa.
 */
function chiudiModal(idModal) {
  const modalEl = document.getElementById(idModal);// Ottiene un'istanza Bootstrap della modale
  let modalInstance = bootstrap.Modal.getInstance(modalEl);
  // Se l'istanza non esiste ancora, la crea
  if (!modalInstance) {
    modalInstance = new bootstrap.Modal(modalEl);
  }
  modalInstance.hide();// Chiude la modale

  // Restituisco una Promise che si risolve quando il modal è chiuso
  return new Promise(resolve => {
    modalEl.addEventListener('hidden.bs.modal', () => {
      resolve();
    }, { once: true });// L'evento si ascolta una sola volta
  });
}


/**
 * Inizializza la barra di ricerca delle schede e imposta il filtro con debounce.
 * 
 * L'input viene filtrato su `tutteLeSchede`, e il risultato viene visualizzato chiamando
 * `mostraSchedeConEsercizi` con il nuovo subset.
 * 
 * @param {Function} callbackPreferita - Callback per la gestione dei preferiti.
 * @param {Object|null} user - Utente attualmente loggato.
 * @param {boolean} isAutenticato - Indica se l'utente è autenticato.
 */
function setupRicerca(callbackPreferita, user, isAutenticato) {
  const inputRicerca = document.getElementById('searchInput');
  if (!inputRicerca) return;

  let debounceTimer;
  inputRicerca.addEventListener('input', () => { // Assegna un listener all’evento "input"
    clearTimeout(debounceTimer);  // Cancella il timer precedente

    // Applica debounce: aspetta 300ms prima di eseguire la ricerca
    debounceTimer = setTimeout(() => {
      const valore = inputRicerca.value.toLowerCase().trim(); // Normalizza il testo
      // Applica il filtro alla lista completa delle schede
      const schedeFiltrate = StrutturaScheda.applicaFiltri(
        tutteLeSchede,
        { term: valore }
      );


      mostraSchedeConEsercizi(schedeFiltrate, false, callbackPreferita, user, isAutenticato); // Mostra solo le schede filtra
    }, 300);
  });
}




/**
 * Inizializza i listener per la modifica ed eliminazione di una scheda esistente.
 * 
 * Valida il form, costruisce l'oggetto scheda aggiornato e chiama le callback fornite.
 * 
 * @param {Function} modificaSchedaCallback - Funzione da chiamare per aggiornare una scheda.
 * @param {Function} eliminaSchedaCallback - Funzione da chiamare per eliminare una scheda.
 * @param {Function} postModificaCallback - Funzione opzionale da chiamare dopo una modifica riuscita.
 * @param {Function} postEliminaCallback - Funzione opzionale da chiamare dopo un'eliminazione riuscita.
 */
export function modificaEliminaScheda(modificaSchedaCallback, eliminaSchedaCallback, postModificaCallback, postEliminaCallback) {
  let eventiSchedaGiaAggiunti = false;   // Flag per evitare di aggiungere più volte i listener 
  if (eventiSchedaGiaAggiunti) return;// Se già aggiunti, esce
  eventiSchedaGiaAggiunti = true; // Imposta il flag per evitare futuri aggiungimenti

  document.getElementById('modificaSchedaForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const idScheda = e.target.dataset.idScheda;  // Prende l'ID della scheda da modificare
    const rawtitolo = document.getElementById('modificaTitoloScheda').value.trim();//evito attacchi xss
    const titolo = sanitizeInput(rawtitolo);
    const container = document.getElementById('modificaEserciziContainer');
    const wrappers = container.querySelectorAll('.exercise-wrapper');   // Trova tutti i wrapper degli esercizi

    // Validazione: almeno un titolo e un esercizio devono essere presenti
    if (!titolo || wrappers.length === 0) {
      Messaggio.mostraNotifica('Inserisci un titolo e almeno un esercizio.', 'danger');
      return;
    }

    // Costruisce l'array di esercizi da inviare alla callback
    const esercizi = Array.from(wrappers).map(wrapper => {
      const select = wrapper.querySelector('select'); // ID esercizio selezionato
      const inputs = wrapper.querySelectorAll('input');   // Input per ripetizione, serie, pausa
      return {
        id_esercizio: select.value,
        ripetizione: Number(inputs[0].value),
        serie: Number(inputs[1].value),
        pausa: Number(inputs[2].value)
      };
    });

    try {
      await modificaSchedaCallback(idScheda, titolo, esercizi); // Chiama la callback per modificare la scheda nel backend o stato
      Messaggio.mostraNotifica('Modifiche salvate con successo!', 'info'); 
      await chiudiModal('modificaSchedaModal'); // Chiude la modale
      if (postModificaCallback) await postModificaCallback();//sincronizzare l'interfaccia con lo stato aggiornato del database dopo una modifica.
    } catch (err) {
      Messaggio.mostraNotifica('Errore nella modifica: ' + err.message, 'danger');
    }
  });

  document.getElementById('eliminaSchedaBtn').addEventListener('click', async () => {
    const idScheda = document.getElementById('modificaSchedaForm').dataset.idScheda;  // Ottiene l’ID della scheda da eliminare

    try {
      await eliminaSchedaCallback(idScheda);  // Chiama la callback di eliminazione
      Messaggio.mostraNotifica('Scheda eliminata!', 'warning'); 
      await chiudiModal('modificaSchedaModal');  // Chiude la modale
      if (postEliminaCallback) await postEliminaCallback(); //sincronizzare l'interfaccia con lo stato aggiornato del database dopo  un'eliminazione.
    } catch (err) {
      Messaggio.mostraNotifica('Errore nell\'eliminazione: ' + err.message, 'danger');
    }

  });
}