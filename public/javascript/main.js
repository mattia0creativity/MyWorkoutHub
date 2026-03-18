'use strict';

import App from './app.js';
// Seleziona l'elemento della navbar dal DOM
const navbar = document.getElementById('navbar');

// Seleziona il contenitore principale dell'app dal DOM
const appContainer = document.getElementById('app');

// Crea una nuova istanza dell'app, passando navbar e contenitore principale
const app = new App(navbar, appContainer);


//------------ GESTIONE NAVBAR MOBILE ------------

// Aggiunge un event listener al bottone per aprire il menu mobile
document.getElementById("openMenuBtn").addEventListener("click", () => {
  // Mostra il menu mobile aggiungendo la classe 'show'
  document.getElementById("mobileMenu").classList.add("show");
});

// Aggiunge un event listener al bottone per chiudere il menu mobile
document.getElementById("closeMenuBtn").addEventListener("click", () => {
  // Nasconde il menu mobile rimuovendo la classe 'show'
  document.getElementById("mobileMenu").classList.remove("show");
});


