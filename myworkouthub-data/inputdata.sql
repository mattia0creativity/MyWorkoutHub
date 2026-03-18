-- Utente personal trainer--password:pass123
INSERT INTO utente (email,nome_account, nome, cognome, citta, data_nascita, password, tipo_utente)
VALUES (
  '20054821@studenti.uniupo.it',
  'Mat123',
  'Mattia',
  'Ferrara',
  'Novara',
  '2004-10-25',
  '$2b$10$OoHdZBtd3.Tq/NckFkBJb.QZvAeKFlEA2GQl8nsNPvVMjswvzKkNe',
  'personal_trainer'
),
(
  'esempio@gmail.com',
  'Esempio',
  'Esempio',
  'Esempio',
  'Novara',
  '2004-10-25',
  '$2b$10$OoHdZBtd3.Tq/NckFkBJb.QZvAeKFlEA2GQl8nsNPvVMjswvzKkNe',
  'normale'
),
(
  'personal@gmail.com',
  'personal',
  '',
  '',
  '',
  '',
  '$2b$10$OoHdZBtd3.Tq/NckFkBJb.QZvAeKFlEA2GQl8nsNPvVMjswvzKkNe',
  'personal_trainer'
);

-- Foto per il corso
INSERT INTO foto (id_foto, url_foto)
VALUES 
  (1, 'pexels-cesar-galeao-1673528-3253501.jpg'),
  (2, 'panca_piana.mp4'),
  (3, 'pull_up.webm'),
  (4, 'squat.webm'),
  (5, 'curl_con_manubri.webm'),
  (6, 'push_down_con_sbarra.webm'),
  (7, 'wrist_curl.webm'),
  (8, 'alzate_frontali.webm'),
  (9, 'crunch_su_tappetino.webm'),
  (10, 'side_plank.webm'),
  (11, 'leg_extension.webm'),
  (12, 'adduzioni_al_cavo.webm'),
  (13, 'abduzioni_macchinario.webm'),
  (14, 'scrollate_con_manubri.webm'),
  (15, 'rematore_con_bilanciere.webm'),
  (16, 'face_pull.webm'),
  (17, 'hip_thrust.webm'),
  (18, 'leg_curl.webm'),
  (19, 'calf_raise.webm'),
  (20, 'pexels-olly-868757.jpg'),
  (21, 'pexels-victorfreitas-791763.jpg'),
  (22, 'kettlebell-hiit-workout-cover.jpg'),
  (23, 'pilates.jpg'),
  (24, 'Functional_Training.jpg'),
  (25, 'ZumbaCharity-595-min.jpg'),
  (26, 'Stretch.jpg'),
  (27, 'cross-punch-boxing.webp'),
  (28, 'trx-suspension-training.webp')
  ;



-- Corso Crossfit
INSERT INTO corso (
  id_corso, nome, descrizione, id_foto, personal_trainer,
  ora_inizio, ora_fine, nome_palestra, citta, giorno
) VALUES (
  1,
  'Corso Crossfit',
  'Corso avanzato di CrossFit per migliorare forza, resistenza e definizione muscolare.',
  1,
  '20054821@studenti.uniupo.it',
  '09:00',
  '10:30',
  'PalaFitness',
  'Torino',
  'lunedì, mercoledì'
), (
  2,
  'Yoga Zen',
  'Pratica di Yoga Hatha e Vinyasa per rilassamento, equilibrio e consapevolezza corporea.',
  20,
  '20054821@studenti.uniupo.it',
  '11:00',
  '12:00',
  'PalaYoga',
  'Torino',
  'martedì, giovedì'
), (
  3,
  'Body Pump',
  'Lezione con bilanciere e dischi per tonificare tutto il corpo.',
  21,
  '20054821@studenti.uniupo.it',
  '13:00',
  '14:00',
  'Iron Gym',
  'Milano',
  'lunedì, venerdì'
), (
  4,
  'HIIT Training',
  'Allenamento ad alta intensità a intervalli per bruciare grassi e migliorare la resistenza cardiovascolare.',
  22,
  '20054821@studenti.uniupo.it',
  '14:00',
  '14:45',
  'Iron Gym',
  'Milano',
  'venerdì'
), (
  5,
  'Pilates Posturale',
  'Corso mirato a rafforzare la muscolatura profonda e migliorare la postura.',
  23,
  '20054821@studenti.uniupo.it',
  '15:00',
  '16:00',
  'FlexyLife',
  'Roma',
  'mercoledì'
), (
  6,
  'Functional Training',
  'Allenamento funzionale per migliorare coordinazione, equilibrio e forza con movimenti naturali.',
  24,
  '20054821@studenti.uniupo.it',
  '10:00',
  '11:00',
  'Move & Flow',
  'Bologna',
  'martedì, venerdì'
), (
  7,
  'Zumba Fitness',
  'Lezione dinamica con coreografie su musica latina per migliorare il tono muscolare divertendosi.',
  25,
  'personal@gmail.com',
  '17:00',
  '17:55',
  'Dance Studio',
  'Napoli',
  'giovedì'
), (
  8,
  'Stretch & Mobility',
  'Sessione per migliorare la flessibilità articolare e prevenire infortuni muscolari.',
  26,
  '20054821@studenti.uniupo.it',
  '08:00',
  '08:45',
  'Relax Zone',
  'Firenze',
  'sabato'
), (
  9,
  'Boxe Training',
  'Allenamento ispirato alla boxe per migliorare resistenza, coordinazione e forza esplosiva.',
  27,
  'personal@gmail.com',
  '18:00',
  '19:00',
  'Boxe Club',
  'Palermo',
  'lunedì, giovedì'
), (
  10,
  'TRX Suspension',
  'Allenamento in sospensione con cinghie per potenziare il core e la stabilità muscolare.',
  28,
  'personal@gmail.com',
  '09:30',
  '10:15',
  'TRX Center',
  'Verona',
  'venerdì'
);



