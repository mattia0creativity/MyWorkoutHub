'use strict';

// Importa l'API per le chiamate al backend e le classe Messaggio, StrutturaCorso, StrutturaScheda, ClasseUtente
import Api from '../api.js';
import Messaggio from './utils/messaggi.js';
import StrutturaCorso from './utils/classe_corso.js';
import StrutturaScheda from './utils/classe_schede.js';
import ClasseUtente from './utils/classe_utente.js';
import { sanitizeInput } from './utils/pulizia.js'; // Funzione per pulire i dati utente


/**
 * Genera l'HTML per la pagina del profilo utente
 * 
 * @param {Object} user - Dati dell'utente da visualizzare
 * @returns {string} HTML della pagina del profilo
 */
export function createProfilo(user = {}) {
  const utente = new ClasseUtente(user);
  return `

  <main class="container mt-5 pt-5">
    <ul class="nav nav-tabs" id="profileTabs" role="tablist">
      <li class="nav-item" role="presentation">
        <button class="nav-link active" id="profilo-tab" data-bs-toggle="tab" data-bs-target="#profilo" type="button" role="tab">
          Profilo
        </button>
      </li>
      <li class="nav-item" role="presentation">
        <button class="nav-link" id="dati-tab" data-bs-toggle="tab" data-bs-target="#dati" type="button" role="tab">
          Modifica Account
        </button>
      </li>
      <li class="nav-item" role="presentation">
        <button class="nav-link" id="esercizi-tab" data-bs-toggle="tab" data-bs-target="#esercizi" type="button" role="tab">
          Esercizi
        </button>
      </li>
      <li class="nav-item" role="presentation">
        <button class="nav-link" id="corsi-tab" data-bs-toggle="tab" data-bs-target="#corsi" type="button" role="tab">
          I miei corsi
        </button>
      </li>
    </ul>

    <div class="tab-content mt-4" id="profileTabsContent">
      <div class="tab-pane fade show active" id="profilo" role="tabpanel">
        <div class="card bg-dark text-white p-4 mb-4">
          <h4 class="mb-3">Il mio Profilo</h4>
            <dl class="row">
              <dt class="col-sm-4"><i class="bi bi-person-circle"></i> Nome account</dt>
              <dd class="col-sm-8">${utente.nome_account}</dd>

              <dt class="col-sm-4"><i class="bi bi-envelope"></i> Email</dt>
              <dd class="col-sm-8">${utente.email}</dd>

              <dt class="col-sm-4"><i class="bi bi-person"></i> Nome</dt>
              <dd class="col-sm-8">${utente.nome || '*Non ancora inserito'}</dd>

              <dt class="col-sm-4"><i class="bi bi-person-badge"></i> Cognome</dt>
              <dd class="col-sm-8">${utente.cognome || '*Non ancora inserito'}</dd>

              <dt class="col-sm-4"><i class="bi bi-calendar"></i> Età</dt>
              <dd class="col-sm-8"><span id="etaProfilo">${utente.calcolaEta()}</span></dd>

              <dt class="col-sm-4"><i class="bi bi-building"></i> Città</dt>
              <dd class="col-sm-8">${utente.citta || '*Non ancora inserito'}</dd>

              <dt class="col-sm-4"><i class="bi bi-person-badge"></i> Tipo Utente</dt>
              <dd class="col-sm-8"><span id="tipoProfilo">${utente.tipo_utente ? utente.tipo_utente : 'Non ancora inserito'}</span></dd>
            </dl>

          <div class="text-end mt-4">
            <button id="btnLogout" class="btn btn-danger px-4 py-2">Log Out</button>
          </div>
        </div>
      </div>

      <div class="tab-pane fade" id="dati" role="tabpanel">
        <div class="card bg-dark text-white shadow-sm border-0 rounded-4 p-4 mb-4">
          <h4 class="mb-4 text-center">Modifica Dati Personali</h4>
          <form id="datiForm" class="px-md-5">
            <div class="row g-3">
              <div class="col-md-6">
                <label for="nome" class="form-label"><i class="bi bi-person me-1"></i> Nome</label>
                <input type="text" id="nome" class="form-control rounded-pill ps-4" placeholder="Inserisci il nome" value="${utente.nome || ''}" required>
              </div>
              <div class="col-md-6">
                <label for="cognome" class="form-label"><i class="bi bi-person me-1"></i> Cognome</label>
                <input type="text" id="cognome" class="form-control rounded-pill ps-4" placeholder="Inserisci il cognome" value="${utente.cognome || ''}" required>
              </div>
              <div class="col-md-6">
                <label for="nascita" class="form-label"><i class="bi bi-calendar me-1"></i> Data di nascita</label>
                <input type="date" class="form-control rounded-pill ps-4" id="nascita" value="${utente.data_nascita || ''}" >
              </div>
              <div class="col-md-6">
                <label for="citta" class="form-label"><i class="bi bi-building me-1"></i> Città</label>
                <input type="text" id="citta" class="form-control rounded-pill ps-4" placeholder="Città" value="${utente.citta || ''}" required>
              </div>
              <div class="col-md-12">
                <label class="form-label"><i class="bi bi-person-badge me-1"></i> Tipo Utente</label>
                <div class="d-flex gap-4">
                  <div class="form-check">
                    <input class="form-check-input" type="radio" name="tipo" id="normale" value="Normale" ${utente.tipo === 'Normale' ? 'checked' : ''}>
                    <label class="form-check-label" for="normale">Normale</label>
                  </div>
                  <div class="form-check">
                    <input class="form-check-input" type="radio" name="tipo" id="personalTrainer" value="Personal Trainer" ${utente.tipo === 'Personal Trainer' ? 'checked' : ''}>
                    <label class="form-check-label" for="personalTrainer">Personal Trainer</label>
                  </div>
                </div>
              </div>
              
              

                <div class="d-flex justify-content-between align-items-center mt-4">
                  <button id="btnDeleteAccount" type="button" class="btn btn-custom">🗑 Elimina Account</button>
                  <button type="submit" class="btn btn-custom px-4 py-2">💾 Salva Modifiche</button>
                </div>
              


            </div>  
          </form>
        </div><div class="col-md-12">
                <div id="confermaEliminazione" class="alert alert-warning d-flex flex-column align-items-start mb-3 d-none">
                  <p class="mb-2"><strong>Sei sicuro di voler eliminare il tuo account?</strong><br>Questa azione è irreversibile.</p>
                  <div>
                    <button id="confirmDelete" class="btn btn-danger btn-sm me-2">Conferma</button>
                    <button id="cancelDelete" class="btn btn-secondary btn-sm">Annulla</button>
                  </div>
                </div></div>
      </div>

      <div class="tab-pane fade" id="esercizi" role="tabpanel">
        <button id="btnAddEs" class="btn btn-custom mb-3">➕ Aggiungi Esercizio</button>
        <form id="esForm" class="bg-dark p-3 rounded mb-4 d-none">
          <div id="rowsContainer"></div>
          <button type="submit" class="btn btn-custom mt-3">Salva Esercizi</button>
          
        </form>
        <div id="logEsercizi" class="row"></div>
      </div>

      <div class="tab-pane fade" id="corsi" role="tabpanel">
        <h5 class="mt-3">Playlist Corsi Salvati</h5>
        <div class="row mb-4" id="savedCourses"></div>
        <h5 class="mt-3">Playlist Schede Salvate</h5>
        <div class="row" id="savedSchede"></div>
      </div>
    </div>

    <div id="messaggi-agg-mod-el" class="toast-container position-fixed top-0 start-50 translate-middle-x p-3">
    <div id="notificaToast" class="toast align-items-center text-white bg-success border-0" data-bs-delay="3000" role="alert" aria-live="assertive" aria-atomic="true">
      <div class="d-flex">
        <div class="toast-body" id="toastMessaggio">
          Operazione completata con successo.
        </div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Chiudi"></button>
      </div>
    </div>
  </div>
  </main>
  
  `;
}


