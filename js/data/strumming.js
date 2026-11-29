/**
 * ============================================================================
 * COMPASES (TEMPOS), ACCIONES DE RASGUEO Y PATRONES RÍTMICOS
 * ============================================================================
 */

export const STRUM_ACTIONS = {
    D:  { code: 'D',  symbol: '↓',  label: 'Abajo',     shortLabel: 'Abajo',  cssClass: 'sym-down',   moveClass: 'move-down', direction: 'down', accent: false, muted: false },
    DA: { code: 'DA', symbol: '↓!', label: 'Acento ↓',  shortLabel: 'Fuerte', cssClass: 'sym-accent', moveClass: 'move-down', direction: 'down', accent: true,  muted: false },
    U:  { code: 'U',  symbol: '↑',  label: 'Arriba',    shortLabel: 'Arriba', cssClass: 'sym-up',     moveClass: 'move-up',   direction: 'up',   accent: false, muted: false },
    X:  { code: 'X',  symbol: '×',  label: 'Muteado',   shortLabel: 'Mute',   cssClass: 'sym-mute',   moveClass: 'move-mute', direction: 'down', accent: false, muted: true  },
    R:  { code: 'R',  symbol: '•',  label: 'Silencio',  shortLabel: 'Aire',   cssClass: 'sym-rest',   moveClass: 'move-rest', direction: 'none', accent: false, muted: false }
};

export const STRUM_CYCLE_ORDER = ['D', 'U', 'DA', 'X', 'R'];

export const TIME_SIGNATURES = {
    '4/4': {
        id: '4/4',
        label: '4/4 · Cuaternario',
        description: 'El compás estándar del Rock, Pop y Blues. 4 pulsos por compás divididos en 8 corcheas.',
        beatsPerBar: 4,
        stepsPerBeat: 2,
        totalSteps: 8,
        gridColumns: 8,
        stepLabels: ['1', 'y', '2', 'y', '3', 'y', '4', 'y'],
        downbeatSteps: [0, 2, 4, 6],
        accentSteps: [0]
    },
    '3/4': {
        id: '3/4',
        label: '3/4 · Ternario (Vals)',
        description: 'Tres tiempos por compás con pulso fuerte en el 1. Ideal para baladas, folk y valses.',
        beatsPerBar: 3,
        stepsPerBeat: 2,
        totalSteps: 6,
        gridColumns: 6,
        stepLabels: ['1', 'y', '2', 'y', '3', 'y'],
        downbeatSteps: [0, 2, 4],
        accentSteps: [0]
    },
    '6/8': {
        id: '6/8',
        label: '6/8 · Compuesto',
        description: 'Seis corcheas agrupadas en dos pulsos ternarios (acentos en 1 y 4). Clásico de baladas rock.',
        beatsPerBar: 6,
        stepsPerBeat: 1,
        totalSteps: 6,
        gridColumns: 6,
        stepLabels: ['1', '2', '3', '4', '5', '6'],
        downbeatSteps: [0, 3],
        accentSteps: [0, 3]
    },
    '2/4': {
        id: '2/4',
        label: '2/4 · Binario',
        description: 'Dos tiempos directos y enérgicos. Muy usado en Punk, Ska, Polka y pasodobles.',
        beatsPerBar: 2,
        stepsPerBeat: 2,
        totalSteps: 4,
        gridColumns: 4,
        stepLabels: ['1', 'y', '2', 'y'],
        downbeatSteps: [0, 2],
        accentSteps: [0]
    }
};

