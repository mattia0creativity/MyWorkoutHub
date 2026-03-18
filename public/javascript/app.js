import Api from './api.js'; // Importa il modulo API per le chiamate al backend
import page from 'https://unpkg.com/page/page.mjs'; // Libreria di routing

/**
 * Import di tutte le pagine html che andranno a riempire il main dinamico di index.html
 * con le relative funzioni javascript 
 */
import { createHome } from './templates/home.js';
import { createAccesso, inizializzaAccesso } from './templates/accesso.js';
import { createRegistro, inizializzaRegistro } from './templates/registro.js';
import { createEsercizi, inizializzaGestioneSvg, renderEsercizi as renderEserciziUI } from './templates/esercizi.js';
import { createCorsi, inizializzaGestioneCorsi, inizializzaModifica } from './templates/corsi.js';
import { createSchede, inizializzaGestioneSchede, mostraSchedeConEsercizi, mappaSchedeConEsercizi, modificaEliminaScheda } from './templates/schede.js';
import { createProfilo, inizializzaProfilo, inizializzaDeleteAccount, renderEsercizi_utente } from './templates/profilo.js';

// Gestione visibilità pulsanti in base alla pagina e se l'utente è loggato
import { updateAuthButtonsVisibility } from './templates/utils/navbar_mod.js';
import Messaggio from './templates/utils/messaggi.js'; // Sistema di notifiche
import ClasseUtente from './templates/utils/classe_utente.js'; // Classe utente


/**
 * Classe principale dell'applicazione che gestisce:
 * - Routing
 * - Autenticazione
 * - Rendering delle pagine
 * - Stato globale
 * @class
 */
class App {

  /**
   * Costruttore dell'applicazione
   * @param {HTMLElement} navbarElement - Elemento navbar
   * @param {HTMLElement} appElement - Elemento contenitore principale
   */
  constructor(navbarElement, appElement) {
    this.navbar = navbarElement;
    this.app = appElement;
    this.currentUser = null; // Utente corrente

    // Inizializzazione
    this.setupRoutes();  // Imposta routing pagine
    this.setupNavLinks();  // Imposta gestione click sui link di navigazione
    this.setupEventListeners(); // Evento per il logout

    this.startApp();   // Avvia app
  }

  /** Avvia l'applicazione */
  async startApp() {
    await this.checkAuthentication(); // Verifica stato autenticazione
    page();  // Avvia il router
  }

  /** Configura le route dell'applicazione */
  setupRoutes() {
    // Middleware globale: chiude il menu mobile ad ogni cambio pagina
    page((ctx, next) => {
      this.closeMenuMobile();
      next();
    });

    // Definizione delle route
    page('/', () => this.renderHome());
    page('/home', () => this.renderHome());
    page('/accesso', ctx => this.renderAccesso(ctx));
    page('/registro', () => this.renderRegistro());
    page('/esercizi', () => this.renderEsercizi());
    page('/corsi', () => this.renderCorsi());
    page('/schede', () => this.renderSchede());

    // Route protetta per il profilo
    page('/profilo', async () => {
      try {
        this.currentUser = await Api.checkAuth(); // Verifica autenticazione
      } catch {
        this.currentUser = null;
      }

      if (!this.currentUser) {  // se non loggato reindirizza al login con parametro di redirect
        page('/accesso?redirect=profilo');


      } else {
        this.renderProfilo();
      }
    });


    // Gestione route non trovate
    page('*', () => {
      this.app.innerHTML = '<h2>Pagina non trovata</h2>';
    });
  }

  /** Gestione dei click sui link di navigazione */
  setupNavLinks() {
    // Aggiunge un listener di evento 'click' al body del documento, per catturare tutti i click su link rilevanti
    document.body.addEventListener('click', (e) => {

      // Cerca l'elemento <a> più vicino all'elemento cliccato che abbia l'attributo data-page oppure un href che inizia con #
      const link = e.target.closest('a[data-page], a[href^="#"]');

      if (!link) return;// Se non è stato cliccato un link valido (come sopra), esci dalla funzione

      // Recupera il valore dell'attributo data-page, che indica la "pagina" a cui vogliamo navigare
      const pageName = link.getAttribute('data-page');
      const href = link.getAttribute('href');

      if (href && href.startsWith('#features')) {
        e.preventDefault();

        const target = document.querySelector(href);// Cerca l'elemento nella pagina corrispondente a quell'id
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });// Se esiste, fai uno scroll smooth fino a quell'elemento
        }
        return;// Esci dalla funzione per non fare ulteriori azioni
      }

