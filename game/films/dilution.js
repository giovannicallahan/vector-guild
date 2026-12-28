/* Keep the STEM lesson independent of the legacy reels and their score keys.
   Cues transcribe the voice. Descriptions convey the visual evidence in still mode. */
window.MCDilutionReel = {
  id: 'dilution', title: 'Where did the color go?', realm: 'chemistry', lesson: 'chemistry.solutions.dilution',
  seconds: 16, src: 'films/dilution.mp4', poster: 'films/dilution.webp',
  cues: [
    [0, 'Here’s Mira’s blue sample. The drain is closed.'],
    [4, 'Pure water flows in. Watch the level rise.'],
    [8, 'The sample mixes into one even shade.'],
    [12, 'At the same viewing depth, the blue looks lighter.']
  ],
  stills: ['films/dilution-1.webp', 'films/dilution-2.webp', 'films/dilution-3.webp', 'films/dilution-4.webp'],
  descriptions: [
    'A deep blue liquid sits low in a glass tank. A lock marks the closed drain.',
    'A clear stream of pure water enters from above. The liquid rises in the tank.',
    'Dark and light blue swirls blend together until the shade is uniform.',
    'Before and after views show the same tank from the side. The liquid is higher and lighter blue after mixing.'
  ]
};
