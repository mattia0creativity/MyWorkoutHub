/**
 * Classe per la gestione della mappatura tra ID SVG e nomi leggibili dei muscoli.
 * Può essere usata sia nel rendering che nella logica di selezione.
 */
export default class MappaMuscoli {
    // Mappa gli ID degli elementi SVG ai nomi leggibili dei muscoli
    static get nomeMuscolo() {
        return {
            "bicipite_destro": "Bicipite",
            "bicipite_sinistro": "Bicipite",
            "tricipite_destro": "Tricipite",
            "tricipite_sinistro": "Tricipite",
            "avambraccio_destro": "Avambraccio",
            "avambraccio_sinistro": "Avambraccio",
            "deltoide_anteriore_destra": "Deltoide",
            "deltoide_anteriore_sinistra": "Deltoide",
            "pettorale_basso_destra": "Petto Basso",
            "pettorale_basso_sinistra": "Petto Basso",
            "pettorale_medio_sinistra": "Petto Medio",
            "pettorale_medio_destra": "Petto Medio",
            "pettorale_alto_sinistra": "Petto Alto",
            "pettorale_alto_destra": "Petto Alto",
            "addome_alto": "Addome Alto",
            "addome_basso": "Addome Basso",
            "addome_obliquo_sinistro": "Addome Obliquo",
            "addome_obliquo_destro": "Addome Obliquo",
            "quadricipite_destro": "Quadricipite",
            "quadricipite_sinistro": "Quadricipite",
            "adduttore_destro": "Adduttore",
            "adduttore_sinistro": "Adduttore",
            "abduttore_destro": "Abduttore",
            "abduttore_sinistro": "Abduttore",
            "trapezio_superiore": "Trapezio",
            "trapezio_centrale": "Trapezio",
            "grandorsale_destro": "Grandorsale",
            "grandorsale_sinistro": "Grandorsale",
            "romboide_destro": "Romboide",
            "romboide_sinistro": "Romboide",
            "deltoide_posteriore_destro": "Deltoide Posteriore",
            "deltoide_posteriore_sinistro": "Deltoide Posteriore",
            "gluteo": "Gluteo",
            "femorale_destro": "Femorale",
            "femorale_sinistro": "Femorale",
            "polpaccio_destro": "Polpaccio",
            "polpaccio_sinistro": "Polpaccio"

        }
    }
    


    /**
     * Dato un singolo ID muscolo, restituisce il nome leggibile
    * @param {string} idMuscolo - ID dell'elemento SVG
     * @returns {string|undefined}
     */
    static getNomePulito(idMuscolo) {
        return this.nomeMuscolo[idMuscolo];
    }

 /**
   * Converte un array di ID SVG in una lista di nomi leggibili senza duplicati
   * @param {string[]} muscoli - Lista di ID da convertire
   * @returns {string[]} - Muscoli puliti e unici
   */
  static toReadableList(muscoli) {
    if (!Array.isArray(muscoli)) return [];

    return [...new Set(
      muscoli.map(id => this.nomeMuscolo[id] || id).filter(Boolean)) // Usa nome leggibile o lascia l'ID e rimuove valori null/undefined
    ];
  }

  /**
   * Unisce i muscoli in una stringa leggibile
   * @param {string|string[]} input - Input da convertire (singolo o array)
   * @returns {string} - Muscoli uniti da virgola
   */
  static toReadableString(input) {
    const array = typeof input === 'string'
      ? input.split(',').map(m => m.trim()) // Separa la stringa e pulisce spazi
      : input;

    const nomi = this.toReadableList(array);
    return nomi.length > 0 ? nomi.join(', ') : 'Non specificati';
  }
}   