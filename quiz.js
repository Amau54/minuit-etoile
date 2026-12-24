// Each digit points to the closest choice in one of the five questions.
// The last question directly compares four scenes from her shortlist.
export const questions = [
  {
    title: 'Je t’offre une boule à neige. Quel décor se cache dedans ?',
    answers: [
      ['trees', 'Une forêt de sapins à la nuit tombée'],
      ['mountain-snow', 'Des sommets blancs à perte de vue'],
      ['waves', 'Une crique aux eaux bleu nuit'],
      ['tree-palm', 'Un jardin tropical après la pluie'],
    ],
  },
  {
    title: 'Ce soir, on se glisse dans un film. Tu choisis…',
    answers: [
      ['compass', 'Une aventure en pleine nature'],
      ['heart', 'Une histoire pleine de tendresse'],
      ['laugh', 'Une comédie qui nous fait pleurer de rire'],
      ['moon-star', 'Un mystère qui me donne des frissons'],
    ],
  },
  {
    title: 'À quoi ressemble notre refuge idéal ?',
    answers: [
      ['flame', 'Du bois, des plaids et un feu qui crépite'],
      ['leaf', 'Une cabane cachée dans la verdure'],
      ['shell', 'Un cocon aux reflets sous-marins'],
      ['sunrise', 'Une grande baie ouverte sur l’horizon'],
    ],
  },
  {
    title: 'Qu’est-ce qui te ferait dire « Vite, viens voir ! » ?',
    answers: [
      ['footprints', 'Des traces mystérieuses sur le chemin'],
      ['droplets', 'Un arc-en-ciel dans une cascade'],
      ['sparkles', 'Une ombre qui glisse sous l’eau'],
      ['wind', 'Une branche qui remue sans un brin de vent'],
    ],
  },
  {
    title: 'Si on arrêtait le temps à deux, ce serait pour…',
    answers: [
      ['binoculars', 'Guetter ensemble un instant rare'],
      ['coffee', 'Rester enlacés, le café à la main'],
      ['sun', 'Prolonger un fou rire au réveil'],
      ['telescope', 'Contempler un autre monde en silence'],
    ],
  },
];

const profiles = {
  loups:     ['00000', 'moon', 'Écouter les loups sous la pleine lune'],
  daims:     ['01031', 'trees', 'Croiser le regard d’un daim au réveil'],
  otaries:   ['22312', 'waves', 'Guetter le premier plongeon d’une otarie'],
  ours:      ['10303', 'snowflake', 'Voir passer un ours blanc dans le silence'],
  tigres:    ['03000', 'tree-pine', 'Suivre un tigre entre les sapins'],
  morses:    ['10223', 'shell', 'Voir un morse glisser sous la glace'],
  manchots:  ['12312', 'mountain-snow', 'Regarder les manchots filer sur le ventre'],
  lamantins: ['21221', 'heart', 'Voir les lamantins flotter tout près de moi'],
  requins:   ['23223', 'fish', 'Voir les requins et les raies danser dans le bleu'],
  jaguars:   ['33110', 'droplets', 'Apercevoir un jaguar près d’une cascade'],
  singes:    ['32132', 'leaf', 'Suivre les bonds des petits singes dans les arbres'],
  capybaras: ['31131', 'sun', 'Faire la sieste au soleil avec les capybaras'],
  hippos:    ['30121', 'sunrise', 'Voir un hippopotame nain sortir de l’eau'],
  loutres:   ['32112', 'waves', 'Regarder les loutres jouer dans la rivière'],
  ferme:     ['01301', 'sunrise', 'Saluer les poneys et les wallabys au réveil'],
  lodge:     ['21021', 'flame', 'Observer les otaries après un sauna à deux'],
};

export function rank(answers) {
  const weights = [6, 3, 5, 4, 2];
  const score = id => weights.reduce((sum, weight, i) =>
    sum + (Number(profiles[id][0][i]) === answers[i] ? weight : 0), 0);
  return Object.keys(profiles).sort((a, b) => score(b) - score(a));
}

export function questionAt(index, answers) {
  if (index < questions.length) return questions[index];
  return {
    title: 'Quel rêve aimerais-tu partager avec moi ?',
    answers: rank(answers).slice(0, 4).map(id => profiles[id].slice(1)),
  };
}

export function results(answers) {
  const ids = rank(answers);
  const [dream] = ids.splice(answers[5], 1);
  return [dream, ...ids];
}
