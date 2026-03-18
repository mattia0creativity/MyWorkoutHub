'use strict';

/**
 * Crea e restituisce il markup HTML della pagina Home.
 * @returns {string} - Template HTML della homepage
 */
export function createHome() {
  return `
  <div class="page-container">
    <div class="hero d-flex flex-column justify-content-center align-items-center text-center">
      <!-- Titolo principale della homepage -->
      <h1 class="fw-bold display-3">MyWorkoutHub</h1>
      <p class="lead fs-4 mt-3">Dove la forza incontra la passione</p>
      <div class="mt-4 d-flex flex-column flex-md-row justify-content-center gap-3">
        <!-- Collegamento alla pagina di registrazione -->
        <a href="#" data-page="registro" class="btn btn-primary btn-lg">Registrati Ora</a>
        <!-- Scroll a sezione card -->
        <a href="#features" class="btn btn-secondary btn-lg">Scopri di Più</a>
      </div>
    </div>

    <section id="features" class="py-5 bg-dark text-white">
      <div class="container text-center">
        <h2 class="mb-4">Perché scegliere MyWorkoutHub?</h2>
        <div class="row g-4">
          <div class="col-md-4">
            <article class="card bg-secondary text-white p-4 h-100 shadow-sm">
              <i class="bi bi-check-circle-fill display-4 mb-3 text-success"></i>
              <h5 class="card-title">Esercizi Personalizzati</h5>
              <p class="card-text">Trova gli esercizi perfetti per ogni gruppo muscolare, adatti al tuo livello. Inoltre poi tenere traccia dei tuoi dati per ogni esercizio</p>
            </article>
          </div>
          <div class="col-md-4">
            <article class="card bg-secondary text-white p-4 h-100 shadow-sm">
              <i class="bi bi-play-circle display-4 mb-3 text-info"></i>
              <h5 class="card-title">Corsi</h5>
              <p class="card-text">Segui i corsi proposti da personal trainer esperti in ogni disciplina.</p>
            </article>
          </div>
          <div class="col-md-4">
            <article class="card bg-secondary text-white p-4 h-100 shadow-sm">
              <i class="bi bi-calendar-check display-4 mb-3 text-success"></i>
              <h5 class="card-title">Schede di Allenamento</h5>
              <p class="card-text">Visualizza le Schede di Allenamento proposte dai nostri personal trainer esperti.</p>
            </article>
          </div>
        </div>
      </div>
    </section>
    </div>
  `;
}