/**
 * Inizializza la pagina del profilo con dati e funzionalità interattive
 * @param {Object} user - Dati dell'utente
 * @param {Function} onUpdate - Callback per aggiornare i dati del profilo
 * @param {Array} eserciziUtente - Lista esercizi associati all'utente
 */
export function inizializzaProfilo(user = {}, onUpdate, eserciziUtente) {
  const utente = new ClasseUtente(user);  // Istanza dell'utente

  // Mostra l’età e il tipo di profilo
  document.getElementById('etaProfilo').textContent = utente.calcolaEta();
  document.getElementById('tipoProfilo').textContent = utente.tipoFormattato;

  // Callback per aggiornare gli esercizi
  const aggiornaEserciziUtente = (nuoviEsercizi) => {
    eserciziUtente = nuoviEsercizi;

  };
  renderEsercizi_utente(eserciziUtente, aggiornaEserciziUtente);// Rendering iniziale degli esercizi e dei preferiti
  renderSavedItems();  // Mostra corsi/schede preferite

  // Restituisce gli esercizi non ancora selezionati dall’utente
  async function getEserciziDisponibili(eserciziUtente) {
    const tuttiEsercizi = await Api.getEsercizi();
    const idsUtente = new Set(eserciziUtente.map(e => e.id_esercizio));
    return tuttiEsercizi.filter(e => !idsUtente.has(e.id_esercizio));
  }






  // Inizializza tabs Bootstrap
  const triggerTabList = Array.from(document.querySelectorAll('#profileTabs button[data-bs-toggle="tab"]'));
  triggerTabList.forEach(triggerEl => {
    const tabTrigger = new bootstrap.Tab(triggerEl);
    triggerEl.addEventListener('click', () => tabTrigger.show());
  });

  // Salvataggio modifiche dati personali
  const datiForm = document.getElementById('datiForm');
  if (datiForm && typeof onUpdate === 'function') {
    datiForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Sanifica e aggiorna dati utente
      utente.nome = sanitizeInput(document.getElementById('nome').value.trim());
      utente.cognome = sanitizeInput(document.getElementById('cognome').value.trim());
      utente.citta = sanitizeInput(document.getElementById('citta').value.trim());
      utente.data_nascita = document.getElementById('nascita').value;

      // Determina tipo utente
      const tipoSelezionato = document.querySelector('input[name="tipo"]:checked');
      if (tipoSelezionato) {
        utente.tipo_utente = tipoSelezionato.value === 'Personal Trainer'
          ? 'personal_trainer'
          : 'normale';
      } else {
        // Mantiene il valore esistente se non è stata fatta alcuna selezione
        utente.tipo_utente = user.tipo_utente || 'normale';
      }


      // Validazione: controlla se la data è nel futuro
      if (utente.data_nascita) {
        const oggi = new Date();
        const nascita = new Date(utente.data_nascita);

        if (nascita > oggi) {
          Messaggio.mostraNotifica('La data di nascita non può essere nel futuro.', 'danger');
          return;
        }
      }

      await onUpdate(utente.formattaPerAggiornamento());
      // Aggiorna i valori visualizzati
      document.getElementById('etaProfilo').textContent = utente.calcolaEta();
      document.getElementById('tipoProfilo').textContent = utente.tipoFormattato;

      Messaggio.mostraNotifica('Dati aggiornati con successo!', 'success');
    });
  }

  // Gestione esercizi

  const btnAddEs = document.getElementById('btnAddEs');
  const rowsContainer = document.getElementById('rowsContainer');
  const esForm = document.getElementById('esForm');

  // Aggiunge dinamicamente una riga di input esercizio
  async function addRow(eserciziUtenteAggiornati) {
    const eserciziDisponibiliAggiornati = await getEserciziDisponibili(eserciziUtenteAggiornati);
    if (eserciziDisponibiliAggiornati.length === 0) {

      return;
    }

    const div = document.createElement('div');
    div.className = 'row mb-2';

    // Costruzione HTML della riga
    const opzioni = eserciziDisponibiliAggiornati.map(ex => `<option value="${ex.id_esercizio}">${ex.nome}</option>`).join('');
    div.innerHTML = `
    <div class=" col-md-3 mb-2">
      <select class="form-select" required>
        <option value="">Seleziona esercizio</option>
        ${opzioni}
      </select>
    </div>
    <div class="col-md-2 mb-2">
      <input type="number" class="form-control" placeholder="Peso (kg)" min="0" name="peso" required>
    </div>
    <div class="col-md-2 mb-2">
      <input type="number" class="form-control" placeholder="Ripetizioni" min="1" name="ripetizioni" required>
    </div>
    <div class="col-md-3 mb-2">
      <input type="number" class="form-control" placeholder="Serie" min="1" name="serie" required>
    </div>
    <div class="col-md-2 mb-2">
      <input type="number" class="form-control" placeholder="Recupero (sec)" min="0" name="pausa" required>
    </div>
  `;

    rowsContainer.appendChild(div);
  }




  // Listener bottone "Aggiungi esercizio"
  btnAddEs.addEventListener('click', async () => {
    try {
      const aggiornati = await Api.getEserciziUtente();
      const eserciziDisponibiliAggiornati = await getEserciziDisponibili(aggiornati);

      if (eserciziDisponibiliAggiornati.length === 0) {
        Messaggio.mostraNotifica("Non ci sono più esercizi disponibili da aggiungere", "info");
        return;
      }

      // Se ci sono esercizi disponibili, apri la card
      esForm.classList.remove('d-none');
      rowsContainer.innerHTML = '';
      await addRow(aggiornati);
      aggiungiBottoneChiudi();
    } catch (err) {
      Messaggio.mostraNotifica("Errore nel caricamento degli esercizi", "danger");
      console.error(err);
    }
  });

  // Invio form nuovo esercizio
  esForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nuovi = [];
    // Estrai valori da ciascuna riga
    rowsContainer.querySelectorAll('.row').forEach(row => {
      const select = row.querySelector('select');
      const peso = row.querySelector('input[name="peso"]');
      const ripetizioni = row.querySelector('input[name="ripetizioni"]');
      const serie = row.querySelector('input[name="serie"]');
      const pausa = row.querySelector('input[name="pausa"]');

      // Valida input prima di aggiungere
      if (select.value && peso.value >= 0 && ripetizioni.value >= 1 && serie.value >= 1 && pausa.value >= 0) {
        nuovi.push({
          id_esercizio: parseInt(select.value),
          peso: parseFloat(peso.value),
          ripetizioni: parseInt(ripetizioni.value, 10),
          serie: parseInt(serie.value, 10),
          pausa: parseInt(pausa.value, 10),
        });
      }
    });




    try {
      for (let esercizio of nuovi) { // Invio al backend per ogni nuovo esercizio

        await Api.aggiungiEsercizioUtente(esercizio.id_esercizio, esercizio.peso, esercizio.ripetizioni, esercizio.serie, esercizio.pausa);
      }
      // Aggiorna vista
      const aggiornati = await Api.getEserciziUtente();
      renderEsercizi_utente(aggiornati, aggiornaEserciziUtente);
      aggiornaEserciziUtente(aggiornati);
      rowsContainer.innerHTML = '';
      await addRow(aggiornati);
      esForm.classList.add('d-none');
    } catch (err) {
      Messaggio.mostraNotifica('Errore inserimento esercizio', 'danger');
      console.error(err);
    }
  });



  // Logout
  const btnLogout = document.getElementById('btnLogout');

  if (btnLogout) {
    console.log("Inizializzo il pulsante di logout");
    btnLogout.addEventListener('click', () => {
      const event = new CustomEvent('richiestaLogout');
      document.dispatchEvent(event);
    });
  }

}