      // Altrimenti vai alla pagina richiesta
      e.preventDefault();

      let path = '/home';// Imposta un path di default per la navigazione ("/home")
      switch (pageName) {
        case 'accesso': path = '/accesso'; break; // link a pagina di accesso
        case 'registro': path = '/registro'; break;  // link a pagina di registrazione
        case 'corsi': path = '/corsi'; break; // link a pagina corsi
        case 'schede': path = '/schede'; break;  // link a pagina schede
        case 'esercizi': path = '/esercizi'; break; // link a pagina esercizi
        // Se l'utente è autenticato, vai a /profilo, altrimenti vai ad accesso con redirect a profilo
        case 'profilo': path = this.currentUser ? '/profilo' : '/accesso?redirect=profilo'; break;
        default: path = '/home';
      }

      page(path);// Naviga alla pagina corrispondente usando il router page.js
    });
  }

  /** Verifica lo stato di autenticazione dell'utente */
  async checkAuthentication() {
    try {
      const userData = await Api.checkAuth();  //verifica se l'utente è autenticato
      this.currentUser = new ClasseUtente(userData); // Crea istanza utente

      // Salva i dati utente in sessionStorage
      sessionStorage.setItem('utente', JSON.stringify(userData));
    } catch (err) {
      this.currentUser = null;
      sessionStorage.removeItem('utente');// Rimuove eventuali dati utente dalla sessionStorage 
    } finally {
      updateAuthButtonsVisibility('home', this.currentUser); // Aggiorna 
    }
  }

  /** Configura gli event listener di logout */
  setupEventListeners() {
    // Gestione evento di logout personalizzato
    document.addEventListener('richiestaLogout', async () => {
      try {
        await Api.logout(); // api per il logout
        this.currentUser = null;
        sessionStorage.removeItem('utente');// Rimuove eventuali dati utente dalla sessionStorage 
        updateAuthButtonsVisibility('home', null);
        page('/home'); // Reindirizza alla hom
      } catch (err) {
        console.error("Errore durante il logout:", err);
      }
    });
  }

  /** Mostra/nascondi pulsanti admin in base al ruolo */
  toggleAdminButtons() {
    const isTrainer = this.currentUser && this.currentUser.tipo_utente === 'personal_trainer';

    // Gestione pulsante aggiunta corsi
    const aggiungiCorsoBtn = document.getElementById('aggiungiCorsoBtn');
    if (aggiungiCorsoBtn) {
      aggiungiCorsoBtn.style.display = isTrainer ? 'inline-block' : 'none';
    }
    // Gestione pulsante aggiunta schede
    const aggiungiSchedaBtn = document.getElementById('aggiungiSchedaBtn');
    if (aggiungiSchedaBtn) {
      aggiungiSchedaBtn.style.display = isTrainer ? 'inline-block' : 'none';
    }
    // Gestione pulsanti modifica
    const editButtons = document.querySelectorAll('.btn-modifica');
    editButtons.forEach(btn => {
      btn.style.display = isTrainer ? 'inline-block' : 'none';
    });
  }





  //------------------RENDERING PAGES------------------

  /** Renderizza la home page */
  async renderHome() {
    await this.transitionPage('/stylesheet/home.css', createHome, 'home');

    // Aggiorno il bottone specifico del contenuto di home
    const btn = document.querySelector('a[data-page="registro"].btn-primary');
    if (btn) {
      if (this.currentUser) {
        btn.textContent = 'Visita Profilo';
        btn.setAttribute('data-page', 'profilo');
        btn.href = '#profilo';
      }
    }
    window.scrollTo(0, 0);// Scrolla in alto
  }

  /** Renderizza la pagina di login */
  async renderAccesso(ctx) {
    await this.transitionPage('/stylesheet/accesso.css', createAccesso, 'accesso');

    // Timeout per garantire che il DOM sia pronto
    setTimeout(() => {
      // Estrae i parametri dalla query string, ad esempio ?redirect=profilo
      const params = new URLSearchParams(ctx.querystring);
      if (params.get('redirect') === 'profilo') { // Se è stato richiesto un redirect a 'profilo', mostra un messaggio avviso
        console.log("Redirect a profilo richiesto");
        Messaggio.mostraMessaggio("Per accedere al profilo, effettua il login!", "warning");
      }

      // Inizializza il form di login con una funzione callback che riceve email e password
      inizializzaAccesso(async ({ email, password }) => {
        try {

          await Api.login(email, password); // Tenta di effettuare il login chiamando l'API
          const userData = await Api.checkAuth(); // Se login OK, recupera i dati utente autenticato
          this.currentUser = new ClasseUtente(userData); // Crea un'istanza di ClasseUtente con i dati ricevuti
          sessionStorage.setItem('utente', JSON.stringify(this.currentUser)); // Memorizza l'utente nella sessionStorage

          updateAuthButtonsVisibility('profilo', this.currentUser); // Aggiorna visibilità pulsanti
          Messaggio.mostraMessaggio("Accesso effettuato con successo!", 'success');
          // Aspetta 2.5 secondi per far vedere il messaggio
          await new Promise(resolve => setTimeout(resolve, 2500));

          // Cambia pagina dopo il login
          page('/profilo');

          return this.currentUser;
        } catch (err) {
          console.error("Errore durante il login:", err);
          Messaggio.mostraMessaggio(err.message || "Errore durante il login", 'danger');
        }
      });
    }, 0);

    window.scrollTo(0, 0);// Scrolla in alto
  }




  /** Renderizza la pagina di registrazione */
  async renderRegistro() {
    await this.transitionPage('/stylesheet/registro.css', createRegistro, 'registro');

    setTimeout(() => {
      // Inizializzazione form di registrazione
      inizializzaRegistro(async ({ email, nome_account, password, confermaPassword, tipo_utente }) => {
        try {
          // Chiama l'API per registrare l'utente con i dati forniti
          await Api.register(email, nome_account, password, confermaPassword, tipo_utente);

          // Effettua login automatico dopo la registrazione
          await Api.login(email, password);
          const userData = await Api.checkAuth(); // Recupera i dati utente autenticato
          this.currentUser = new ClasseUtente(userData); // Crea un'istanza di ClasseUtente con i dati ricevuti
          sessionStorage.setItem('utente', JSON.stringify(this.currentUser));// Memorizza l'utente nella sessionStorage


          updateAuthButtonsVisibility('profilo', this.currentUser);// Aggiorna visibilità pulsanti
          Messaggio.mostraMessaggio("Registrazione completata!", 'success');

          // Aspetta 3.5 secondi prima di cambiare pagina
          await new Promise(resolve => setTimeout(resolve, 3500));
          page('/profilo');

          // Indica che è andato tutto bene
          return true;
        } catch (err) {
          console.error("Errore durante la registrazione:", err);
          Messaggio.mostraMessaggio(err.message || "Errore durante la registrazione", 'danger');
        }
      });
    }, 0);

    window.scrollTo(0, 0);// Scrolla in alto
  }


  /** Renderizza la pagina esercizi */
  async renderEsercizi(muscolo = null) {  // di default nessun muscolo selezionato
    await this.transitionPage('/stylesheet/esercizi.css', createEsercizi, 'esercizi');
    await this.waitForSvgLoad('#svgMuscoli', '#svgSchiena'); // Attende caricamento SVG
    inizializzaGestioneSvg(); // Inizializza interazioni SVG

    if (!muscolo) {
      renderEserciziUI([], null); // Render vuoto senza muscolo selezionato
      return;
    }

    try {
      // Caricamento esercizi per gruppo muscolare
      const esercizi = await Api.getEserciziPerMuscolo(muscolo);
      renderEserciziUI(esercizi, muscolo);
    } catch (err) {
      console.error("Errore nel recupero esercizi:", err);
      this.app.innerHTML += `<p class="error">Errore nel caricamento esercizi</p>`;
    }
  }

  /** Renderizza la pagina corsi */
  async renderCorsi() {

    await this.transitionPage('/stylesheet/corsi.css', createCorsi, 'corsi');

    try {
      const listaIniziale = await Api.getCorsi();


      const isAutenticato = this.currentUser !== null;
      const profilo = this.currentUser || {
        nome_account: 'Utente',
      };

      // Inizializzazione gestione corsi
      const gestione = inizializzaGestioneCorsi(profilo,
        this.aggiungiCorsoPreferito.bind(this),
        () => {
          this.toggleAdminButtons(); // Mostra/nascondi pulsanti admin in base al ruolo 
        }, isAutenticato
      );

      gestione.aggiornaCorsi(listaIniziale);

      // Configurazione funzionalità di modifica
      inizializzaModifica(
        () => gestione._getCorsiInterni(),
        nuovaLista => {
          gestione.aggiornaCorsi(nuovaLista);
        }
      );

      this.toggleAdminButtons(); // Mostra/nascondi pulsanti admin in base al ruolo 

    } catch (err) {
      console.error("Errore nel recupero corsi:", err);
      const gestione = inizializzaGestioneCorsi();
      gestione.aggiornaCorsi([]); // Mostra lista vuota in caso di errore
    }
  }

  /** Renderizza la pagina schede */
  async renderSchede() {
    await this.transitionPage('/stylesheet/schede.css', createSchede, 'schede');

    try {
      // Recupero dati iniziali
      const listaSchedeRaw = await Api.getSchedeConEsercizi();
      const listaSchedeMappate = mappaSchedeConEsercizi(listaSchedeRaw);
      const listaEsercizi = await Api.getEsercizi();//recupera la lista completa degli esercizi disponibili
      const isAutenticato = this.currentUser !== null;//verifica se l'utente è autenticato

      // Inizializzazione gestione schede
      inizializzaGestioneSchede(
        listaEsercizi,
        this.currentUser,
        Api.creaScheda,  // funzione API per creare una nuova scheda
        async () => { // Callback per aggiornamento UI dopo creazione scheda
          const newlistaSchedeRaw = await Api.getSchedeConEsercizi();
          const newlistaSchedeMappate = mappaSchedeConEsercizi(newlistaSchedeRaw);
          // Mostra le schede aggiornate, abilita opzioni, passa funzione per aggiungere schede preferite,
          mostraSchedeConEsercizi(newlistaSchedeMappate, true, this.aggiungiSchedaPreferita.bind(this), this.currentUser, isAutenticato);
          this.toggleAdminButtons();// Mostra/nascondi pulsanti admin in base al ruolo 
        }, this.aggiungiSchedaPreferita.bind(this) // funzione per aggiungere una scheda ai preferiti
      );

      // Visualizza la lista iniziale di schede con esercizi
      mostraSchedeConEsercizi(listaSchedeMappate, true, this.aggiungiSchedaPreferita.bind(this), this.currentUser, isAutenticato);

      // Inizializza le funzioni di modifica ed eliminazione delle schede con callback asincroni
      modificaEliminaScheda(
        async (idScheda, titolo, esercizi) => {
          await Api.modificaScheda(idScheda, titolo, esercizi);
        },
        async (idScheda) => {
          await Api.eliminaScheda(idScheda);
        },
        // Callback dopo la modifica: aggiorna la lista e mostra le schede rinnovate
        async () => {
          const newlistaSchedeRaw = await Api.getSchedeConEsercizi();
          const newlistaSchedeMappate = mappaSchedeConEsercizi(newlistaSchedeRaw);
          mostraSchedeConEsercizi(newlistaSchedeMappate, true, this.aggiungiSchedaPreferita.bind(this), this.currentUser, isAutenticato);
          this.toggleAdminButtons();// Mostra/nascondi pulsanti admin in base al ruolo 
        },
         // Callback dopo l'eliminazione: aggiorna la lista e mostra le schede rinnovate
        async () => {
          const newlistaSchedeRaw = await Api.getSchedeConEsercizi();
          const newlistaSchedeMappate = mappaSchedeConEsercizi(newlistaSchedeRaw);
          mostraSchedeConEsercizi(newlistaSchedeMappate, true, this.aggiungiSchedaPreferita.bind(this), this.currentUser, isAutenticato);
          this.toggleAdminButtons();// Mostra/nascondi pulsanti admin in base al ruolo 
        }
      );

      this.toggleAdminButtons();// Mostra/nascondi pulsanti admin in base al ruolo 
    } catch (err) {
      console.error("Errore nel recupero schede o esercizi:", err);
      inizializzaGestioneSchede();
    }
  }






