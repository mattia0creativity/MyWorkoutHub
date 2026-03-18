'use strict';
// Importa l'API per le chiamate al backend e la classe MappaMuscoli per la mappatura dei muscoli
import Api from '../api.js';
import MappaMuscoli from './utils/classe_muscoli.js';


/**
 * Crea e restituisce il markup HTML della pagina "Esercizi".
 * Mostra due SVG interattivi (fronte/posteriore).
 *
 * @returns {string} - Template HTML della pagina esercizi
 */
export function createEsercizi() {
  return `
<main class="container my-5 pt-5">
  <h1 class="text-center fw-bold">Seleziona un muscolo</h1>
  <p class="text-center text-white mb-5">Clicca su un muscolo per visualizzare gli esercizi correlati.</p>

  <div class="d-flex justify-content-center flex-wrap gap-4">
    <div class="text-center">
      <object id="svgMuscoli" type="image/svg+xml" data="../svg/file.svg" class="svg-miniatura shadow-sm" title="Anteriore"></object>
    </div>

    <div class="text-center">
      <object id="svgSchiena" type="image/svg+xml" data="../svg/file_schiena.svg" class="svg-miniatura shadow-sm" title="Posteriore"></object>
    </div>
  </div>

  <div class="card-suggerimento mx-auto">
    <h4>💡 Suggerimento:</h4>
    <p>Seleziona un muscolo per visualizzare i relativi esercizi. Gli esercizi saranno caricati dinamicamente al momento del click.</p>
  </div>
</main>
<div id="risultati-esercizi" class="mt-5 d-none">
  <h2 class="text-white mb-4">Esercizi per il muscolo: <span id="nome-muscolo"></span></h2>
  <div id="elenco-esercizi" class="row g-4"></div>
</div>



  `;
}


/**
 * Inizializza gli eventi sugli elementi SVG della pagina.
 * Gestisce hover, click e animazione sui path degli SVG.
 */
export function inizializzaGestioneSvg() {
  // Seleziona gli elementi SVG dal DOM
  const svgMuscoli = document.getElementById("svgMuscoli");
  const svgSchiena = document.getElementById("svgSchiena");
  // Elenco degli ID SVG frontali (muscoli anteriori)
  const muscoliFrontali = [
    "bicipite_destro", "bicipite_sinistro", "tricipite_destro", "tricipite_sinistro",
    "avambraccio_destro", "avambraccio_sinistro", "deltoide_anteriore_destra", "deltoide_anteriore_sinistra",
    "pettorale_basso_destra", "pettorale_basso_sinistra", "pettorale_medio_sinistra", "pettorale_medio_destra",
    "pettorale_alto_sinistra", "pettorale_alto_destra", "addome_alto", "addome_basso",
    "addome_obliquo_sinistro", "addome_obliquo_destro", "quadricipite_destro", "quadricipite_sinistro",
    "adduttore_destro", "adduttore_sinistro", "abduttore_destro", "abduttore_sinistro",
    "polpaccio_destro", "polpaccio_sinistro"
  ];
  // Elenco degli ID SVG posteriori (muscoli posteriori)
  const muscoliSchiena = [
    "trapezio_superiore", "trapezio_centrale", "grandorsale_destro", "grandorsale_sinistro",
    "romboide_destro", "romboide_sinistro", "deltoide_posteriore_destro", "deltoide_posteriore_sinistro",
    "tricipite_destro", "tricipite_sinistro", "avambraccio_destro", "avambraccio_sinistro",
    "gluteo", "femorale_destro", "femorale_sinistro", "polpaccio_destro", "polpaccio_sinistro",
    "adduttore_destro", "adduttore_sinistro", "abduttore_destro", "abduttore_sinistro"
  ];
  // Inizializza gli SVG se presenti nel DOM
  if (svgMuscoli) gestisciSvg(svgMuscoli, muscoliFrontali);
  if (svgSchiena) gestisciSvg(svgSchiena, muscoliSchiena);
}

/**
 * Gestisce l'interazione con un elemento SVG.
 * - Cambia colore al passaggio del mouse
 * - Reagisce al click caricando gli esercizi corrispondenti
 *
 * @param {HTMLElement} svgObject - L'elemento <object> che contiene l'SVG
 * @param {string[]} muscoli - Lista di ID dei muscoli da rendere interattivi
 */