/**
 * Mostra gli esercizi utente nel DOM, con bottoni modifica/elimina
 * @param {Array} esercizi - Lista esercizi utente
 * @param {Function} onAggiornaEserciziUtente - Callback per aggiornamento
 */
export function renderEsercizi_utente(esercizi = [], onAggiornaEserciziUtente = () => { }) {
  const logEsercizi = document.getElementById('logEsercizi');
  if (!logEsercizi) return;

  logEsercizi.innerHTML = '';

  esercizi.forEach((exercise) => {
    const col = document.createElement('div');
    col.className = 'col-12 mb-2';
    col.innerHTML = `
  <div class="card border-start border-4 border-success shadow-sm mb-3">
    <div class="card-body p-3">
      <div class="d-flex justify-content-between align-items-center">
        <h5 class="mb-0">${exercise.nome}</h5>
        <div class="btn-group btn-group-sm">
          <button class="btn btn-outline-primary btn-modifica" data-id="${exercise.id_esercizio_utente}" title="Modifica">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-outline-danger btn-elimina" data-id="${exercise.id_esercizio_utente}" title="Elimina">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      </div>
      <ul class="list-inline mt-2 mb-0 small">
        <li class="list-inline-item"><i class="bi bi-dash-lg"></i> Peso: <strong>${exercise.peso} kg</strong></li>
        <li class="list-inline-item"><i class="bi bi-repeat"></i> Ripetizioni: <strong>${exercise.ripetizioni}</strong></li>
        <li class="list-inline-item"><i class="bi bi-clock"></i> Recupero: <strong>${exercise.pausa} sec</strong></li>
      </ul>
    </div>
  </div>
`;
    logEsercizi.appendChild(col);
  });

  // Eventi per Elimina
  document.querySelectorAll('.btn-elimina').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id;
      try {
        await Api.eliminaEsercizioUtente(id);
        Messaggio.mostraNotifica('Esercizio eliminato', 'danger');
        const aggiornati = await Api.getEserciziUtente();
        onAggiornaEserciziUtente(aggiornati);
        renderEsercizi_utente(aggiornati, onAggiornaEserciziUtente);


      } catch (err) {
        Messaggio.mostraNotifica('Errore eliminazione', 'danger');
        console.error(err);
      }
    });
  });

  // Eventi per Modifica
  document.querySelectorAll('.btn-modifica').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id;
      const esercizio = esercizi.find(e => e.id_esercizio_utente == id);
      if (!esercizio) return;

      const esForm = document.getElementById('esForm');
      const rowsContainer = document.getElementById('rowsContainer');

      // Pulisci prima il contenuto
      rowsContainer.innerHTML = '';
      // Mostra il form e popola i dati...
      esForm.classList.remove('d-none');

      // Usa la funzione comune per aggiungere il bottone "Chiudi"
      aggiungiBottoneChiudi();

      const div = document.createElement('div');
      div.className = 'row mb-2';
      div.innerHTML = `
      <div class="col-md-3 mb-2">
        <label class="form-label">Esercizio</label>
        <input type="text" class="form-control" value="${esercizio.nome}" readonly disabled>
      </div>
      <div class="col-md-2 mb-2">
        <label class="form-label">Peso (kg)</label>
        <input type="number" class="form-control input-peso" value="${esercizio.peso}" required>
      </div>
      <div class="col-md-2 mb-2">
        <label class="form-label">Ripetizioni</label>
        <input type="number" class="form-control input-ripetizioni" value="${esercizio.ripetizioni}" required>
      </div>
      <div class="col-md-2 mb-2">
        <label class="form-label">Serie</label>
        <input type="number" class="form-control input-serie" value="${esercizio.serie || 1}" required>
      </div>
      <div class="col-md-3 mb-2">
        <label class="form-label">Recupero (sec)</label>
        <input type="number" class="form-control input-pausa" value="${esercizio.pausa}" required>
      </div>
    `;
      rowsContainer.appendChild(div);

      // Gestisci il submit del form
      esForm.onsubmit = async (e) => {
        e.preventDefault();
        const peso = div.querySelector('.input-peso');
        const ripetizioni = div.querySelector('.input-ripetizioni');
        const serie = div.querySelector('.input-serie');
        const pausa = div.querySelector('.input-pausa');

        try {
          await Api.modificaEsercizioUtente(
            esercizio.id_esercizio_utente,
            parseFloat(peso.value),
            parseInt(ripetizioni.value),
            parseInt(serie.value),
            parseInt(pausa.value)
          );
          esForm.classList.add('d-none');
          const aggiornati = await Api.getEserciziUtente();
          renderEsercizi_utente(aggiornati, onAggiornaEserciziUtente);
        } catch (err) {
          Messaggio.mostraNotifica('Errore aggiornamento', 'danger');
          console.error(err);
        }
      };
    });
  });
}



