// Format "infografia-flat". Starter skeleton: one long poster, two sections; replace its blocks with this script's own facts.
SCENE_FILES = ['scenes/info_kit.js', 'scenes/inicio.js'];
const CUT_B = sentenceAfter(Math.max(1.6, frac(0.4))) - 0.05;
TIMELINE = () => [['poster_a', 0], ['poster_b', CUT_B]];
PHRASES = null; READOUT = null;
cue(CUT_B, 'whoosh', -6);
