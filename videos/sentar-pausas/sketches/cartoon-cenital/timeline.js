// Format "cartoon-cenital". Starter skeleton: replace its beats with this script's own story. Everything is cued on words (build/word_index.txt).
SCENE_FILES = ['scenes/cenital_kit.js', 'scenes/inicio.js'];
const CUT_B = sentenceAfter(Math.max(1.6, frac(0.45))) - 0.06;
TIMELINE = () => [['quarto', 0], ['banheiro', CUT_B]];
PHRASES = null; READOUT = null;
cue(CUT_B - 0.1, 'whoosh', -6);
