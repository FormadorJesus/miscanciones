# GuitarStudio (`miscanciones`)

Aplicación web modular para guitarra eléctrica y acústica preparada para **GitHub Pages** (sin pasos de compilación).

## Estructura del Proyecto

```text
miscanciones/
├── index.html                   # Repertorio de canciones y acceso a herramientas
├── pages/
│   ├── practica.html            # Estudio de canción paso a paso (notas, acordes, rasgueo y micrófono)
│   ├── acordes.html             # Consulta completa de acordes (con esquemas de dedos) y mástil de notas
│   ├── cambios.html             # Entrenador aleatorio de cambios de acordes (actual + siguiente)
│   └── rasgueo.html             # Entrenador de rasgueo a distintas velocidades (BPM) y compases
├── css/
│   ├── tokens.css               # Paleta, tipografía, radios y sombras
│   ├── base.css                 # Reset y estilos globales
│   ├── layout.css               # Cabecera, navegación, grids y pie de página
│   ├── components.css           # Botones, tarjetas, badges, modales y diagramas SVG
│   └── pages.css                # Estilos de mástil, entrenador de cambios y secuenciador de rasgueo
└── js/
    ├── data/
    │   ├── notes.js             # Notas musicales en notación clásica (Do–Si) y anglosajona (C–B)
    │   ├── chords.js            # Diccionario de acordes (abiertos, cejilla, power chords, 7ª y sus)
    │   ├── songs.js             # Base de datos de canciones
    │   └── strumming.js         # Compases (4/4, 3/4, 6/8, 2/4) y patrones de rasgueo
    ├── core/
    │   ├── music-theory.js      # Utilidades MIDI, frecuencias y desglose de notas
    │   ├── audio-engine.js      # Sintetizador Web Audio (notas, rasgueo direccional, power chords y metrónomo)
    │   ├── pitch-detector.js    # Detección de tono por micrófono (NSDF / McLeod)
    │   └── storage.js           # Persistencia en localStorage
    ├── components/
    │   ├── navbar.js            # Barra de navegación y footer compartidos
    │   ├── chord-diagram.js     # Generador SVG de esquemas de dedos, cejillas y tónicas
    │   └── fretboard.js         # Mástil interactivo de guitarra (trastes 0–12)
    └── pages/
        ├── library.js           # Controlador de index.html
        ├── song-practice.js     # Controlador de pages/practica.html
        ├── chords-reference.js  # Controlador de pages/acordes.html
        ├── chord-trainer.js     # Controlador de pages/cambios.html
        └── strumming-trainer.js # Controlador de pages/rasgueo.html
```

## Funcionalidades Principales

- **Notación dual en toda la app**: todas las notas y acordes muestran simultáneamente la notación **clásica** (`Do, Re, Mi, Fa, Sol, La, Si`) y la **anglosajona** (`C, D, E, F, G, A, B`).
- **Esquemas SVG de colocación de dedos**: cada acorde incluye diagrama con trastes, cejilla (barre), números de dedo (1–4), cuerdas al aire (`○`), cuerdas silenciadas (`×`), tónica resaltada e indicación clara de tipo (`Abierto`, `Cejilla`, `Power Chord`).
- **Consulta de Acordes y Notas (`pages/acordes.html`)**: diccionario filtrable con audio y mapa completo del mástil interactivo (trastes 0 al 12).
- **Entrenador de Cambios de Acordes (`pages/cambios.html`)**: selección libre de acordes, cambios aleatorios sin repetición consecutiva, vista simultánea del acorde actual y el siguiente, control de BPM/compases y estadísticas.
- **Entrenador de Rasgueo (`pages/rasgueo.html`)**: compases `4/4`, `3/4`, `6/8` y `2/4`, velocidad variable, Tap Tempo, acelerador progresivo y secuenciador editable con sonido direccional.
