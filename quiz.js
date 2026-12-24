// Each animal represents a distinct view. The two sea lion stays share one portrait.
export const places = [
  { image: 'neige', label: 'Sous la neige' },
  { image: 'lumieres', label: 'Sous les illuminations' },
  { image: 'reflets', label: 'Au bord de l’eau' },
  { image: 'branches', label: 'Sous les arbres' },
];

export const mornings = [
  ['coffee', 'Un petit déj au lit'],
  ['sunrise', 'Un café en terrasse'],
  ['flame', 'Un sauna à deux'],
  ['heart', 'Une grasse matinée dans tes bras'],
];

export const animals = {
  loutre:   ['La loutre géante', 'loutres'],
  saimiri:  ['Le saïmiri', 'singes'],
  capybara: ['Le capybara', 'capybaras'],
  daim:     ['Le daim', 'daims'],
  ferme:    ['Le wallaby', 'ferme'],
  tigre:    ['Le tigre de Sibérie', 'tigres'],
  loup:     ['Le loup gris', 'loups'],
  blanc:    ['L’ours blanc', 'ours'],
  jaguar:   ['Le jaguar', 'jaguars'],
  manchot:  ['Le manchot', 'manchots'],
  requin:   ['Le requin', 'requins'],
  lamantin: ['Le lamantin', 'lamantins'],
  otarie:   ['L’otarie de Steller', 'otaries'],
  morse:    ['Le morse', 'morses'],
  hippo:    ['L’hippopotame nain', 'hippos'],
};

export const albums = [
  {
    title: 'Lesquels te font craquer ?',
    ids: ['loutre', 'saimiri', 'capybara', 'daim', 'ferme'],
  },
  {
    title: 'Tu aimerais voir lesquels de près ?',
    ids: ['tigre', 'loup', 'blanc', 'jaguar'],
  },
  {
    title: 'Et parmi ceux-là, tu préfères lesquels ?',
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
  ['lodge', 'loups', 'daims'],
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