/**
 * Carica e mostra i corsi e le schede salvate dall'utente
 */
async function renderSavedItems() {
  const savedCoursesContainer = document.getElementById('savedCourses');
  const savedSchedeContainer = document.getElementById('savedSchede');


  // Se l'utente non è autenticato o i contenitori mancano, esce
  if (!savedCoursesContainer || !savedSchedeContainer) return;

  try {
    // Recupera corsi e schede preferiti
    const corsiRaw = await Api.getCorsiPreferiti();
    const schedeRaw = await Api.getSchedePreferite();

    const corsi = corsiRaw.map(corso => new StrutturaCorso({ // Corsi
      id_corso: corso.id_corso,
      nome: corso.nome,
      descrizione: corso.descrizione,
      giorno: corso.giorno,
      ora_inizio: corso.ora_inizio,
      ora_fine: corso.ora_fine,
      citta: corso.citta,
      nome_palestra: corso.nome_palestra,
      url_foto: corso.url_foto,
      personal_trainer: corso.personal_trainer,
      nome_account: corso.nome_trainer // Assumendo che il campo sia nome_trainer
    }));
    // Processa le schede raw usando il costruttore di StrutturaScheda
    const schedeMap = new Map();

    schedeRaw.forEach(row => {
      if (!schedeMap.has(row.id_scheda)) {
        // Usa il costruttore di StrutturaScheda per creare l'oggetto
        schedeMap.set(row.id_scheda, new StrutturaScheda({
          id_scheda: row.id_scheda,
          titolo: row.titolo,
          personal_trainer: row.nome_trainer || 'Sconosciuto',
          nome_account_trainer: row.nome_trainer || 'Sconosciuto',
          esercizi: []
        }));
      }

      const scheda = schedeMap.get(row.id_scheda);
      let esercizio = scheda.esercizi.find(e => e.nome === row.nome_esercizio);

      if (!esercizio) {
        esercizio = {
          nome: row.nome_esercizio,
          ripetizioni: row.ripetizione,
          serie: row.serie,
          recupero: row.pausa,
          muscoli: [row.muscolo]
        };
        scheda.esercizi.push(esercizio);
      } else if (row.muscolo && !esercizio.muscoli.includes(row.muscolo)) {
        esercizio.muscoli.push(row.muscolo);
      }
    });

    const schedeOggetti = Array.from(schedeMap.values());

    // Pulisci i container
    savedCoursesContainer.innerHTML = '';
    savedSchedeContainer.innerHTML = '';

    // Mostra messaggio se non ci sono elementi
    if (corsi.length === 0) {
      savedCoursesContainer.innerHTML = '<p class="text-white">Nessun corso salvato.</p>';
    }

    if (schedeOggetti.length === 0) {
      savedSchedeContainer.innerHTML = '<p class="text-white">Nessuna scheda salvata.</p>';
    }
    // Popola corsi preferiti
    corsi.forEach(corso => {
      const cardHTML = corso.generaCardPreferitiHTML();
      savedCoursesContainer.insertAdjacentHTML('beforeend', cardHTML);
    });


    schedeOggetti.forEach(scheda => {
      const cardHTML = scheda.generaCardPreferitiHTML();
      savedSchedeContainer.insertAdjacentHTML('beforeend', cardHTML);
    });



    // Gestore click per rimozione corso
    savedCoursesContainer.querySelectorAll('.remove-corso').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id_corso = btn.dataset.id;
        try {
          await Api.removeCorsoPreferito(id_corso);
          Messaggio.mostraNotifica("Corso rimosso dai preferiti", "success");
          renderSavedItems(); // Ricarica la lista
        } catch (err) {
          Messaggio.mostraNotifica("Errore durante la rimozione del corso", "danger");
          console.error(err);
        }
      });
    });

    // Gestore click per rimozione scheda
    savedSchedeContainer.querySelectorAll('.remove-scheda').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id_scheda = btn.dataset.id;
        try {
          await Api.removeSchedaPreferita(id_scheda);
          Messaggio.mostraNotifica("Scheda rimossa dai preferiti", "success");
          renderSavedItems(); // Ricarica la lista
        } catch (err) {
          Messaggio.mostraNotifica("Errore durante la rimozione della scheda", "danger");
          console.error(err);
        }
      });
    });

  } catch (err) {
    console.error("Errore nel recupero dei dati preferiti:", err);
    Messaggio.mostraNotifica("Errore nel caricamento dei corsi/schede preferiti", "danger");
  }
}


