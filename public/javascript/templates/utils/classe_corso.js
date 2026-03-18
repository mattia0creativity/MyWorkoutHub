// Importiamo la funzioni utili per la sicurezza 


/**
 * Classe che rappresenta la struttura di un corso.
 * @class
 */
export default class StrutturaCorso {
  /**
   * Crea un'istanza della classe StrutturaCorso.
   * @constructor
   * @param {Object} options - Oggetto contenente le proprietà del corso
   * @param {number} options.id_corso - ID unico del corso
   * @param {string} options.nome - Nome del corso
   * @param {string} options.descrizione - Descrizione del corso
   * @param {string} options.giorno - Giorno/i in cui si tiene il corso
   * @param {string} options.ora_inizio - Orario di inizio 
   * @param {string} options.ora_fine - Orario di fine 
   * @param {string} options.citta - Città dove si tiene il corso
   * @param {string} options.nome_palestra - Nome della palestra
   * @param {string} options.url_foto - URL dell'immagine del corso
   * @param {string} options.personal_trainer - Email del personal trainer
   * @param {string} [options.nome_account] - Nome dell'account del trainer 
   */
  constructor({
    id_corso,
    nome,
    descrizione,
    giorno,
    ora_inizio,
    ora_fine,
    citta,
    nome_palestra,
    url_foto,
    personal_trainer,
    nome_account
  }) {
    this.id_corso = id_corso;
    this.nome = nome;
    this.descrizione = descrizione;
    this.giorno = giorno;
    this.ora_inizio = ora_inizio;
    this.ora_fine = ora_fine;
    this.citta = citta;
    this.nome_palestra = nome_palestra;
    this.url_foto = url_foto;
    this.personal_trainer = personal_trainer;
    this.nome_account = nome_account || '';
  }


  /**
 * Valida i dati del corso per verificare completezza e coerenza
 * @returns {Object} Oggetto con stato di validità ed eventuali errori
 * @property {boolean} valido - True se tutti i controlli passano
 * @property {Array<string>} errori - Lista di messaggi di errore
 */
  isValid() {
    const errori = [];

    // Verifica campi obbligatori
    const campiObbligatori = [
      { nome: 'nome', valore: this.nome },
      { nome: 'descrizione', valore: this.descrizione },
      { nome: 'ora_inizio', valore: this.ora_inizio },
      { nome: 'ora_fine', valore: this.ora_fine },
      { nome: 'città', valore: this.citta },
      { nome: 'palestra', valore: this.nome_palestra },
      { nome: 'giorni', valore: this.giorno }
    ];

    // Verifica che tutti i campi obbligatori siano presenti
    campiObbligatori.forEach(campo => {
      if (!campo.valore) {
        errori.push(`Il campo "${campo.nome}" è obbligatorio`);
      }
    });

    // Controllo che l'ora di inizio sia precedente a quella di fine
    if (this.ora_inizio && this.ora_fine) {
      const minutiInizio = this.convertiInMinuti(this.ora_inizio);
      const minutiFine = this.convertiInMinuti(this.ora_fine);

      if (minutiInizio >= minutiFine) {
        errori.push("L'orario di inizio deve essere precedente a quello di fine");
      }
    }

    return {
      valido: errori.length === 0,
      errori: errori
    };
  }


  /**
 * Converte un orario in formato HH:mm in minuti totali
 * @param {string} ora - Orario in formato HH:mm
 * @returns {number} Minuti totali dall'inizio della giornata
 */
  convertiInMinuti(ora) {
    const [ore, minuti] = ora.split(':').map(Number);
    return ore * 60 + minuti;
  }


  /**
  * Converte i dati del corso in un oggetto FormData per invio al server
  * @param {File} [immagineFile] - File immagine opzionale da inviare
  * @returns {FormData} Dati del corso pronti per l'invio
  */
  toFormData(immagineFile = null) {
    const formData = new FormData();
    formData.append('nome', this.nome);
    formData.append('descrizione', this.descrizione);
    formData.append('ora_inizio', this.ora_inizio);
    formData.append('ora_fine', this.ora_fine);
    formData.append('citta', this.citta);
    formData.append('nome_palestra', this.nome_palestra);
    formData.append('personal_trainer', this.personal_trainer);
    formData.append('giorno', this.giorno);

    if (immagineFile) {
      formData.append('immagine', immagineFile);
    }

    return formData;
  }



  /**
   * Applica filtri a una lista di corsi 
   * @param {Array<StrutturaCorso>} corsi - Lista di corsi da filtrare
   * @param {Object} filtri - Oggetto con criteri di filtraggio
   * @param {string} [filtri.term] - Testo per ricerca in nome o trainer
   * @param {string} [filtri.giorno] - Giorno specifico
   * @param {string} [filtri.orario] - Fascia oraria (mattina/pomeriggio/sera)
   * @param {string} [filtri.citta] - Città della palestra
   * @param {string} [filtri.palestra] - Nome della palestra
   * @returns {Array<StrutturaCorso>} Lista filtrata di corsi
   */
  static applicaFiltri(corsi, filtri) {
    const term = filtri.term?.toLowerCase() || '';
    const giorno = filtri.giorno?.toLowerCase() || '';
    const orarioFiltro = filtri.orario?.toLowerCase() || '';
    const citta = filtri.citta?.toLowerCase() || '';
    const palestra = filtri.palestra?.toLowerCase() || '';

    return corsi.filter(c => {
      // Filtra per nome corso o trainer
      const matchNomeCorso = c.nome?.toLowerCase().includes(term);
      const matchTrainer = c.nome_account?.toLowerCase().includes(term);

      // Filtra per giorno
      const matchGiorno = !giorno || c.giorno?.toLowerCase().includes(giorno);

      // Filtra per orario
      const oraInizioMin = c.convertiInMinuti(c.ora_inizio);
      let matchOrario = true;

      if (orarioFiltro === 'mattina') {
        matchOrario = oraInizioMin <= 12 * 60;
      } else if (orarioFiltro === 'pomeriggio') {
        matchOrario = oraInizioMin >= 12 * 60 && oraInizioMin <= 18 * 60;
      } else if (orarioFiltro === 'sera') {
        matchOrario = oraInizioMin > 18 * 60;
      }

      // Filtra per città
      const matchCitta = !citta || c.citta?.toLowerCase().includes(citta);

      // Filtra per palestra
      const matchPalestra = !palestra || c.nome_palestra?.toLowerCase().includes(palestra);

      // Tutti i filtri devono essere soddisfatti
      return (
        (matchNomeCorso || matchTrainer) &&
        matchGiorno &&
        matchOrario &&
        matchCitta &&
        matchPalestra
      );
    });
  }


