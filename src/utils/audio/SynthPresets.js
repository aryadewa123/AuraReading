// ═══════════════════════════════════════════════════════════════
// SynthPresets.js – Web Audio API ambient sound configurations
// ═══════════════════════════════════════════════════════════════

// Musical note frequencies (Hz) – used for chord building
export const NOTES = {
  C2: 65.41, D2: 73.42, E2: 82.41, F2: 87.31, G2: 98.00,
  A2: 110.00, B2: 123.47,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00,
  A3: 220.00, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00,
  A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99,
};

// Chord definitions for pad layers [root, third, fifth, seventh/ninth]
export const CHORDS = {
  calmMaj9:    [NOTES.C3, NOTES.E3, NOTES.G3, NOTES.B3, NOTES.D4],
  calmMaj7:    [NOTES.F3, NOTES.A3, NOTES.C4, NOTES.E4],
  scifiPower:  [NOTES.A2, NOTES.A3, NOTES.E3, NOTES.E4],
  mysteryMin7: [NOTES.D3, NOTES.F3, NOTES.A3, NOTES.C4],
  horrorDim:   [NOTES.B2, NOTES.F3, NOTES.B3, NOTES.F4],
  fantasyOpen5:[NOTES.G3, NOTES.D4, NOTES.G4, NOTES.D5],
  romanceMaj:  [NOTES.E3, NOTES.G3, NOTES.B3, NOTES.E4],
  adventureSus:[NOTES.A3, NOTES.D4, NOTES.E4, NOTES.A4],
};

/**
 * Theme preset definitions.
 * Each preset describes how the AudioEngine should configure itself.
 */
export const THEME_PRESETS = {
  calm: {
    label: 'Calm / Academic',
    emoji: '📚',
    accentH: 220,
    pad: {
      chords: [CHORDS.calmMaj9, CHORDS.calmMaj7],
      waveType: 'sine',
      attack: 3.0, release: 4.0,
      gain: 0.12,
      detune: 3,
      reverbAmount: 0.7,
      chordSwapInterval: 12000,
    },
    ambience: { type: 'fireplace', gain: 0.25 },
  },
  scifi: {
    label: 'Sci-Fi',
    emoji: '🚀',
    accentH: 185,
    pad: {
      chords: [CHORDS.scifiPower],
      waveType: 'sawtooth',
      attack: 1.5, release: 2.0,
      gain: 0.10,
      detune: 8,
      reverbAmount: 0.6,
      chordSwapInterval: 16000,
    },
    ambience: { type: 'spacehum', gain: 0.3 },
  },
  mystery: {
    label: 'Mystery',
    emoji: '🔍',
    accentH: 280,
    pad: {
      chords: [CHORDS.mysteryMin7],
      waveType: 'sine',
      attack: 2.5, release: 3.5,
      gain: 0.09,
      detune: 5,
      reverbAmount: 0.8,
      chordSwapInterval: 14000,
    },
    ambience: { type: 'rain', gain: 0.35 },
  },
  horror: {
    label: 'Horror',
    emoji: '💀',
    accentH: 0,
    pad: {
      chords: [CHORDS.horrorDim],
      waveType: 'sawtooth',
      attack: 0.8, release: 1.5,
      gain: 0.08,
      detune: 18,
      reverbAmount: 0.9,
      chordSwapInterval: 10000,
    },
    ambience: { type: 'wind', gain: 0.4 },
  },
  fantasy: {
    label: 'Fantasy',
    emoji: '🏰',
    accentH: 145,
    pad: {
      chords: [CHORDS.fantasyOpen5],
      waveType: 'triangle',
      attack: 2.0, release: 3.0,
      gain: 0.11,
      detune: 2,
      reverbAmount: 0.65,
      chordSwapInterval: 13000,
    },
    ambience: { type: 'wind', gain: 0.2 },
  },
  romance: {
    label: 'Romance',
    emoji: '💖',
    accentH: 330,
    pad: {
      chords: [CHORDS.romanceMaj],
      waveType: 'sine',
      attack: 3.5, release: 4.5,
      gain: 0.10,
      detune: 1,
      reverbAmount: 0.75,
      chordSwapInterval: 15000,
    },
    ambience: { type: 'rain', gain: 0.15 },
  },
  adventure: {
    label: 'Adventure',
    emoji: '⚔️',
    accentH: 35,
    pad: {
      chords: [CHORDS.adventureSus],
      waveType: 'triangle',
      attack: 1.0, release: 2.0,
      gain: 0.12,
      detune: 4,
      reverbAmount: 0.5,
      chordSwapInterval: 11000,
    },
    ambience: { type: 'wind', gain: 0.3 },
  },
  default: {
    label: 'Default',
    emoji: '🎵',
    accentH: 265,
    pad: {
      chords: [CHORDS.calmMaj9],
      waveType: 'sine',
      attack: 2.5, release: 3.5,
      gain: 0.10,
      detune: 3,
      reverbAmount: 0.6,
      chordSwapInterval: 14000,
    },
    ambience: { type: 'none', gain: 0 },
  },
};

// Keyword → theme mapping for local (no-API) theme detection
export const THEME_KEYWORDS = {
  scifi:    ['space', 'robot', 'android', 'galaxy', 'alien', 'quantum', 'cyber', 'tech', 'future', 'laser', 'shuttle', 'orbit', 'cosmos', 'starship', 'warp'],
  horror:   ['horror', 'demon', 'ghost', 'haunted', 'blood', 'curse', 'undead', 'monster', 'darkness', 'fear', 'terror', 'scream', 'evil', 'corpse'],
  mystery:  ['mystery', 'detective', 'clue', 'murder', 'suspect', 'investigate', 'secret', 'shadow', 'hidden', 'conspiracy', 'cipher', 'spy', 'enigma'],
  fantasy:  ['magic', 'wizard', 'dragon', 'elf', 'dwarf', 'sword', 'quest', 'kingdom', 'spell', 'enchant', 'sorcerer', 'mythic', 'fairy', 'realm', 'throne'],
  romance:  ['love', 'heart', 'romance', 'passion', 'kiss', 'affection', 'desire', 'tender', 'darling', 'beloved', 'emotion', 'yearning'],
  adventure:['adventure', 'treasure', 'expedition', 'voyage', 'wilderness', 'battle', 'warrior', 'hero', 'quest', 'escape', 'chase', 'survival'],
  calm:     ['learn', 'study', 'science', 'history', 'philosophy', 'psychology', 'education', 'theory', 'analysis', 'research', 'academic'],
};
