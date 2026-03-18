'use strict';
import Api from '../api.js'; // Importa modulo API per interazioni con backend
import { sanitizeInput,decodeHTMLEntities } from './utils/pulizia.js';  // Funzione per pulire input utente 
import Messaggio from './utils/messaggi.js'; // Modulo per mostrare notifiche all’utente (success, warning, danger)
import StrutturaCorso from './utils/classe_corso.js';  // Classe che rappresenta la struttura di un corso con metodi associati

// Funzione che restituisce solo l'HTML della pagina corsi
export function createCorsi() {
  return `
  <main class="container mt-5 pt-5">
    <div class="row align-items-center mb-4 main-header">
      <div class="col-md-6">
        <h1 class="fw-bold mb-3">Corsi Allenamento</h1>
      </div>
      <div class="col-md-6 text-end">
        <!-- Pulsante per aprire il modal di aggiunta corso solo se l'utente è un personal trainer-->
        <button id="aggiungiCorsoBtn" class="btn btn-custom" data-bs-toggle="modal" data-bs-target="#aggiungiCorsoModal">
          + Aggiungi Corso
        </button>
      </div>
    </div>
    <!-- Sezione ricerca con input e filtro avanzato -->
    <div class="mb-4">
      <div class="input-group">
        <input type="text" id="searchInput" class="form-control" placeholder="Cerca corso o trainer...">
        <!-- Pulsante per mostrare/nascondere il filtro avanzato -->
        <button class="btn btn-outline-secondary" type="button" data-bs-toggle="collapse" data-bs-target="#filtroAvanzato" aria-expanded="false" aria-controls="filtroAvanzato">
          <i class="bi bi-funnel"></i>
        </button>
      </div>

      <!-- Sezione filtri avanzati -->
      <div class="collapse mt-3" id="filtroAvanzato">
        <div class="card card-body bg-dark text-white">
          <div class="row">
            <!-- Filtro per giorno -->
            <div class="col-md-3 mb-3">
              <label class="form-label">Giorno</label>
              <select id="filtroGiorno" class="form-select bg-secondary text-white border-dark">
                <option value="">Tutti i giorni</option>
                <option value="lunedì">Lunedì</option>
                <option value="martedì">Martedì</option>
                <option value="mercoledì">Mercoledì</option>
                <option value="giovedì">Giovedì</option>
                <option value="venerdì">Venerdì</option>
                <option value="sabato">Sabato</option>
                <option value="domenica">Domenica</option>
              </select>
            </div>

            <!-- Filtro per fascia oraria -->
            <div class="col-md-3 mb-3">
              <label class="form-label">Orario</label>
              <select id="filtroOrario" class="form-select bg-secondary text-white border-dark">
                <option value="">Qualsiasi orario</option>
                <option value="mattina">Mattina (prima delle 12:00)</option>
                <option value="pomeriggio">Pomeriggio (12:00 - 18:00)</option>
                <option value="sera">Sera (dopo le 18:00)</option>
              </select>
            </div>

            <!-- Filtro per città -->
            <div class="col-md-3 mb-3">
              <label class="form-label">Città</label>
              <input type="text" id="filtroCitta" class="form-control bg-secondary text-white border-dark" placeholder="es. Torino">
            </div>

            <!-- Filtro per palestra -->
            <div class="col-md-3 mb-3">
              <label class="form-label">Palestra</label>
              <input type="text" id="filtroPalestra" class="form-control bg-secondary text-white border-dark" placeholder="es. PalaFitness">
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- Contenitore dei corsi (verranno inseriti dinamicamente con JS) -->
    <div class="row row-cols-1 row-cols-md-2 g-4" id="corsiContainer"></div>
  </main>
  <!-- Modal per aggiungere un nuovo corso -->
  <div class="modal fade" id="aggiungiCorsoModal" tabindex="-1" aria-labelledby="aggiungiCorsoModalLabel" >
    <div class="modal-dialog modal-lg">
      <form class="modal-content text-dark" id="corsoForm" enctype="multipart/form-data">
        <div class="modal-header">
          <h5 class="modal-title" id="aggiungiCorsoModalLabel">Nuovo Corso</h5>
          <!-- Pulsante chiusura modal -->
          <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body">
          <!-- Campo nome corso -->
          <div class="mb-3">
            <label for="nomeCorso" class="form-label">Nome Corso</label>
            <input type="text" class="form-control" id="nomeCorso" required placeholder="Nome Corso" />
          </div>
          <!-- Campo descrizione -->
          <div class="mb-3">
            <label for="descrizioneCorso" class="form-label">Descrizione</label>
            <textarea class="form-control" id="descrizioneCorso" rows="3" required placeholder="Descrizione"></textarea>
          </div>
          <!-- Giorni selezionabili (checkbox) -->
          <div class="mb-3 text-white">
            <label class="form-label d-block">Giorno/i del Corso</label>
            <div class="form-check form-check-inline">
              <input class="form-check-input" type="checkbox" id="giornoLunedi" value="Lunedì" name="giorniCorso[]">
              <label class="form-check-label" for="giornoLunedi">Lunedì</label>
            </div>
            <div class="form-check form-check-inline">
              <input class="form-check-input" type="checkbox" id="giornoMartedi" value="Martedì" name="giorniCorso[]">
              <label class="form-check-label" for="giornoMartedi">Martedì</label>
            </div>
            <div class="form-check form-check-inline">
              <input class="form-check-input" type="checkbox" id="giornoMercoledi" value="Mercoledì" name="giorniCorso[]">
              <label class="form-check-label" for="giornoMercoledi">Mercoledì</label>
            </div>
            <div class="form-check form-check-inline">
              <input class="form-check-input" type="checkbox" id="giornoGiovedi" value="Giovedì" name="giorniCorso[]">
              <label class="form-check-label" for="giornoGiovedi">Giovedì</label>
            </div>
            <div class="form-check form-check-inline">
              <input class="form-check-input" type="checkbox" id="giornoVenerdi" value="Venerdì" name="giorniCorso[]">
              <label class="form-check-label" for="giornoVenerdi">Venerdì</label>
            </div>
            <div class="form-check form-check-inline">
              <input class="form-check-input" type="checkbox" id="giornoSabato" value="Sabato" name="giorniCorso[]">
              <label class="form-check-label" for="giornoSabato">Sabato</label>
            </div>
            <div class="form-check form-check-inline">
              <input class="form-check-input" type="checkbox" id="giornoDomenica" value="Domenica" name="giorniCorso[]">
              <label class="form-check-label" for="giornoDomenica">Domenica</label>
            </div>
          </div>
          <!-- Orari del corso -->
          <div class="mb-3">
            <label for="oraInizioCorso" class="form-label">Ora di Inizio</label>
            <input type="time" id="oraInizioCorso" class="form-control" required>
          </div>
          <div class="mb-3">
            <label for="oraFineCorso" class="form-label">Ora di Fine</label>
            <input type="time" id="oraFineCorso" class="form-control" required>
          </div>
          <!-- Città e palestra -->
          <div class="mb-3">
            <label for="cittaCorso" class="form-label">Città</label>
            <input type="text" id="cittaCorso" class="form-control" placeholder="Nome Città" required>
          </div>

          <div class="mb-3">
            <label for="nomePalestraCorso" class="form-label">Nome Palestra</label>
            <input type="text" id="nomePalestraCorso" class="form-control" placeholder="Nome Palestra" required>
          </div>
          <!-- Immagine del corso -->
          <div class="mb-3">
            <label for="immagineCorso" class="form-label">Immagine del Corso</label>
            <input type="file" class="form-control" id="immagineCorso" accept="image/*" required />
          </div>
        </div>
        
        <div class="modal-footer">
          <button type="submit" class="btn btn-custom">Aggiungi Corso</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal per modificare un corso esistente -->
  <div class="modal fade" id="modificaCorsoModal" tabindex="-1" aria-labelledby="modificaCorsoModalLabel" >
    <div class="modal-dialog modal-lg">
      <form class="modal-content text-dark" id="modificaCorsoForm" enctype="multipart/form-data">
        <div class="modal-header">
          <h5 class="modal-title" id="modificaCorsoModalLabel">Modifica Corso</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>

        <div class="modal-body">
          <!-- ID nascosto per identificare il corso -->
          <input type="hidden" id="modificaCorsoId" />

          <!-- Nome, descrizione, giorni (checkbox), orari, città, palestra -->
          <!-- Immagine opzionale -->
          <div class="mb-3">
            <label for="modificaNomeCorso" class="form-label">Nome Corso</label>
            <input type="text" class="form-control" id="modificaNomeCorso" required />
          </div>
          <div class="mb-3">
            <label for="modificaDescrizioneCorso" class="form-label">Descrizione</label>
            <textarea class="form-control" id="modificaDescrizioneCorso" rows="3" required></textarea>
          </div>
          <div id="modificaGiorniCorso" class="d-flex flex-wrap gap-2 text-white">
            <div><input type="checkbox" name="modificaGiorniCorso[]" value="Lunedì" id="modifica-lun"> <label for="modifica-lun">Lunedì</label></div>
            <div><input type="checkbox" name="modificaGiorniCorso[]" value="Martedì" id="modifica-mar"> <label for="modifica-mar">Martedì</label></div>
            <div><input type="checkbox" name="modificaGiorniCorso[]" value="Mercoledì" id="modifica-mer"> <label for="modifica-mer">Mercoledì</label></div>
            <div><input type="checkbox" name="modificaGiorniCorso[]" value="Giovedì" id="modifica-gio"> <label for="modifica-gio">Giovedì</label></div>
            <div><input type="checkbox" name="modificaGiorniCorso[]" value="Venerdì" id="modifica-ven"> <label for="modifica-ven">Venerdì</label></div>
            <div><input type="checkbox" name="modificaGiorniCorso[]" value="Sabato" id="modifica-sab"> <label for="modifica-sab">Sabato</label></div>
            <div><input type="checkbox" name="modificaGiorniCorso[]" value="Domenica" id="modifica-dom"> <label for="modifica-dom">Domenica</label></div>
          </div>

          <div class="mb-3">
            <label for="modificaOraInizioCorso" class="form-label">Ora di Inizio</label>
            <input type="time" id="modificaOraInizioCorso" class="form-control" required>
          </div>
          <div class="mb-3">
            <label for="modificaOraFineCorso" class="form-label">Ora di Fine</label>
            <input type="time" id="modificaOraFineCorso" class="form-control" required>
          </div>
          <div class="mb-3">
            <label for="modificaCittaCorso" class="form-label">Città</label>
            <input type="text" id="modificaCittaCorso" class="form-control"  required>
          </div>

          <div class="mb-3">
            <label for="modificaNomePalestraCorso" class="form-label">Nome Palestra</label>
            <input type="text" id="modificaNomePalestraCorso" class="form-control"  required>
          </div>
          
          <div class="mb-3">
            <label for="modificaImmagineCorso" class="form-label">Immagine del Corso (opzionale)</label>
            <input type="file" class="form-control" id="modificaImmagineCorso" accept="image/*" />
          </div>
        </div>
        <div class="modal-footer d-flex justify-content-between">
          <!-- Pulsante per eliminare il corso -->
          <button type="button" id="btnEliminaCorso" class="btn btn-danger">Elimina Corso</button>
          <!-- Pulsante per salvare modifiche -->
          <button type="submit" class="btn btn-custom">Salva Modifiche</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Toast per mostrare messaggi di successo -->
  <div id="messaggio-agg-mod-el" class="toast-container position-fixed top-0 start-50 translate-middle-x p-3" >
    <div id="notificaToast" class="toast align-items-center text-white bg-success border-0" data-bs-delay="3000" role="alert" aria-live="assertive" aria-atomic="true">
      <div class="d-flex">
        <!-- Testo del messaggio -->
        <div class="toast-body" id="toastMessaggio">
          Operazione completata con successo.
        </div>
        <!-- Pulsante per chiudere il toast -->
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Chiudi"></button>
      </div>
    </div>
  </div>
  `;
}