-- Scheda Crossfit
INSERT INTO scheda (id_scheda, titolo, personal_trainer)
VALUES
  (1, 'Scheda Crossfit', '20054821@studenti.uniupo.it'),
  (2, 'Scheda Full Body', 'personal@gmail.com'),
  (3, 'Scheda Gambe & Glutei', '20054821@studenti.uniupo.it'),
  (4, 'Scheda Addominali', 'personal@gmail.com'),
  (5, 'Scheda Forza', 'personal@gmail.com'),
  (6, 'Scheda Resistenza', '20054821@studenti.uniupo.it'),
  (7, 'Scheda Mobilità', 'personal@gmail.com'),
  (8, 'Scheda Stretching', '20054821@studenti.uniupo.it');

INSERT INTO esercizio (id_esercizio, nome, descrizione, id_foto) VALUES
(1, 'Panca Piana', 'Distenditi supino su una panca piana. Prendi il bilanciere con una presa leggermente più larga delle spalle. Solleva il bilancere dal rack e abbassalo lentamente fino a sfiorare il petto. Spingilo nuovamente verso l’alto finché le braccia sono distese.', 2),
(2, 'Trazioni alla sbarra', 'Aggrappati alla sbarra con una presa prona (palme rivolte in avanti). Solleva il corpo finché il mento supera la sbarra. Abbassa il corpo in modo controllato. Ideale per dorsali, romboidi e trapezio.', 3),
(3, 'Squat', 'Posiziona il bilanciere sulle scapole, dietro la testa. Tieni la schiena dritta e piega le ginocchia come se volessi sederti, scendendo finché le cosce sono parallele al terreno. Spingi verso l’alto usando i talloni. Eccellente per glutei, quadricipiti e femorali.', 4),
(4, 'Curl con manubri', 'Stai in piedi con un manubrio in ogni mano. Piega i gomiti per sollevare i pesi verso le spalle, mantenendo i gomiti fermi.', 5),
(5, 'Push Down con sbarra', 'In piedi di fronte a un cavo alto, attaccata una sbarra. Afferra la sbarra verso gli estremi e, mantenendo i gomiti fermi lungo i fianchi, estendi le braccia verso il basso fino alla completa contrazione dei tricipiti.', 6),
(6, 'Wrist Curl', 'Appoggia gli avambracci su una panca, con i polsi che sporgono. Con un bilanciere leggero, esegui flessioni del polso.', 7),
(7, 'Alzate frontali', 'In piedi, solleva due manubri davanti a te fino all’altezza delle spalle, mantenendo le braccia dritte.', 8),
(8, 'Crunch su tappetino', 'Sdraiati sulla schiena con le ginocchia piegate. Solleva il busto verso le ginocchia usando l’addome.', 9),
(9, 'Side Plank', 'Sdraiati su un fianco in posizione plank laterale. Attiva gli obliqui.', 10),
(10, 'Leg Extension', 'Seduto su macchina, estendi le gambe contro la resistenza per lavorare sui quadricipiti.', 11),
(11, 'Adduzioni al cavo', 'In piedi, attacca la caviglia a un cavo basso e avvicina la gamba verso la linea mediana del corpo.', 12),
(12, 'Abduzioni macchinario', 'Seduto sul macchinario, spingi verso l’esterno con la gamba.', 13),
(13, 'Scrollate con manubri', 'Tieni un manubrio in ogni mano e alza le spalle verso le orecchie per attivare il trapezio.', 14),
(14, 'Rematore con bilanciere', 'Piegati in avanti con un bilanciere e tiralo verso l’addome, coinvolgendo dorsali e romboidi.', 15),
(15, 'Face Pull', 'Con una corda al cavo alto oppure con un elastico, tira verso il viso mantenendo i gomiti alti. Ottimo per i deltoidi posteriori.', 16),
(16, 'Hip Thrust', 'Appoggia le spalle su una panca e spingi il bacino verso l’alto con un bilanciere sopra i fianchi.', 17),
(17, 'Leg Curl', 'Sdraiato sulla macchina, piega le gambe portando i talloni verso i glutei per stimolare i femorali.', 18),
(18, 'Calf Raise', 'In piedi su un rialzo, sollevati sulle punte dei piedi per lavorare i polpacci.', 19);