export const STRUM_PATTERNS = [
    // ---- 4/4 ----
    {
        id: 'basic_quarters_44',
        name: 'Básico Negras',
        timeSignature: '4/4',
        style: 'Principiante',
        defaultBpm: 76,
        steps: ['DA', 'R', 'D', 'R', 'D', 'R', 'D', 'R'],
        tip: 'Ideal para coordinar la mano derecha con el metrónomo: golpea solo en los tiempos 1, 2, 3 y 4 manteniendo el vaivén constante.'
    },
    {
        id: 'pop_universal_44',
        name: 'Pop / Rock Universal',
        timeSignature: '4/4',
        style: 'Pop · Rock',
        defaultBpm: 92,
        steps: ['DA', 'R', 'D', 'U', 'R', 'U', 'D', 'U'],
        tip: 'El rasgueo más famoso de la guitarra moderna (↓ · ↓ ↑ · ↑ ↓ ↑). En el tiempo 3 la mano baja al aire sin rozar las cuerdas.'
    },
    {
        id: 'classic_rock_44',
        name: 'Rock Clásico Conducido',
        timeSignature: '4/4',
        style: 'Rock Español',
        defaultBpm: 100,
        steps: ['DA', 'R', 'D', 'R', 'DA', 'U', 'D', 'U'],
        tip: 'Marca con potencia los tiempos 1 y 3 y acelera el enlace final con corcheas alternadas hacia arriba y abajo.'
    },
    {
        id: 'hard_rock_drive_44',
        name: 'Power Chords / Corcheas',
        timeSignature: '4/4',
        style: 'Hard Rock · Punk',
        defaultBpm: 112,
        steps: ['DA', 'D', 'D', 'D', 'DA', 'D', 'D', 'U'],
        tip: 'Golpes seguidos hacia abajo con ligero Palm Mute para dar empuje de guitarra eléctrica, abriendo en la última subida.'
    },
    {
        id: 'percussive_funk_44',
        name: 'Groove con Muteo (Chuck)',
        timeSignature: '4/4',
        style: 'Funk · Indie',
        defaultBpm: 96,
        steps: ['D', 'U', 'X', 'U', 'R', 'U', 'X', 'U'],
        tip: 'Apoya suavemente el canto de la palma en las cuerdas durante los golpes "×" para lograr el chasquido rítmico.'
    },
    {
        id: 'ballad_open_44',
        name: 'Balada Abierta',
        timeSignature: '4/4',
        style: 'Balada · Acústico',
        defaultBpm: 72,
        steps: ['DA', 'R', 'R', 'U', 'D', 'U', 'D', 'R'],
        tip: 'Deja sonar el primer golpe largo durante tiempo y medio antes de responder con el rasgueo suave hacia arriba.'
    },

    // ---- 3/4 ----
    {
        id: 'waltz_classic_34',
        name: 'Vals Clásico',
        timeSignature: '3/4',
        style: 'Vals · Folk',
        defaultBpm: 96,
        steps: ['DA', 'R', 'D', 'U', 'D', 'U'],
        tip: 'Acentúa el primer golpe en las cuerdas graves (1) y suaviza los tiempos 2 y 3 en las cuerdas agudas.'
    },
    {
        id: 'ballad_34',
        name: 'Balada 3/4 Sencilla',
        timeSignature: '3/4',
        style: 'Principiante',
        defaultBpm: 80,
        steps: ['DA', 'R', 'D', 'R', 'D', 'U'],
        tip: 'Perfecto para acostumbrarse a contar hasta 3 sin perder el acento del primer tiempo.'
    },
    {
        id: 'waltz_muted_34',
        name: 'Ternario con Muteo',
        timeSignature: '3/4',
        style: 'Acústico',
        defaultBpm: 102,
        steps: ['DA', 'U', 'X', 'U', 'D', 'U'],
        tip: 'Usa el golpe percusivo "×" en el segundo pulso para dar un toque moderno al compás de 3/4.'
    },

    // ---- 6/8 ----
    {
        id: 'rock_ballad_68',
        name: 'Balada Rock 6/8',
        timeSignature: '6/8',
        style: 'Slow Rock',
        defaultBpm: 118,
        steps: ['DA', 'R', 'D', 'DA', 'D', 'U'],
        tip: 'Siente dos grandes bloques de tres corcheas: Fuerte-suave-suave (1-2-3), Fuerte-suave-suave (4-5-6).'
    },
    {
        id: 'flowing_68',
        name: 'Cadencia Fluida 6/8',
        timeSignature: '6/8',
        style: 'Folk · Pop',
        defaultBpm: 128,
        steps: ['DA', 'D', 'U', 'DA', 'D', 'U'],
        tip: 'Mantén un balanceo constante acentuando la 1ª y la 4ª corchea.'
    },
    {
        id: 'syncopated_68',
        name: 'Giga / Pulso Compuesto',
        timeSignature: '6/8',
        style: 'Celta · Folk',
        defaultBpm: 136,
        steps: ['DA', 'R', 'U', 'DA', 'R', 'U'],
        tip: 'Salto rítmico muy vivo: golpe abajo en 1 y 4, respuesta rápida arriba en 3 y 6.'
    },

    // ---- 2/4 ----
    {
        id: 'punk_drive_24',
        name: 'Impulso Punk / Ska',
        timeSignature: '2/4',
        style: 'Punk · Enérgico',
        defaultBpm: 120,
        steps: ['DA', 'U', 'X', 'U'],
        tip: 'Alternancia rápida y directa con chasquido seco en el tiempo 2.'
    },
    {
        id: 'march_24',
        name: 'Binario Directo',
        timeSignature: '2/4',
        style: 'Country · Marcha',
        defaultBpm: 98,
        steps: ['DA', 'R', 'D', 'U'],
        tip: 'Pulso claro de dos tiempos: bajo firme en 1 y respuesta abierta en 2.'
    }
];

export function getTempoItalianLabel(bpm) {
    if (bpm < 56) return 'Largo (Muy lento)';
    if (bpm < 70) return 'Adagio (Lento)';
    if (bpm < 90) return 'Andante (Caminando)';
    if (bpm < 112) return 'Moderato (Moderado)';
    if (bpm < 138) return 'Allegro (Rápido)';
    if (bpm < 168) return 'Vivace (Muy rápido)';
    return 'Presto (Extremo)';
}
