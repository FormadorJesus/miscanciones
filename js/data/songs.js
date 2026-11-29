/**
 * ============================================================================
 * BASE DE DATOS DE CANCIONES (SONGS_DATABASE)
 * ============================================================================
 * Para añadir nuevas canciones: agrega un objeto a `DEFAULT_SONGS` o importa
 * un JSON desde la página principal (se guardará en localStorage).
 *
 * Propiedades de cada canción:
 * - id: string único
 * - title, artist, genre, difficulty, tuning, bpm, timeSignature
 * - chords: array de IDs de acordes de `js/data/chords.js` usados en el tema
 * - strumPattern: array de símbolos ("↓", "↑", "×", "•")
 * - strumDescription, description, tablature
 * - notes: array de pasos { section, string, fret, finger, strum, durationBeats, tip, chordId? }
 */

export const DEFAULT_SONGS = [
    {
        id: 'pardao_los_suaves',
        title: 'Pardao',
        artist: 'Los Suaves',
        genre: 'Rock Español / Hard Rock',
        difficulty: 'Intermedio',
        tuning: 'Estándar (Mi La Re Sol Si Mi · E A D G B E)',
        bpm: 88,
        timeSignature: '4/4',
        chords: ['Em', 'G', 'D', 'A', 'E5', 'G5'],
        strumPattern: ['↓', '•', '↓', '↑', '•', '↑', '↓', '↑'],
        strumDescription: 'Comienza marcando las notas graves del riff con púa hacia abajo (↓) con ligero Palm Mute y abre el rasgueo en los acordes (Mim/Em - Sol/G - Re/D - La/A).',
        description: 'Clásico inmortal de Los Suaves. Combina un riff melódico en las cuerdas graves (Mi menor) con una progresión potente de acordes de rock (Mim, Sol, Re, La).',
        tablature: `[Riff Intro / Melodía Principal - Mim (Em)]
e|---------------------------------|---------------------------------|
B|---------------------------------|---------------------------------|
G|---------------------------------|---------------------------------|
D|---------2---0-------------------|---------2---0-------------------|
A|-----2-----------2---0-----------|-----2-----------2---3---2---0---|
E|-0-----------------------3---2---|-0-------------------------------|

[Progresión Base Estrofa / Estribillo]
   Mim (Em)    Sol (G)     Re (D)      La (A)
e|-0-----------3-----------2-----------0-------|
B|-0-----------0-----------3-----------2-------|
G|-0-----------0-----------2-----------2-------|
D|-2-----------0-----------0-----------2-------|
A|-2-----------2-----------------------0-------|
E|-0-----------3-------------------------------|`,
        notes: [
            { section: 'Riff Intro', string: 6, fret: 0, finger: 0, strum: '↓', durationBeats: 1, tip: '6ª cuerda al aire (Mi2 / E2), deja resonar' },
            { section: 'Riff Intro', string: 5, fret: 2, finger: 1, strum: '↓', durationBeats: 0.5, tip: 'Dedo 1 (Índice) en 5ª cuerda, traste 2 (Si2 / B2)' },
            { section: 'Riff Intro', string: 4, fret: 2, finger: 2, strum: '↓', durationBeats: 0.5, tip: 'Dedo 2 (Medio) en 4ª cuerda, traste 2 (Mi3 / E3)' },
            { section: 'Riff Intro', string: 4, fret: 0, finger: 0, strum: '↑', durationBeats: 1, tip: 'Levanta dedo 2: 4ª cuerda al aire (Re3 / D3)' },
            { section: 'Riff Intro', string: 5, fret: 2, finger: 1, strum: '↓', durationBeats: 0.5, tip: 'Vuelve a 5ª cuerda, traste 2 (Si2 / B2)' },
            { section: 'Riff Intro', string: 5, fret: 0, finger: 0, strum: '↑', durationBeats: 0.5, tip: '5ª cuerda al aire (La2 / A2)' },
            { section: 'Riff Intro', string: 6, fret: 3, finger: 2, strum: '↓', durationBeats: 0.5, tip: 'Dedo 2 (Medio) en 6ª cuerda, traste 3 (Sol2 / G2)' },
            { section: 'Riff Intro', string: 6, fret: 2, finger: 1, strum: '↑', durationBeats: 0.5, tip: 'Dedo 1 (Índice) en 6ª cuerda, traste 2 (Fa#2 / F#2)' },

            { section: 'Riff Respuesta', string: 6, fret: 0, finger: 0, strum: '↓', durationBeats: 1, tip: 'Repite inicio en 6ª cuerda al aire (Mi2 / E2)' },
            { section: 'Riff Respuesta', string: 5, fret: 2, finger: 1, strum: '↓', durationBeats: 0.5, tip: 'Dedo 1 en 5ª cuerda, traste 2 (Si2 / B2)' },
            { section: 'Riff Respuesta', string: 4, fret: 2, finger: 2, strum: '↓', durationBeats: 0.5, tip: 'Dedo 2 en 4ª cuerda, traste 2 (Mi3 / E3)' },
            { section: 'Riff Respuesta', string: 4, fret: 0, finger: 0, strum: '↑', durationBeats: 1, tip: '4ª cuerda al aire (Re3 / D3)' },
            { section: 'Riff Respuesta', string: 5, fret: 2, finger: 1, strum: '↓', durationBeats: 0.5, tip: '5ª cuerda, traste 2 (Si2 / B2)' },
            { section: 'Riff Respuesta', string: 5, fret: 3, finger: 2, strum: '↑', durationBeats: 0.5, tip: 'Sube a 5ª cuerda, traste 3 (Do3 / C3)' },
            { section: 'Riff Respuesta', string: 5, fret: 2, finger: 1, strum: '↓', durationBeats: 0.5, tip: 'Regresa a 5ª cuerda, traste 2 (Si2 / B2)' },
            { section: 'Riff Respuesta', string: 5, fret: 0, finger: 0, strum: '↑', durationBeats: 0.5, tip: 'Resuelve en 5ª cuerda al aire (La2 / A2)' },

            { section: 'Acordes Base', chordId: 'Em', string: 6, fret: 0, finger: 0, strum: '↓', durationBeats: 2, tip: 'Acorde Mi menor (Mim / Em) — Rasgueo abierto de 6 cuerdas' },
            { section: 'Acordes Base', chordId: 'G',  string: 6, fret: 3, finger: 2, strum: '↓', durationBeats: 2, tip: 'Acorde Sol Mayor (Sol / G) — Tónica en 6ª cuerda traste 3' },
            { section: 'Acordes Base', chordId: 'D',  string: 4, fret: 0, finger: 0, strum: '↓', durationBeats: 2, tip: 'Acorde Re Mayor (Re / D) — Rasgueo limpio desde la 4ª cuerda' },
            { section: 'Acordes Base', chordId: 'A',  string: 5, fret: 0, finger: 0, strum: '↓', durationBeats: 2, tip: 'Acorde La Mayor (La / A) — Tónica en 5ª al aire' }
        ]
    },
    {
        id: 'rock_power_chords_study',
        title: 'Estudio Power Chords Rock',
        artist: 'GuitarStudio Riff Lab',
        genre: 'Hard Rock / Punk',
        difficulty: 'Principiante',
        tuning: 'Estándar (Mi La Re Sol Si Mi · E A D G B E)',
        bpm: 104,
        timeSignature: '4/4',
        chords: ['E5', 'G5', 'A5', 'B5', 'C5', 'D5'],
        strumPattern: ['↓', '↓', '↓', '↓', '↓', '↓', '↓', '↑'],
        strumDescription: 'Golpes firmes hacia abajo con Palm Mute suave en las cuerdas graves, soltando la mano en los cambios de Power Chord.',
        description: 'Rutina imprescindible para dominar los Power Chords movibles en la 6ª y 5ª cuerda (Mi5, Sol5, La5, Do5, Re5, Si5) y entrenar la limpieza de mano izquierda.',
        tablature: `[Progresión Power Chords — 6ª y 5ª cuerda]
   Mi5 (E5)    Sol5 (G5)   La5 (A5)    Do5 (C5)   Re5 (D5)   Si5 (B5)
e|--------------------------------------------------------------------|
B|--------------------------------------------------------------------|
G|-------------------------------------5--5-------7--7-------4--4-----|
D|-2--2--2-----5--5--5-----7--7--7-----5--5-------7--7-------4--4-----|
A|-2--2--2-----5--5--5-----7--7--7-----3--3-------5--5-------2--2-----|
E|-0--0--0-----3--3--3-----5--5--5------------------------------------|`,
        notes: [
            { section: 'Compás 1 · E5', chordId: 'E5', string: 6, fret: 0, finger: 0, strum: '↓', durationBeats: 1, tip: 'Power Chord Mi5 (E5) abierto — golpea cuerdas 6, 5 y 4' },
            { section: 'Compás 1 · E5', chordId: 'E5', string: 6, fret: 0, finger: 0, strum: '↓', durationBeats: 1, tip: 'Mantén Mi5 (E5) con pulso firme y ligero Palm Mute' },
            { section: 'Compás 2 · G5', chordId: 'G5', string: 6, fret: 3, finger: 1, strum: '↓', durationBeats: 1, tip: 'Desliza al traste 3: Power Chord Sol5 (G5) con dedos 1-3-4' },
            { section: 'Compás 2 · G5', chordId: 'G5', string: 6, fret: 3, finger: 1, strum: '↓', durationBeats: 1, tip: 'Silencia las cuerdas agudas con la parte plana del dedo 1' },
            { section: 'Compás 3 · A5', chordId: 'A5', string: 6, fret: 5, finger: 1, strum: '↓', durationBeats: 1, tip: 'Sube dos trastes al 5º: Power Chord La5 (A5)' },
            { section: 'Compás 3 · A5', chordId: 'A5', string: 6, fret: 5, finger: 1, strum: '↑', durationBeats: 1, tip: 'Rasgueo arriba limpio para preparar el salto a 5ª cuerda' },
            { section: 'Compás 4 · C5', chordId: 'C5', string: 5, fret: 3, finger: 1, strum: '↓', durationBeats: 1, tip: 'Baja a 5ª cuerda traste 3: Power Chord Do5 (C5)' },
            { section: 'Compás 4 · D5', chordId: 'D5', string: 5, fret: 5, finger: 1, strum: '↓', durationBeats: 1, tip: 'Desliza dos trastes en 5ª cuerda: Power Chord Re5 (D5)' },
            { section: 'Cierre · B5',   chordId: 'B5', string: 5, fret: 2, finger: 1, strum: '↓', durationBeats: 2, tip: 'Resuelve en Si5 (B5) traste 2 antes de volver a Mi5 (E5)' }
        ]
    },
    {
        id: 'pop_acustico_cuatro_acordes',
        title: 'Progresión Universal Pop/Rock',
        artist: 'Estudio de Acordes Abiertos',
        genre: 'Pop / Rock Acústico',
        difficulty: 'Principiante',
        tuning: 'Estándar (Mi La Re Sol Si Mi · E A D G B E)',
        bpm: 84,
        timeSignature: '4/4',
        chords: ['C', 'G', 'Am', 'F', 'Dm'],
        strumPattern: ['↓', '•', '↓', '↑', '•', '↑', '↓', '↑'],
        strumDescription: 'Usa el patrón universal (↓ · ↓ ↑ · ↑ ↓ ↑) manteniendo el brazo en movimiento constante de péndulo.',
        description: 'La rueda armónica más utilizada en cientos de canciones (Do - Sol - Lam - Fa). Perfecta para enlazar acordes abiertos con tu primera cejilla en Fa.',
        tablature: `[Rueda Principal — Do (C) · Sol (G) · Lam (Am) · Fa (F)]
   Do (C)      Sol (G)     Lam (Am)    Fa (F)      Rem (Dm)    Sol (G)
e|-0-----------3-----------0-----------1-----------1-----------3-------|
B|-1-----------0-----------1-----------1-----------3-----------0-------|
G|-0-----------0-----------2-----------2-----------2-----------0-------|
D|-2-----------0-----------2-----------3-----------0-----------0-------|
A|-3-----------2-----------0-----------3-----------------------2-------|
E|-------------3-----------------------1-----------------------3-------|`,
        notes: [
            { section: 'Vuelta 1', chordId: 'C',  string: 5, fret: 3, finger: 3, strum: '↓', durationBeats: 2, tip: 'Do Mayor (Do / C) — Tónica en 5ª traste 3' },
            { section: 'Vuelta 1', chordId: 'G',  string: 6, fret: 3, finger: 2, strum: '↓', durationBeats: 2, tip: 'Sol Mayor (Sol / G) — Cambia con fluidez desde Do' },
            { section: 'Vuelta 1', chordId: 'Am', string: 5, fret: 0, finger: 0, strum: '↓', durationBeats: 2, tip: 'La menor (Lam / Am) — Deja el dedo 1 listo en 2ª traste 1' },
            { section: 'Vuelta 1', chordId: 'F',  string: 6, fret: 1, finger: 1, strum: '↓', durationBeats: 2, tip: 'Fa Mayor (Fa / F) — Cejilla firme en el traste 1' },
            { section: 'Puente',   chordId: 'Dm', string: 4, fret: 0, finger: 0, strum: '↓', durationBeats: 2, tip: 'Re menor (Rem / Dm) — Solo desde la 4ª cuerda' },
            { section: 'Puente',   chordId: 'G',  string: 6, fret: 3, finger: 2, strum: '↑', durationBeats: 2, tip: 'Sol Mayor (Sol / G) — Resuelve de nuevo hacia Do Mayor' }
        ]
    },
    {
        id: 'a_remar_rosendo',
        title: 'A Remar',
        artist: 'Rosendo',
        genre: 'Rock Español / Balada Rock',
        difficulty: 'Principiante',
        tuning: 'Estándar (Mi La Re Sol Si Mi · E A D G B E)',
        bpm: 54,
        timeSignature: '6/8',
        chords: ['Am', 'Em', 'G', 'D', 'C'],
        strumPattern: ['↓', '•', '↓', '↓', '↓', '↑'],
        strumDescription: 'Compás compuesto 6/8 con cadencia de vaivén (dos pulsos de 3 corcheas por compás, equivalentes a ~158 corcheas/min). Acentúa las corcheas 1 y 4 hacia abajo (↓) y enlaza la 6ª hacia arriba (↑) para preparar el siguiente acorde.',
        description: 'Tema del álbum "Vergüenza Torera" (2013) en tonalidad de Mi menor (Mim / Em) y compás 6/8. Ideal para practicar cambios fluidos entre cinco acordes abiertos esenciales (Lam, Mim, Sol, Re y Do) con pulso ternario.',
        tablature: `[Intro y Estrofa — 6/8 · Lam (Am) · Mim (Em) · Sol (G) · Re (D)]
   Lam (Am)    Mim (Em)    Sol (G)     Re (D)
e|-0-----------0-----------3-----------2-------|
B|-1-----------0-----------0-----------3-------|
G|-2-----------0-----------0-----------2-------|
D|-2-----------2-----------0-----------0-------|
A|-0-----------2-----------2-------------------|
E|-------------0-----------3-------------------|

[Pre-Estribillo — Do (C) · Mim (Em) · Do (C) · Sol (G) / Re (D)]
   Do (C)      Mim (Em)    Do (C)      Sol (G)  Re (D)
e|-0-----------0-----------0-----------3--------2---|
B|-1-----------0-----------1-----------0--------3---|
G|-0-----------0-----------0-----------0--------2---|
D|-2-----------2-----------2-----------0--------0---|
A|-3-----------2-----------3-----------2------------|
E|-------------0-----------------------3------------|

[Estribillo y Final — Do (C) · Lam (Am) · Re (D) · Mim (Em)]
   Do (C)      Lam (Am)    Re (D)      Mim (Em)
e|-0-----------0-----------2-----------0-------|
B|-1-----------1-----------3-----------0-------|
G|-0-----------2-----------2-----------0-------|
D|-2-----------2-----------0-----------2-------|
A|-3-----------0-----------------------2-------|
E|-------------------------------------0-------|`,
        notes: [
            { section: 'Intro / Estrofa', chordId: 'Am', string: 5, fret: 0, finger: 0, strum: '↓', durationBeats: 1, tip: 'La menor (Lam / Am) — Primer pulso (1-2-3), rasguea desde la 5ª cuerda' },
            { section: 'Intro / Estrofa', chordId: 'Am', string: 5, fret: 0, finger: 0, strum: '↑', durationBeats: 1, tip: 'Mantén Lam (Am) en el segundo pulso (4-5-6) y prepara el cambio a Mim' },
            { section: 'Intro / Estrofa', chordId: 'Em', string: 6, fret: 0, finger: 0, strum: '↓', durationBeats: 1, tip: 'Mi menor (Mim / Em) — Rasgueo abierto de las 6 cuerdas en pulso fuerte' },
            { section: 'Intro / Estrofa', chordId: 'Em', string: 6, fret: 0, finger: 0, strum: '↑', durationBeats: 1, tip: 'Deja resonar Mim (Em) y adelanta los dedos hacia Sol Mayor (G)' },
            { section: 'Intro / Estrofa', chordId: 'G',  string: 6, fret: 3, finger: 2, strum: '↓', durationBeats: 1, tip: 'Sol Mayor (Sol / G) — Tónica firme en 6ª cuerda traste 3' },
            { section: 'Intro / Estrofa', chordId: 'G',  string: 6, fret: 3, finger: 2, strum: '↑', durationBeats: 1, tip: 'Cierra el compás en Sol (G) con subida limpia hacia Re Mayor' },
            { section: 'Intro / Estrofa', chordId: 'D',  string: 4, fret: 0, finger: 0, strum: '↓', durationBeats: 1, tip: 'Re Mayor (Re / D) — Rasgueo brillante solo desde la 4ª cuerda' },
            { section: 'Intro / Estrofa', chordId: 'D',  string: 4, fret: 0, finger: 0, strum: '↑', durationBeats: 1, tip: 'Mantén el balanceo 6/8 en Re (D) para enlazar con el Pre-Estribillo' },

            { section: 'Pre-Estribillo',  chordId: 'C',  string: 5, fret: 3, finger: 3, strum: '↓', durationBeats: 1, tip: 'Do Mayor (Do / C) — Tónica en 5ª traste 3, evita la 6ª cuerda' },
            { section: 'Pre-Estribillo',  chordId: 'C',  string: 5, fret: 3, finger: 3, strum: '↑', durationBeats: 1, tip: 'Mantén Do (C) sonando claro en la segunda mitad del compás' },
            { section: 'Pre-Estribillo',  chordId: 'Em', string: 6, fret: 0, finger: 0, strum: '↓', durationBeats: 1, tip: 'Mi menor (Mim / Em) — Suelta el dedo 1 y sube el 3 al traste 2 de la 4ª' },
            { section: 'Pre-Estribillo',  chordId: 'Em', string: 6, fret: 0, finger: 0, strum: '↑', durationBeats: 1, tip: 'Prepara el regreso a Do Mayor (C) manteniendo el pulso constante' },
            { section: 'Pre-Estribillo',  chordId: 'C',  string: 5, fret: 3, finger: 3, strum: '↓', durationBeats: 1, tip: 'Do Mayor (Do / C) — Entra con intensidad creciente' },
            { section: 'Pre-Estribillo',  chordId: 'C',  string: 5, fret: 3, finger: 3, strum: '↑', durationBeats: 1, tip: 'Prepárate para el cambio rápido de medio compás: Sol (G) → Re (D)' },
            { section: 'Pre-Estribillo',  chordId: 'G',  string: 6, fret: 3, finger: 2, strum: '↓', durationBeats: 1, tip: 'Sol Mayor (Sol / G) — Medio compás (3 corcheas: 1-2-3)' },
            { section: 'Pre-Estribillo',  chordId: 'D',  string: 4, fret: 0, finger: 0, strum: '↓', durationBeats: 1, tip: 'Re Mayor (Re / D) — Medio compás (4-5-6), empuja directo al Estribillo' },

            { section: 'Estribillo',      chordId: 'C',  string: 5, fret: 3, finger: 3, strum: '↓', durationBeats: 1, tip: 'Do Mayor (Do / C) — Arranque del estribillo con rasgueo abierto' },
            { section: 'Estribillo',      chordId: 'C',  string: 5, fret: 3, finger: 3, strum: '↑', durationBeats: 1, tip: 'Mantén el dedo 1 fijo en 2ª traste 1 para pasar a Lam (Am) sin esfuerzo' },
            { section: 'Estribillo',      chordId: 'Am', string: 5, fret: 0, finger: 0, strum: '↓', durationBeats: 1, tip: 'La menor (Lam / Am) — Solo mueve el dedo 3 a la 3ª cuerda traste 2' },
            { section: 'Estribillo',      chordId: 'Am', string: 5, fret: 0, finger: 0, strum: '↑', durationBeats: 1, tip: 'Pulso 4-5-6 en Lam (Am), anticipa el triángulo de Re Mayor' },
            { section: 'Estribillo',      chordId: 'D',  string: 4, fret: 0, finger: 0, strum: '↓', durationBeats: 1, tip: 'Re Mayor (Re / D) — Marca con decisión desde la 4ª cuerda' },
            { section: 'Estribillo',      chordId: 'D',  string: 4, fret: 0, finger: 0, strum: '↑', durationBeats: 1, tip: 'Resuelve con fuerza hacia la tónica del tema: Mi menor (Mim / Em)' },
            { section: 'Estribillo',      chordId: 'Em', string: 6, fret: 0, finger: 0, strum: '↓', durationBeats: 1, tip: 'Mi menor (Mim / Em) — Reposo del estribillo sobre las 6 cuerdas' },
            { section: 'Estribillo',      chordId: 'Em', string: 6, fret: 0, finger: 0, strum: '↓', durationBeats: 1, tip: 'Cierra la vuelta en Mim (Em) dejando vibrar el acorde completo' }
        ]
    }
];
