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
    title: 'Lesquels te font craquer ?',
    ids: ['loutre', 'saimiri', 'tigre', 'loup', 'blanc', 'jaguar'],
  },
  {
    title: 'Et ici, lesquels te plaisent ?',
    ids: ['manchot', 'requin', 'lamantin', 'otarie', 'morse', 'hippo'],
  },
];

export const portraits = albums.flatMap(album => album.ids);
export function validAnswers(answers) {
  if (!Array.isArray(answers) || answers.length > 4) return false;
  return answers.every((answer, i) => {
    if (i < 2) return Number.isInteger(answer) && answer >= 0 && answer < 4;
    return Array.isArray(answer) && new Set(answer).size === answer.length &&
      answer.every(id => albums[i - 2].ids.includes(id));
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

export function portraitFor(room) {
  return room === 'lodge' ? 'otarie' : portraits.find(id => animals[id][1] === room);
}

// Each round removes one animal. Replaying the choices also supports undo and resume.
export function contenders(answers, wins = []) {
  const queue = answers.slice(2).flat();
  for (const winner of wins) {
    if (queue.length < 2 || !queue.slice(0, 2).includes(winner)) return null;
    queue.splice(0, 2);
    queue.push(winner);
  }
  return queue;
}

export function results([place, start, first, second], winner) {
  const preferred = new Set([...first, ...second]);
  const rooms = [...portraits.map(id => animals[id][1]), 'lodge'];
  const score = room => (portraitFor(room) === winner ? 10 : 0) +
    (setting[place].includes(room) ? 2 : 0) +
    (morning[start].includes(room) ? 3 : 0);
  rooms.sort((a, b) => score(b) - score(a));
  const matches = room => preferred.has(portraitFor(room));
  return { picks: rooms.filter(matches), others: rooms.filter(room => !matches(room)) };
}
