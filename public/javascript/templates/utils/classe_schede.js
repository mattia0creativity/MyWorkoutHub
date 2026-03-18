// Importiamo le funzioni utili per la rappresentazione dei muscoli
import MappaMuscoli from './classe_muscoli.js';

/**
 * Classe che rappresenta la struttura di una scheda di allenamento.
 * Fornisce metodi per generare l'interfaccia utente e applicare filtri.
 *
 * @class StrutturaScheda
 */
export default class StrutturaScheda {
    /**
     * Crea un'istanza della classe StrutturaScheda.
     * @constructor
     * @param {Object} options - Oggetto contenente le proprietà della scheda
     * @param {number} options.id_scheda - ID unico della scheda
     * @param {string} options.titolo - Titolo della scheda
     * @param {string} options.personal_trainer - Email del personal trainer
     * @param {string} [options.nome_account_trainer] - Nome dell'account del trainer
     * @param {Array<Object>} options.esercizi - Lista degli esercizi nella scheda
     */
    constructor({
        id_scheda,
        titolo,
        personal_trainer,
        nome_account_trainer,
        esercizi = []
    }) {
        this.id_scheda = id_scheda;
        this.titolo = titolo;
        this.personal_trainer = personal_trainer;
        this.nome_account_trainer = nome_account_trainer || '';
        this.esercizi = esercizi;
    }

    /**
     * Genera l'HTML per la card della scheda
     * @param {number} index - Indice nella lista
     * @param {boolean} isAutenticato - Utente autenticato
     * @param {string} userEmail - Email dell'utente
     * @returns {string} HTML generato
     */
    generaCardHTML(index, isAutenticato, userEmail) {
        const isBlurred = !isAutenticato && index >= 2;
        const isTrainerProprietario = this.personal_trainer === userEmail;

        // Overlay  (solo per utenti non autenticati oltre le prime 2 schede)
        const overlay = isBlurred ? `
            <div class="overlay-accesso">
                <p>Effettua il login per visualizzare tutte le schede</p>
                <a href="#" data-page="accesso" class="btn btn-light btn-sm mt-2">Accedi</a>
            </div>
            ` : '';

        // Bottone di modifica visibile solo al proprietario della scheda
        const bottoneModifica = isTrainerProprietario ? `
            <button class="btn btn-modifica btn-outline-warning btn-sm edit-btn" 
                    title="Modifica" data-id="${this.id_scheda}">
                <i class="bi bi-pencil"></i>
            </button>
            ` : '';

        // Costruzione dinamica delle righe della tabella degli esercizi
        let eserciziHTML = '';
        this.esercizi.forEach(es => {
            const muscoliUnici = MappaMuscoli.toReadableList(es.muscoli || []);
            eserciziHTML += `
            <tr>
            <td>${es.nome_esercizio}</td>
            <td><div class="scroll-muscoli">${muscoliUnici.join(', ')}</div></td>
            <td>${es.ripetizione}</td>
            <td>${es.serie}</td>
            <td>${es.pausa}</td>
            </tr>`;
        });

        // Template HTML completo della card
        return `
        <div class="col-12 mb-4">
            <div class="position-relative">
                <div class="card h-100 shadow-sm ${isBlurred ? 'blurred' : ''}">
                <div class="card-body">
                <h5 class="card-title">${this.titolo}</h5>
                <div class="table-responsive">
                    <table class="table table-sm table-bordered">
                    <thead>
                        <tr>
                        <th>Esercizio</th>
                        <th>Muscoli</th>
                        <th>Ripetizioni</th>
                        <th>Serie</th>
                        <th>Recupero (sec)</th>
                        </tr>
                    </thead>
                    <tbody>${eserciziHTML}</tbody>
                    </table>
                </div>
                </div>
                <div class="card-footer d-flex justify-content-between align-items-center">
                <small>Creato da: <strong>${this.nome_account_trainer || 'Sconosciuto'}</strong></small>
                <div class="d-flex gap-2">
                    ${bottoneModifica}
                    <button class="btn btn-outline-danger btn-sm favorite-btn${isAutenticato ? '' : ' disabled'}"
                            title="Preferito" data-id-scheda="${this.id_scheda}">
                    <i class="bi bi-heart"></i>
                    </button>
                </div>
                </div>
            </div>
            ${overlay}
            </div>
        </div>`;
    }

    /**
     * Applica filtri alla lista di schede
     * @static
     * @param {Array<StrutturaScheda>} schede - Lista di schede
     * @param {Object} filtri - Criteri di filtraggio
     * @returns {Array<StrutturaScheda>} Schede filtrate
     */
    static applicaFiltri(schede, filtri) {
        const term = filtri.term?.toLowerCase() || '';

        return schede.filter(scheda => {
            const matchTitolo = scheda.titolo?.toLowerCase().includes(term);
            const matchTrainer = scheda.nome_account_trainer?.toLowerCase().includes(term);

            return matchTitolo || matchTrainer;
        });
    }


    /**
     * Genera l'HTML per la card della scheda nella sezione Preferiti
     * @returns {string} HTML generato
     */
    generaCardPreferitiHTML() {
        // Costruzione dinamica delle righe della tabella degli esercizi
        let eserciziHTML = '';
        if (this.esercizi && this.esercizi.length > 0) {
            eserciziHTML = this.esercizi.map(e => {
                const muscoliUnici = MappaMuscoli.toReadableList(e.muscoli || []);
                return `
                <tr>
                    <td>${e.nome}</td>
                    <td><div class="scroll-muscoli">${muscoliUnici.join(', ')}</div></td>
                    <td>${e.ripetizioni}</td>
                    <td>${e.serie}</td>
                    <td>${e.recupero}</td>
                </tr>`;
            }).join('');
        } else {
            eserciziHTML = `<tr><td colspan="5" class="text-center">Nessun esercizio disponibile</td></tr>`;
        }

        return `
        <div class="col-12 mb-4">
            <div class="position-relative">
                <div class="card h-100 shadow-sm bg-dark text-white">
                    <div class="card-body">
                        <h5 class="card-title">${this.titolo}</h5>
                        <div class="table-responsive">
                            <table class="table table-sm table-bordered">
                                <thead>
                                    <tr>
                                        <th>Esercizio</th>
                                        <th>Muscoli</th>
                                        <th>Ripetizioni</th>
                                        <th>Serie</th>
                                        <th>Recupero (sec)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${eserciziHTML}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div class="card-footer d-flex justify-content-between align-items-center">
                        <small>Creato da: <strong>${this.nome_account_trainer || 'Sconosciuto'}</strong></small>
                        <div class="d-flex gap-2">
                            <button class="btn btn-outline-danger btn-sm remove-scheda" data-id="${this.id_scheda}">Rimuovi</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>`;
    }

}



