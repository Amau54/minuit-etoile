// Each animal represents a distinct view. The two sea lion stays share one portrait.
export const places = [
  { image: 'cerisiers', label: 'Sous les cerisiers' },
  { image: 'parterre', label: 'Parmi les tulipes' },
  { image: 'cascade', label: 'Près de la cascade' },
  { image: 'passerelle', label: 'Sur la passerelle' },
];

export const mornings = [
  ['coffee', 'Un petit déj au lit'],
  ['sunrise', 'Un café en terrasse'],
  ['flame', 'Un sauna tous les deux'],
  ['heart', 'Une grasse matinée dans mes bras'],
];

export const animals = {
  loutre:   ['La loutre géante', 'loutres'],
  saimiri:  ['Le saïmiri', 'singes'],
  tigre:    ['Le tigre de Sibérie', 'tigres'],
  loup:     ['Le loup gris', 'loups'],
  blanc:    ['L’ours blanc', 'ours'],
  jaguar:   ['Le jaguar', 'jaguars'],
  manchot:  ['Le manchot', 'manchots'],
  requin:   ['Le requin', 'requins'],
  lamantin: ['Le lamantin', 'lamantins'],
  otarie:   ['L’otarie', 'otaries'],
  morse:    ['Le morse', 'morses'],
  hippo:    ['L’hippopotame', 'hippos'],
};

export const albums = [
  {
    title: 'Lequel te fait le plus craquer ?',
    ids: ['loutre', 'saimiri', 'tigre', 'loup', 'blanc', 'jaguar'],
  },
  {
    title: 'Et parmi ceux-là, tu en préfères un ?',
    ids: ['manchot', 'requin', 'lamantin', 'otarie', 'morse', 'hippo'],
  },
];

export const portraits = albums.flatMap(album => album.ids);
export function validAnswers(answers) {
  if (!Array.isArray(answers) || answers.length > 4) return false;
  return answers.every((answer, i) => {
    if (i < 2) return Number.isInteger(answer) && answer >= 0 && answer < 4;
    if (i === 2) return answer === null || albums[0].ids.includes(answer);
    return albums[1].ids.includes(answer) || (answer !== null && answers[2] === answer);
  });
}

const setting = [
  ['loups', 'tigres', 'ours'],
  ['singes', 'manchots', 'loutres'],
  ['jaguars', 'loutres', 'lamantins', 'requins', 'morses'],
  ['otaries', 'lodge', 'hippos', 'singes'],
];
const morning = [
  ['otaries', 'tigres', 'ours', 'lamantins', 'manchots'],
  ['lodge', 'singes', 'hippos', 'loutres'],
  ['lodge', 'loups'],
  ['loups', 'jaguars', 'morses', 'requins', 'otaries'],
];

export function results(answers) {
  const [place, start] = answers;
  const preferred = answers.slice(2).filter(Boolean);
  const roomFor = id => id === 'otarie' && (start === 1 || start === 2) ? 'lodge' : animals[id][1];
  const winner = roomFor(answers[3]);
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
