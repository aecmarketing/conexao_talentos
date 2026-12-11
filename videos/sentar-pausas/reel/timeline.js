// Reel "Pode sentar nas pausas?" · cartoon-presentador · 8 scenes cut on the words that open each idea.
SCENE_FILES = ['scenes/cp_kit.js', 'scenes/props.js', 'scenes/show.js'];
const C1 = wi(39) - 0.08;    // "O artigo 199"
const C2 = wi(66) - 0.08;    // "E a NR-17"
const C3 = wi(91) - 0.08;    // "Ou seja"
const C4 = wi(103) - 0.08;   // "Permanecer em pé"
const C5 = wi(121) - 0.08;   // "Dependendo das circunstâncias"
const C6 = wi(137) - 0.08;   // "Descansar não é preguiça"
const C7 = wi(151) - 0.08;   // "Se você passa por essa situação"
TIMELINE = () => [['gancho', 0], ['art199', C1], ['nr17', C2], ['cadeira', C3], ['saude', C4], ['danos', C5], ['fecho', C6], ['cta', C7]];
PHRASES = null; READOUT = null;
