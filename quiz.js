// The first two choices break ties. A portrait always wins over a setting.
export const places = [
  { image: 'neige', label: 'Sous la neige', note: 'Un baiser sous la neige… je retiens.' },
  { image: 'lumieres', label: 'Sous les lumières', note: 'Un baiser sous les lumières… je retiens.' },
  { image: 'reflets', label: 'Au bord de l’eau', note: 'Un baiser au bord de l’eau… je retiens.' },
  { image: 'branches', label: 'Au pied de cet arbre', note: 'Un baiser au pied de cet arbre… je retiens.' },
];

export const mornings = [
  ['coffee', 'Tu m’apportes le café sous la couette.'],
  ['sunrise', 'On s’installe en terrasse, serrés sous un plaid.'],
  ['flame', 'Tu nous réserves un sauna, rien qu’à nous.'],
  ['heart', 'Tu me reprends dans tes bras, on oublie l’heure.'],
];

export const animals = {
  loutre:   ['La loutre géante', 'loutres', 'La voir faire des pirouettes dans la rivière'],
  saimiri:  ['Le saïmiri', 'singes', 'Le suivre du regard de branche en branche'],
  capybara: ['Le capybara', 'capybaras', 'Le voir somnoler au soleil, au bord de l’eau'],
  daim:     ['Le daim', 'daims', 'Le voir lever les yeux dans la lumière du matin'],
  ferme:    ['Le wallaby', 'ferme', 'Le regarder bondir dans l’herbe'],
  tapir:    ['Le tapir', 'capybaras', 'Le voir longer la rive, le nez au ras du sol'],

  tigre:    ['Le tigre de Sibérie', 'tigres', 'Croiser son regard à travers les branches'],
  brun:     ['L’ours brun', 'loups', 'Le regarder s’étirer de tout son long'],
  loup:     ['Le loup gris', 'loups', 'Voir la meute sortir du bois au petit matin'],
  blanc:    ['L’ours blanc', 'ours', 'Le voir plonger et remonter juste devant nous'],
  jaguar:   ['Le jaguar', 'jaguars', 'Le surprendre à pas de velours près de la cascade'],
  noir:     ['L’ours noir', 'daims', 'L’apercevoir entre les arbres depuis le salon'],

  manchot:  ['Le manchot', 'manchots', 'Le regarder se dandiner avant le grand plongeon'],
  requin:   ['Le requin', 'requins', 'Voir sa silhouette glisser tout près de nous'],
  lamantin: ['Le lamantin', 'lamantins', 'Le regarder flotter au ralenti, nez contre la vitre'],
  otarie:   ['L’otarie de Steller', 'otaries', 'La voir fendre l’eau dès le lever du jour'],
  morse:    ['Le morse', 'morses', 'Voir ses moustaches apparaître derrière la vitre'],
  hippo:    ['L’hippopotame nain', 'hippos', 'Guetter ses petites oreilles à la surface'],
};

export const albums = [
  {
    title: 'J’ai cinq secondes pour te faire sourire. Je t’envoie quelle photo ?',
    ids: ['loutre', 'saimiri', 'capybara', 'daim', 'ferme', 'tapir'],
  },
  {
    title: 'On marche main dans la main. Quel regard te ferait t’arrêter net ?',
    ids: ['tigre', 'brun', 'loup', 'blanc', 'jaguar', 'noir'],
  },
  {
    title: 'On s’assoit au bord de l’eau. Pour qui tu me dirais « encore cinq minutes » ?',
    ids: ['manchot', 'requin', 'lamantin', 'otarie', 'morse', 'hippo'],
  },
];

export const portraits = albums.flatMap(album => album.ids);
export function hearts(answers) {
  return answers.slice(2, 5).flat();
}

export function validAnswers(answers) {
  if (!Array.isArray(answers) || answers.length > 6) return false;
  return answers.every((answer, i) => {
    if (i < 2) return Number.isInteger(answer) && answer >= 0 && answer < 4;
    if (i === 5) return portraits.includes(answer);
    return Array.isArray(answer) && new Set(answer).size === answer.length &&
      answer.every(id => albums[i - 2].ids.includes(id));
  });
}

const setting = [
  ['ours', 'manchots', 'morses', 'tigres'],
  ['jaguars', 'singes', 'capybaras', 'ferme'],
  ['otaries', 'lodge', 'lamantins', 'requins', 'hippos', 'loutres'],
  ['loups', 'daims', 'singes', 'tigres'],
];
const morning = [
  ['otaries', 'tigres', 'ours', 'lamantins', 'manchots'],
  ['lodge', 'singes', 'capybaras', 'hippos', 'loutres', 'ferme'],
  ['lodge'],
  ['loups', 'daims', 'jaguars', 'morses', 'requins', 'otaries'],
];

export function results(answers) {
  const [place, start] = answers;
  const preferred = [answers[5], ...hearts(answers)];
  const roomFor = id => id === 'otarie' && (start === 1 || start === 2) ? 'lodge' : animals[id][1];
  const winner = roomFor(answers[5]);
  const rooms = [...new Set([...portraits.map(id => animals[id][1]), 'lodge'])];
  const score = room => {
    if (room === winner) return 100;
    const likes = new Set(preferred.filter(id => roomFor(id) === room)).size;
    const seaLion = preferred.includes('otarie') && ['otaries', 'lodge'].includes(room);
    return 10 * likes + (seaLion ? 6 : 0) +
      (setting[place].includes(room) ? 2 : 0) + (morning[start].includes(room) ? 3 : 0);
  };
  return rooms.sort((a, b) => score(b) - score(a));
}