/**
 * Inizializza la gestione dei corsi con rendering, gestione preferiti, aggiunta, modifica e filtri.
 * @param {Object} user - Utente corrente, contiene almeno la proprietà email
 * @param {Function} onPreferito - Callback chiamata al click sul preferito
 * @param {Function} onAggiorna - Callback chiamata ad aggiornamento corsi
 * @param {boolean} isAutenticato - Indica se l'utente è autenticato
 * @returns {Object} - Funzioni per aggiornare corsi internamente
 */
export function inizializzaGestioneCorsi(user, onPreferito, onAggiorna, isAutenticato) {
  // Array interno che conterrà sempre l’ultima versione della lista corsi
  let corsi = [];
  const callbackPreferito = onPreferito;




  /**
   * Mostra la lista dei corsi nel container dedicato.
   * Se la lista è vuota mostra un messaggio "Nessun corso trovato".
   * @param {Array} listaCorsi - Array di corsi da mostrare
   * @param {boolean} isAutenticato - Indica se l'utente è autenticato (per mostrare o meno elementi protetti)
   */
  function mostraCorsi(listaCorsi, isAutenticato = false) {
    // usa la callback salvata
    const container = document.getElementById('corsiContainer');
    if (!container) return console.error("Contenitore corsi non trovato");

    container.innerHTML = '';
    if (listaCorsi.length === 0) {
      container.innerHTML = `<div class="col-12 text-center text-white mt-5">Nessun corso trovato.</div>`;
      return;
    }
    // Inserisce il markup HTML di ogni corso
    listaCorsi.forEach((corso, index) => {
      container.insertAdjacentHTML('beforeend', corso.generaCardHTML(index, isAutenticato, user.email));
    });
    // Aggiunge evento click ai pulsanti "preferito" di ogni card
    container.querySelectorAll('.favorite-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();// Previene la propagazione per evitare eventi indesiderati
        const idCorso = btn.dataset.idCorso;

        if (!idCorso) return;

        if (typeof callbackPreferito === 'function') {
          try {
            const result = await callbackPreferito(idCorso);
            Messaggio.mostraNotifica('Aggiunto ai preferiti con successo!', 'success');

          } catch (err) {
            Messaggio.mostraNotifica('Impossibile aggiungere ai preferiti: ' + err.message, 'danger');
          }
        }
      });
    });
    onAggiorna();// Chiama callback di aggiornamento dopo aver mostrato i corsi
  }

  //  Gestione form “Aggiungi Corso” 
  const form = document.getElementById('corsoForm');
  if (form) {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      // Recupera e "sanitizza" i valori dal form
      const nome = sanitizeInput(document.getElementById('nomeCorso').value.trim());
      const descrizione = sanitizeInput(document.getElementById('descrizioneCorso').value.trim());
      const giorno = sanitizeInput(
        Array.from(document.querySelectorAll('input[name="giorniCorso[]"]:checked'))
          .map(el => el.value)
          .join(', ')
      );

      const oraInizio = document.getElementById('oraInizioCorso').value;
      const oraFine = document.getElementById('oraFineCorso').value;

      const nomePalestra = sanitizeInput(document.getElementById('nomePalestraCorso').value.trim());
      const citta = sanitizeInput(document.getElementById('cittaCorso').value.trim());
      const immagineFile = document.getElementById('immagineCorso').files[0];
      const personalTrainer = user.email;





      // Crea una nuova istanza di StrutturaCorso con i dati del form
      const nuovoCorso = new StrutturaCorso({
        nome,
        descrizione,
        giorno,
        ora_inizio: oraInizio,
        ora_fine: oraFine,
        citta,
        nome_palestra: nomePalestra,
        personal_trainer: personalTrainer
      });
      // Valida i dati del corso
      const validazione = nuovoCorso.isValid();

      if (!immagineFile) {
        Messaggio.mostraNotifica("L'immagine del corso è obbligatoria", 'warning');
        return;
      }

      if (!validazione.valido) {
        // Mostra tutti gli errori di validazione concatenati
        const messaggioErrore = validazione.errori.join('\n');
        Messaggio.mostraNotifica(messaggioErrore, 'warning');
        return;
      }
      // Prepara i dati da inviare come FormData includento l'immagine
      const formData = nuovoCorso.toFormData(immagineFile);

      try {
        // Aggiunge il corso al server tramite API
        await Api.addCorso(formData);

        // Dopo l'inserimento aggiorna la lista corsi locale
        const nuovaLista = await Api.getCorsi();
        corsi = nuovaLista.map(c => new StrutturaCorso({
          ...c,
          id_corso: Number(c.id_corso)
        }));
        mostraCorsi(corsi, isAutenticato);
        Messaggio.mostraNotifica('Corso creato con successo!', 'success');

        // Resetta il form e chiude il modal
        form.reset();
        const modal = bootstrap.Modal.getInstance(document.getElementById('aggiungiCorsoModal'));
        modal.hide();
      } catch (err) {
        console.error("Errore nell'aggiunta del corso:", err);
        Messaggio.mostraNotifica('Errore durante il salvataggio: ' + err.message, 'danger');
      }
    });
  }

  //  Filtraggio (search)
  const searchInput = document.getElementById('searchInput');
  const filtroGiorno = document.getElementById('filtroGiorno');
  const filtroOrario = document.getElementById('filtroOrario');
  const filtroCitta = document.getElementById('filtroCitta');
  const filtroPalestra = document.getElementById('filtroPalestra');


  /**
  * Aggiorna la lista dei corsi filtrandoli in base ai valori dei filtri
  */
  function aggiornaListaFiltrata() {
    const filtri = {
      term: searchInput?.value.trim() || '',
      giorno: filtroGiorno?.value || '',
      orario: filtroOrario?.value || '',
      citta: filtroCitta?.value.trim() || '',
      palestra: filtroPalestra?.value.trim() || ''
    };

    // Applica i filtri usando il metodo statico di StrutturaCorso
    const corsiFiltrati = StrutturaCorso.applicaFiltri(corsi, filtri);
    mostraCorsi(corsiFiltrati, isAutenticato);
  }

  // Aggiunge event listener a tutti i campi filtro per aggiornare la lista al cambiamento
  [searchInput, filtroGiorno, filtroOrario, filtroCitta, filtroPalestra].forEach(input => {
    input?.addEventListener('input', aggiornaListaFiltrata);
  });


  // Rimuove il focus dall'ultimo elemento quando un modal si chiude
  ['aggiungiCorsoModal', 'modificaCorsoModal'].forEach(modalId => {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.addEventListener('hidden.bs.modal', () => {
        document.activeElement.blur();
      });
    }
  });

  // Ritorna un oggetto per poter aggiornare i corsi dall'esterno
  return {
    aggiornaCorsi: listaNuoviCorsi => {
      corsi = listaNuoviCorsi.map(c => new StrutturaCorso({
        ...c,
        id_corso: Number(c.id_corso)
      }));
      mostraCorsi(corsi, isAutenticato);
      if (typeof onAggiorna === 'function') {
        onAggiorna();
      }
    },
    _getCorsiInterni: () => corsi // Metodo interno per accedere alla lista corsi
  };
}



