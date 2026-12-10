// Reel "Fim da 6x1: fique atento!" · escritorio-90 · cuts are the grey shutdown veil, each on the word that opens the next alert.
SCENE_FILES = ['scenes/desk_kit.js', 'scenes/historia.js'];
const C1 = wi(15) - 0.08;   // "Primeira:"
const C2 = wi(42) - 0.08;   // "Segunda:"
const C3 = wi(65) - 0.08;   // "Terceira:"
const C4 = wi(97) - 0.08;   // "Guarde"
const CUTS = [C1, C2, C3, C4];
TIMELINE = () => [['gancho', 0], ['alerta1', C1], ['alerta2', C2], ['alerta3', C3], ['final', C4]];
PHRASES = null; READOUT = null;
CUTS.forEach(c => cue(c - 0.05, 'click', -6));