  /**
 * Genera l'HTML per la card di un corso
 * @param {number} index - Posizione del corso nella list
 * @param {boolean} isAutenticato - Indica se l'utente è autenticato
 * @param {string} userEmail - Email dell'utente corrente
 * @returns {string} HTML della card del corso
 */
  generaCardHTML(index, isAutenticato, userEmail) {

    // Sanitizzazione input per prevenire XSS
    const nomeSafe = (this.nome);
    const descrizioneSafe = (this.descrizione);
    const giornoSafe = this.giorno ? (this.giorno) : '';
    const nomePalestraSafe = (this.nome_palestra);
    const cittaSafe = (this.citta);
    const oraInizioSafe = (this.ora_inizio);
    const oraFineSafe = (this.ora_fine);
    const personalTrainerNameSafe = (this.nome_account || 'N/A');

    const isBlurred = !isAutenticato && index >= 2;
    const isTrainerProprietario = this.personal_trainer === userEmail;
    // Overlay per utenti non autenticati
    const overlayEsterno = isBlurred ? `
      <div class="overlay-accesso">
        <p>Effettua il login per visualizzare tutti i corsi</p>
        <a href="#" data-page="accesso" class="btn btn-light btn-sm mt-2">Accedi</a>
      </div>
    ` : '';

    return `
      <div class="col" data-id="${this.id_corso}">
        <div class="position-relative">
          <div class="card h-100 shadow-sm ${isBlurred ? 'blurred' : ''}">
            <img src="/foto/${this.url_foto}" class="card-img-top corso-img object-fit-cover" alt="${nomeSafe}">
            <div class="card-body">
              <h5 class="card-title">${nomeSafe}</h5>
              <p class="card-text">${descrizioneSafe}</p>
              
              ${giornoSafe ? `
                <small class="text-white d-block mb-2">
                  <i class="bi bi-calendar me-1"></i><strong>Giorno:</strong> ${giornoSafe}
                </small>
              ` : ''}
              <span class="badge bg-secondary" title="Palestra">${nomePalestraSafe} - ${cittaSafe}</span>
              <div class="d-flex justify-content-between align-items-center">
                <small class="text-white d-flex align-items-center">
                  <span class="me-2"><i class="bi bi-person-circle"></i> ${personalTrainerNameSafe}</span> 
                  <span class="mx-2 text-secondary">|</span> 
                  <span>Ora: <strong>${oraInizioSafe} - ${oraFineSafe}</strong></span>
                </small>
                <div>
                  ${isTrainerProprietario ? `
                    <button class="btn btn-modifica btn-outline-warning btn-sm me-2 edit-btn" title="Modifica corso">
                      <i class="bi bi-pencil"></i>
                    </button>
                  ` : ''}
                  <button class="btn btn-outline-danger btn-sm favorite-btn" data-id-corso="${this.id_corso}" title="Aggiungi ai preferiti">
                    <i class="bi bi-heart"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
          ${overlayEsterno}
        </div>
      </div>`;
  }


  /**
     * Genera l'HTML per la card del corso nella sezione Preferiti
     * @returns {string} HTML generato
     */
  generaCardPreferitiHTML() {
    return `
        <div class="col-12 col-md-6 col-lg-4 mb-4">
          <div class="position-relative">
            <div class="card h-100 shadow-sm bg-dark text-white">
              <img src="/foto/${this.url_foto}" class="card-img-top corso-img object-fit-cover" alt="${this.nome}">
              <div class="card-body">
                <h5 class="card-title">${this.nome}</h5>
                <p class="card-text">${this.descrizione}</p>
                ${this.giorno ? `<small class="text-white d-block mb-2"><i class="bi bi-calendar me-1"></i><strong>Giorno:</strong> ${this.giorno}</small>` : ''}
                <span class="badge bg-secondary" title="Palestra">${this.nome_palestra} - ${this.citta}</span>
                <div class="d-flex justify-content-between align-items-center">
                  <small class="text-white d-flex align-items-center">
                    <span class="me-2"><i class="bi bi-person-circle"></i> ${this.nome_account || 'Sconosciuto'}</span>
                    <span class="mx-2 text-secondary">|</span>
                    <span>Ora: <strong>${this.ora_inizio} - ${this.ora_fine}</strong></span>
                  </small>
                  <div>
                    <button class="btn btn-outline-danger btn-sm remove-corso" data-id="${this.id_corso}">Rimuovi</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        `;
  }


}