/**
 * Inizializza la logica per la cancellazione dell'account, mostrando un box di conferma
 * e gestendo le azioni di conferma o annullamento.
 *
 * @param {Function} onDelete - Funzione asincrona da chiamare quando l'utente conferma l'eliminazione dell'account.
 */
export function inizializzaDeleteAccount(onDelete) {
  const btnDelete = document.getElementById('btnDeleteAccount');
  const confermaBox = document.getElementById('confermaEliminazione');
  const confirmBtn = document.getElementById('confirmDelete');
  const cancelBtn = document.getElementById('cancelDelete');

  // Se uno degli elementi è mancante, esce senza fare nulla
  if (!btnDelete || !confermaBox || !confirmBtn || !cancelBtn) return;

   // Mostra il box di conferma quando si clicca su "Elimina account"
  btnDelete.addEventListener('click', () => {
    confermaBox.classList.remove('d-none');
  });

  // Nasconde il box di conferma se si clicca su "Annulla"
  cancelBtn.addEventListener('click', (e) => {
    e.preventDefault();
    confermaBox.classList.add('d-none');
  });

  // Se si conferma, chiama la funzione `onDelete` e mostra un messaggio di successo o errore
  confirmBtn.addEventListener('click', async () => {
    try {
      await onDelete();
      confermaBox.innerHTML = `<div class="text-success">✅ Account eliminato con successo. Reindirizzamento...</div>`;
    } catch (err) {
      confermaBox.innerHTML = `<div class="text-danger">❌ Errore durante l'eliminazione dell'account.</div>`;
      console.error(err);
    }
  });
}

/**
 * Aggiunge un pulsante "Chiudi" al form degli esercizi+.
 * Quando cliccato, il pulsante nasconde il form e svuota il contenitore delle righe.
 */
function aggiungiBottoneChiudi() {
  const esForm = document.getElementById('esForm');
  const rowsContainer = document.getElementById('rowsContainer');

  // Evita di aggiungere il pulsante se è già presente
  const existingCloseBtn = esForm.querySelector('.btn-chiudi-personalizzato');
  if (existingCloseBtn) return; // Se già esiste, esci

  const closeBtn = document.createElement('button'); // Crea il nuovo pulsante "Chiudi"
  closeBtn.className = 'btn btn-secondary btn-sm float-end btn-chiudi-personalizzato';
  closeBtn.textContent = 'Chiudi';

  // Aggiunge il comportamento al click: nasconde il form e svuota le righe
  closeBtn.addEventListener('click', () => {
    esForm.classList.add('d-none');
    rowsContainer.innerHTML = '';
  });
  
  esForm.appendChild(closeBtn);// Aggiunge il pulsante al form
}