-- Scheda 
INSERT INTO esercizi_scheda (id_scheda, id_esercizio, ripetizione, serie, pausa) VALUES
(1, 1, 10, 4, 60),
(1, 2, 8, 3, 90),
(1, 3, 15, 3, 30),
(2, 1, 10, 4, 60),
(2, 3, 8, 3, 90),
(3, 3, 10, 4, 60),
(3, 16, 12, 4, 45),
(3, 17, 12, 4, 45),
(3, 18, 15, 4, 30),
(4, 8, 20, 4, 30),
(4, 9, 30, 3, 30),
(5, 1, 5, 5, 120),
(5, 3, 5, 5, 120),
(5, 14, 6, 4, 90),
(6, 2, 12, 3, 60),
(6, 8, 25, 3, 30),
(6, 9, 30, 3, 30),
(7, 12, 15, 3, 30),
(7, 11, 15, 3, 30),
(7, 9, 20, 3, 30),
(8, 9, 30, 3, 30),
(8, 7, 15, 3, 45);



-- Utente Mattia preferisce il corso Crossfit
INSERT INTO corso_preferito (id_corso, email)
VALUES (1, '20054821@studenti.uniupo.it');

-- Utente Mattia salva come preferita la scheda Full Body
INSERT INTO scheda_preferita (id_scheda, email)
VALUES (2, '20054821@studenti.uniupo.it');


INSERT INTO muscolo (nome) VALUES
('bicipite_destro'),
('bicipite_sinistro'),
('tricipite_destro'),
('tricipite_sinistro'),
('avambraccio_destro'),
('avambraccio_sinistro'),
('deltoide_anteriore_destra'),
('deltoide_anteriore_sinistra'),
('pettorale_basso_destra'),
('pettorale_basso_sinistra'),
('pettorale_medio_sinistra'),
('pettorale_medio_destra'),
('pettorale_alto_sinistra'),
('pettorale_alto_destra'),
('addome_alto'),
('addome_basso'),
('addome_obliquo_sinistro'),
('addome_obliquo_destro'),
('quadricipite_destro'),
('quadricipite_sinistro'),
('adduttore_destro'),
('adduttore_sinistro'),
('abduttore_destro'),
('abduttore_sinistro'),
('trapezio_superiore'),
('trapezio_centrale'),
('grandorsale_destro'),
('grandorsale_sinistro'),
('romboide_destro'),
('romboide_sinistro'),
('deltoide_posteriore_destro'),
('deltoide_posteriore_sinistro'),
('gluteo'),
('femorale_destro'),
('femorale_sinistro'),
('polpaccio_destro'),
('polpaccio_sinistro');

INSERT INTO muscolo_esercizio (id_esercizio, muscolo) VALUES
(1, 'pettorale_medio_destra'),
(1, 'pettorale_medio_sinistra'),
(1, 'pettorale_alto_destra'),
(1, 'pettorale_alto_sinistra'),
(1, 'pettorale_basso_destra'),
(1, 'pettorale_basso_sinistra'),
(2, 'grandorsale_destro'),
(2, 'grandorsale_sinistro'),
(2, 'romboide_destro'),
(2, 'romboide_sinistro'),
(2, 'trapezio_superiore'),
(2, 'trapezio_centrale'),
(3, 'quadricipite_destro'),
(3, 'quadricipite_sinistro'),
(3, 'gluteo'),
(3, 'femorale_destro'),
(3, 'femorale_sinistro'),
(4, 'bicipite_destro'),
(4, 'bicipite_sinistro'),
(5, 'tricipite_destro'),
(5, 'tricipite_sinistro'),
(6, 'avambraccio_destro'),
(6, 'avambraccio_sinistro'),
(7, 'deltoide_anteriore_destra'),
(7, 'deltoide_anteriore_sinistra'),
(8, 'addome_alto'),
(8, 'addome_basso'),
(9, 'addome_obliquo_destro'),
(9, 'addome_obliquo_sinistro'),
(9, 'abduttore_destro'),
(9, 'abduttore_sinistro'),
(10, 'quadricipite_destro'),
(10, 'quadricipite_sinistro'),
(11, 'adduttore_destro'),
(11, 'adduttore_sinistro'),
(12, 'abduttore_destro'),
(12, 'abduttore_sinistro'),
(13, 'trapezio_superiore'),
(14, 'grandorsale_destro'),
(14, 'grandorsale_sinistro'),
(14, 'romboide_destro'),
(14, 'romboide_sinistro'),
(15, 'deltoide_posteriore_destro'),
(15, 'deltoide_posteriore_sinistro'),
(16, 'gluteo'),
(17, 'femorale_destro'),
(17, 'femorale_sinistro'),
(18, 'polpaccio_destro'),
(18, 'polpaccio_sinistro');


INSERT INTO esercizi_utente (email, id_esercizio, peso, ripetizioni, serie, pausa) VALUES
('20054821@studenti.uniupo.it', 1, 60.0, 10, 4, 60),
('20054821@studenti.uniupo.it', 3, 80.0, 12, 3, 90);