function gestisciSvg(svgObject, muscoli) {
  // Aspetta che l’Svg sia completamente caricato
  svgObject.addEventListener("load", () => {
    const svgDoc = svgObject.contentDocument;
    // Itera su tutti gli ID forniti
    muscoli.forEach(id => {
      const path = svgDoc.getElementById(id);

      // Salta gli ID non trovati nell’Sv
      if (!path) {
        console.warn("ID non trovato nel SVG:", id);
        return;
      }

      // Imposta stili base
      path.style.fill = "transparent";
      path.style.cursor = "pointer";
      path.style.transition = "fill 0.3s ease";

      // Evidenzia il muscolo quando il mouse ci passa sopra
      path.addEventListener("mouseenter", () => {
        path.style.fill = "rgba(255, 165, 0, 0.5)";
      });

      // Ripristina il colore originale al mouseleave
      path.addEventListener("mouseleave", () => {
        path.style.fill = "transparent";
      });

      // Al click, recupera gli esercizi e li mostra
      path.addEventListener("click", async () => {



        try {
          const eserciziFiltrati = await Api.getEsercizi(id); // Recupera esercizi per il muscolo cliccato
          renderEsercizi(eserciziFiltrati, id); // Mostra gli esercizi

          // Scrolla  alla sezione esercizi
          const sezione = document.getElementById("risultati-esercizi");
          if (sezione) sezione.scrollIntoView({ behavior: "smooth" });

        } catch (err) {
          console.error('Errore nel caricamento esercizi:', err.message);
        }
      });




    });
  });
}



/**
 * Mostra gli esercizi filtrati per un muscolo specifico.
 * Pulisce eventuali dati precedenti e aggiorna il DOM.
 *
 * @param {Array} esercizi - Array di oggetti esercizio
 * @param {string} [muscolo] - ID del muscolo selezionato
 */
export function renderEsercizi(esercizi, muscolo) {
  // Seleziona gli elementi principali
  const sezione = document.getElementById("risultati-esercizi");
  const contenitore = document.getElementById("elenco-esercizi");
  const intestazione = document.getElementById("nome-muscolo");
  // Se nessun muscolo è stato selezionato, nasconde la sezione
  if (!muscolo) {
    sezione.classList.add("d-none");
    intestazione.textContent = "Nessun muscolo selezionato";
    contenitore.innerHTML = "";
    return;
  }

  // Ottiene il nome leggibile del muscolo
  const nomePulito = MappaMuscoli.getNomePulito(muscolo);
  intestazione.textContent = nomePulito;

  // Svuota il contenitore e mostra la sezione
  contenitore.innerHTML = "";
  sezione.classList.remove("d-none");
  // Se non ci sono esercizi, mostra un messaggio
  if (esercizi.length === 0) {
    contenitore.innerHTML = `<p class="text-white">Nessun esercizio trovato per questo muscolo.</p>`;
    return;
  }

  // Crea una card per ogni esercizio e lo aggiunge al DOM
  esercizi.forEach(es => {
    // Recupera i muscoli allenati e li converte in formato leggibile
    const muscoliArray = es.muscoli ? es.muscoli.split(',') : [];
    const muscoliNomi = MappaMuscoli.toReadableString(muscoliArray); 

    const card = document.createElement("div");
    card.className = "col-md-6 col-lg-4";

    card.innerHTML = `
    <div class="card h-100 shadow">
      <video controls width="100%" muted>
        <source src="/foto/${es.url_foto || 'placeholder.mp4'}" type="video/mp4">
        Il tuo browser non supporta il video.
      </video>
      <div class="card-body">
        <h5 class="card-title">${es.nome}</h5>
        <p class="card-text">${es.descrizione || 'Nessuna descrizione disponibile.'}</p>
        <span class="badge bg-secondary">Muscoli allenati: ${muscoliNomi}</span>
      </div>
    </div>
    `;
    // Aggiunge la card al contenitore
    contenitore.appendChild(card);
  });

}