/** Renderizza la pagina profilo */
  async renderProfilo() {
    try {
      const profilo = await Api.getProfilo();
      await this.transitionPage('/stylesheet/profilo.css', () => createProfilo(profilo), 'profilo');

      // Inizializzazione form modifica profilo
      // Passa la funzione API direttamente a inizializzaProfilo
      inizializzaProfilo(profilo, async (dati) => {
        try {
          const response = await Api.aggiornaProfilo(dati);
          setTimeout(() => {
            location.reload();
          }, 3500);
          // o aggiorna solo il profilo visivamente
        } catch (err) {
          alert(err.message || 'Errore durante l\'aggiornamento');
        }
      }, await Api.getEsercizi(), await Api.getEserciziUtente());

      // Inizializzazione eliminazione account
      inizializzaDeleteAccount(async () => {
        try {
          const res = await Api.deleteProfilo();
          this.currentUser = null;
          setTimeout(() => {
            page('/home');
          }, 3500);
        } catch (err) {
          console.error("Errore eliminazione account:", err);
        }
      });

    } catch (err) {
      console.error("Errore nel recupero profilo:", err);
    }


    try {
      // Caricamento esercizi personali dell'utente
      const esercizi = await Api.getEserciziUtente();
      renderEsercizi_utente(esercizi);
    } catch (err) {
      console.error("Errore nel caricamento esercizi:", err);
    }
  }





  //------------------ FUNZIONALITÀ UTENTE ------------------

  /** Aggiunge una scheda ai preferiti */
  async aggiungiSchedaPreferita(id_scheda) {

    const result = await Api.setSchedaPreferita(id_scheda);
    return result;
  }

    /** Aggiunge un corso ai preferiti */
  async aggiungiCorsoPreferito(id_corso) {

    const result = await Api.setCorsoPreferito(id_corso);
    return result;

  }


  //------------------ UTILITIES RENDERING ------------------

    /**
   * Gestisce la transizione tra pagine con:
   * - Animazione fade
   * - Caricamento CSS dedicato
   * - Aggiornamento UI
   */
  async transitionPage(cssPath, contentFn, pageId) {
    this.clearContent();                    // Avvia fade-out
    await this.waitForFadeOut();           // Aspetta che termini
    await this.loadCSS(cssPath);           // Carica il CSS
    this.app.innerHTML = contentFn();      // Imposta il nuovo HTML
    this.fadeIn();                         // Avvia fade-in
    updateAuthButtonsVisibility(pageId, this.currentUser);   // Aggiorna visibilità pulsanti
  }


   /** Attende il completamento dell'animazione fade-out */
  waitForFadeOut() {
    return new Promise(resolve => {
      const duration = 300; // Deve corrispondere alla transizione CSS
      setTimeout(resolve, duration); 
    });
  }

    /** Attende il caricamento degli elementi SVG */
  waitForSvgLoad(...selectors) {
    const promises = selectors.map(selector => {
      const obj = this.app.querySelector(selector);
      return new Promise(resolve => {
        if (!obj) return resolve();
        if (obj.contentDocument) return resolve(); // Già caricato
        obj.addEventListener('load', () => resolve()); // Attende caricamento
      });
    });
    return Promise.all(promises);
  }


   /** 
   * Carica dinamicamente un foglio di stile 
   * e rimuove i vecchi CSS delle pagine
   */
  loadCSS(href) {
    return new Promise(resolve => {
      const newLink = document.createElement('link');
      newLink.rel = 'stylesheet';
      newLink.href = href;

      newLink.onload = () => {
        // Pulizia CSS precedenti 
        const existingLinks = document.querySelectorAll('link[rel="stylesheet"]');
        existingLinks.forEach(link => {
          if (link !== newLink && link.href.includes('/stylesheet/') && !link.href.includes('base.css')) {
            link.remove();
          }
        });
        resolve();
      };

      document.head.appendChild(newLink); // Inserisce nel DOM
    });
  }

   /** Avvia l'animazione di uscita */
  clearContent() {
    this.app.classList.remove('loaded'); // Rimuove la classe per iniziare il fade-out
  }

   /** Avvia l'animazione di entrata */
  fadeIn() {
    requestAnimationFrame(() => {
      this.app.classList.add('loaded');
    });
  }

  /** Chiude il menu mobile (per responsive design) */
  closeMenuMobile() {
    const mobileMenu = document.getElementById('mobileMenu');
    if (mobileMenu && mobileMenu.classList.contains('show')) {
      mobileMenu.classList.remove('show');
    }
  }
}

export default App;