/**
 * Inizializza la gestione della modifica e cancellazione corsi.
 * Gestisce l'apertura del modal, il caricamento dati nel form e le azioni di update/delete.
 * @param {Function} getCorsiAttuali - Funzione che ritorna la lista corsi corrente
 * @param {Function} aggiornaVisualizzazione - Funzione che aggiorna la visualizzazione dopo modifiche
 */
export function inizializzaModifica(getCorsiAttuali, aggiornaVisualizzazione) {
  const modalEl = document.getElementById('modificaCorsoModal');
  const modificaForm = document.getElementById('modificaCorsoForm');
  const btnElimina = document.getElementById('btnEliminaCorso');
  const container = document.getElementById('corsiContainer');

  if (!container || !modalEl || !modificaForm || !btnElimina) {
    return console.error('Elementi necessari per modifica corso non trovati');
  }

  // Quando si clicca sull'icona (matita) di una card, apre il modal con i dati precompilati
  container.addEventListener('click', e => {
    const editBtn = e.target.closest('.edit-btn');
    if (!editBtn) return;

    const card = e.target.closest('.col[data-id]');
    if (!card) return;

    const id = Number(card.dataset.id);
    const listaCorsi = getCorsiAttuali();
    const corso = listaCorsi.find(c => Number(c.id_corso) === id);

    if (!corso) {
      console.error("Corso non trovato", id);
      alert("Errore: il corso non esiste più.");
      return;
    }

    // Precompilo il form di modifica con i dati correnti
    document.getElementById('modificaCorsoId').value = corso.id_corso;
    document.getElementById('modificaNomeCorso').value = decodeHTMLEntities(corso.nome);
    document.getElementById('modificaDescrizioneCorso').value = decodeHTMLEntities(corso.descrizione);

    // Reset checkbox giorni e seleziona solo quelli del corso
    document.querySelectorAll('input[name="modificaGiorniCorso[]"]').forEach(checkbox => {
      checkbox.checked = false;
    });

    // Seleziona i giorni del corso
    if (corso.giorno) {
      // Dividi i giorni e puliscili (rimuovi spazi, vai a lowercase)
      const giorniCorso = corso.giorno
        .split(',')
        .map(g => g.trim().toLowerCase());

      // Seleziona tutte le checkbox
      document.querySelectorAll('input[name="modificaGiorniCorso[]"]').forEach(checkbox => {
        // Verifica se il giorno è presente nella lista del corso
        if (giorniCorso.includes(checkbox.value.toLowerCase())) {
          checkbox.checked = true;
        }
      });
    }

    document.getElementById('modificaOraInizioCorso').value = corso.ora_inizio;
    document.getElementById('modificaOraFineCorso').value = corso.ora_fine;
    document.getElementById('modificaCittaCorso').value = decodeHTMLEntities(corso.citta);
    document.getElementById('modificaNomePalestraCorso').value = decodeHTMLEntities(corso.nome_palestra);
    document.getElementById('modificaImmagineCorso').value = '';
    // Mostra il modal bootstrap
    new bootstrap.Modal(modalEl).show();
  });

  // Submit del form di modifica
  modificaForm.addEventListener('submit', async e => {
    e.preventDefault();
    const id = document.getElementById('modificaCorsoId').value;
    const nome = sanitizeInput(document.getElementById('modificaNomeCorso').value.trim());
    const descrizione = sanitizeInput(document.getElementById('modificaDescrizioneCorso').value.trim());
    const giorno = sanitizeInput(
      Array.from(document.querySelectorAll('input[name="modificaGiorniCorso[]"]:checked'))
        .map(el => el.value)
        .join(', ')
    );


    const oraInizio = document.getElementById('modificaOraInizioCorso').value;
    const oraFine = document.getElementById('modificaOraFineCorso').value;
    const citta = sanitizeInput(document.getElementById('modificaCittaCorso').value.trim());
    const nomePalestra = sanitizeInput(document.getElementById('modificaNomePalestraCorso').value.trim());
    const immagineFile = document.getElementById('modificaImmagineCorso').files[0];

    // Recupera il corso originale 
    const listaCorsi = getCorsiAttuali();
    const corsoOriginale = listaCorsi.find(c => Number(c.id_corso) === Number(id));

    if (!corsoOriginale) {
      Messaggio.mostraNotifica('Corso non trovato', 'danger');
      return;
    }
    // Crea una nuova istanza per validare i dati modificati
    const corsoModificato = new StrutturaCorso({
      id_corso: id,
      nome,
      descrizione,
      giorno,
      ora_inizio: oraInizio,
      ora_fine: oraFine,
      citta,
      nome_palestra: nomePalestra
      , personal_trainer: corsoOriginale.personal_trainer


    });
    // Valida i dati
    const validazione = corsoModificato.isValid();

    if (!validazione.valido) {
      const messaggioErrore = validazione.errori.join('\n');
      Messaggio.mostraNotifica(messaggioErrore, 'warning');
      return;
    }
    // Prepara dati per invio
    const formData = corsoModificato.toFormData(immagineFile);

    try {
      // Invia aggiornamento tramite API
      await Api.updateCorso(id, formData);
      // Recupera la lista aggiornata e aggiorna la visualizzazione
      const nuovaLista = await Api.getCorsi();
      aggiornaVisualizzazione(nuovaLista);
      // Chiude il modal e notifica
      bootstrap.Modal.getInstance(modalEl).hide();
      Messaggio.mostraNotifica('Modifiche salvate con successo!', 'info');
    } catch (err) {
      Messaggio.mostraNotifica('Errore durante la modifica: ' + err.message, 'danger');
    }
  });

  // Click su “Elimina Corso”
  btnElimina.addEventListener('click', async () => {

    const id = document.getElementById('modificaCorsoId').value;

    try {
      // Cancella il corso tramite API
      await Api.deleteCorso(id);
      const nuovaLista = await Api.getCorsi();
      aggiornaVisualizzazione(nuovaLista);// Aggiorna la lista corsi
      bootstrap.Modal.getInstance(modalEl).hide();
      Messaggio.mostraNotifica('Corso eliminato!', 'warning');
    } catch (err) {

      Messaggio.mostraNotifica('Errore durante l\'eliminazione: ' + err.message, 'danger');
    }
  });

  // Rimuove il focus quando il modal viene chiuso
  modalEl.addEventListener('hidden.bs.modal', () => {
    document.activeElement.blur();
  });
}
