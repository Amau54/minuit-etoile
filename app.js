import { icon } from './icons.js';
import { albums, animals, contenders, mornings, places, portraitFor, results, validAnswers } from './quiz.js?v=6';
import { games } from './games.js?v=6';
import { rooms } from './rooms.js?v=6';

const $ = selector => document.querySelector(selector);
const stage = $('#stage');
const back = $('#back');
const home = $('.home');
const dialog = $('dialog');
const storageKey = 'minuit-etoile:6';
const path = ['home', 0, 1, 'g0', 2, 'g1', 3, 'g2', 'g3', 'duel', 'reveal', 'rooms'];
const duelPage = path.indexOf('duel');
const gamePages = path.flatMap((step, index) => typeof step === 'string' && step.startsWith('g') ? [index] : []);
let stopGame;
const fresh = () => ({ answers: [], step: 0, passed: [], wins: [], round: 0, favorite: '' });
let state = restore();
let page = 0;
let expanded = false;
let selectedId;
let toastTimer;
let stored = false;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const star = '<img src="./assets/etoile.svg" alt="">';

function restore() {
  try {
    const current = localStorage.getItem(storageKey);
    const data = JSON.parse(current ?? localStorage.getItem('minuit-etoile:5') ?? localStorage.getItem('minuit-etoile:4'));
    // Preserve the single favorite chosen in the previous version.
    const answers = data?.answers;
    if (Array.isArray(answers) && answers.length >= 3 && !Array.isArray(answers[2])) {
      const favorite = answers[3] || answers[2];
      answers[2] = albums[0].ids.filter(id => id === favorite);
      if (answers.length === 4) answers[3] = albums[1].ids.filter(id => id === favorite);
    }
    if (data && Number.isInteger(data.step) && data.step >= 0 && data.step < path.length &&
        Array.isArray(data.passed) && data.passed.every(n => gamePages.includes(n)) &&
        validAnswers(data.answers) &&
        (data.step <= path.indexOf(3) || data.answers.slice(2).flat().length > 0) &&
        data.answers.length >= path.slice(0, data.step).filter(n => typeof n === 'number').length) {
      const count = contenders(answers).length;
      if (!current) {
        data.wins = [];
        data.round = 0;
        if (data.step >= duelPage) data.step = count > 1 ? duelPage : data.step + 1;
      }
      if (!Array.isArray(data.wins) || !contenders(answers, data.wins) ||
          !Number.isInteger(data.round) || data.round < 0 || data.round > data.wins.length) return fresh();
      if (data.step === duelPage && data.round >= count - 1) return fresh();
      if (data.step > duelPage && data.wins.length !== count - 1) return fresh();
      return data;
    }
  } catch { /* The whole journey also works without storage. */ }
  return fresh();
}
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); stored = true; }
  catch { stored = false; }
}
function notify(text) {
  $('#toast').textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('#toast').textContent = ''; }, 3500);
}
function burst(x, y, count = 24) {
  if (reduced.matches || !Element.prototype.animate) return;
  for (let i = 0; i < count; i++) {
    const fleck = document.createElement('i');
    fleck.className = 'fleck';
    fleck.style.cssText = 'left:' + x + 'px;top:' + y + 'px';
    document.body.append(fleck);
    const angle = 2 * Math.PI * i / count;
    const distance = 55 + Math.random() * Math.min(innerWidth * .6, 370);
    const move = 'translate(' + Math.cos(angle) * distance + 'px,' + Math.sin(angle) * distance + 'px)';
    fleck.animate([
      { opacity: 0, transform: 'scale(0)' },
      { opacity: 1, offset: .24 },
      { opacity: 0, transform: move + ' rotate(175deg) scale(1.3)' }
    ], { duration: 840 + Math.random() * 900, easing: 'ease-out' }).onfinish = () => fleck.remove();
  }
}
function snow() {
  if (reduced.matches) return;
  for (let i = 0; i < Math.min(innerWidth / 8, 118); i++) {
    const s = document.createElement('i');
    const size = Math.random() * 2.8 + 1;
    s.style.cssText = `left:${Math.random() * 104 - 2}%;width:${size}px;opacity:${.15 + Math.random() * .54};animation-delay:-${Math.random() * 26}s;animation-duration:${16 + Math.random() * 19}s`;
    $('#snow').append(s);
  }
}
function glints() {
  const box = $('.letter');
  for (const [x, y, size] of [[-8,43,20],[9,9,10],[89,-6,16],[109,36,26],[101,73,9],[76,94,15],[3,86,27],[-14,66,8],[116,56,7]]) {
    const point = document.createElement('i');
    point.style.cssText = `left:${x}%;top:${y}%;width:${size}px;animation-delay:-${x / 20}s`;
    box.append(point);
  }
}
function initMusic() {
  const song = $('audio');
  const button = $('#music');
  button.hidden = false;
  song.volume = .45;
  function sync() {
    button.ariaPressed = String(!song.paused);
    button.innerHTML = icon(song.paused ? 'volume-off' : 'volume-2');
    button.title = song.paused ? 'Activer la musique' : 'Couper la musique';
  }
  sync();
  song.onplay = song.onpause = sync;
  button.onclick = async () => {
    if (!song.paused) return song.pause();
    try { await song.play(); } catch { sync(); notify('La musique est indisponible pour le moment.'); }
  };
}
function progress() {
  $('#trail').innerHTML = gamePages.map(n => '<span class="' +
    (page > n ? 'earned' : page === n ? 'active' : '') + '">' + star + '</span>').join('');
}
function show(nextPage) {
  stopGame?.();
  stopGame = null;
  page = nextPage;
  const item = path[page];
  const view = typeof item === 'number' ? 'question' : item.startsWith('g') ? 'game' : item;
  if (page) {
    state.step = page;
    save();
  }
  stage.replaceChildren();
  document.body.dataset.view = view;
  back.hidden = !page;
  $('#trail').hidden = !page;
  progress();
  if (view === 'home') welcome();
  if (view === 'question') question(item);
  if (view === 'game') play(Number(item[1]));
  if (view === 'duel') duel();
  if (view === 'reveal') reveal();
  if (view === 'rooms') roomList();
  window.scrollTo(0, 0);
  const title = $('h1');
  title.tabIndex = -1;
  if (nextPage || state.step) title.focus({ preventScroll: true });
}

function welcome() {
  stage.append(home);
  home.classList.remove('opening');
  const action = $('.home .primary');
  const resume = state.step >= path.indexOf('reveal') ? 'Revoir mon cadeau' : 'Reprendre ma lettre';
  action.innerHTML = (state.step ? resume : 'Ouvrir la lettre') + icon('arrow-right');
  home.querySelector('.restart')?.remove();
  if (state.step) {
    home.insertAdjacentHTML('beforeend', '<button class="subtle restart">Recommencer</button>');
    $('.restart').onclick = () => dialog.showModal();
  }
  for (const button of home.querySelectorAll('[data-open]')) {
    button.onclick = () => {
      if (home.classList.contains('opening')) return;
      home.classList.add('opening');
      const box = $('.letter').getBoundingClientRect();
      burst(innerWidth / 2, box.top + box.height / 2);
      setTimeout(() => { if (!page) show(state.step || 1); }, reduced.matches ? 0 : 490);
    };
  }
}

function portrait(id) {
  return `<img class="portrait p-${id}" src="./assets/portraits/${id}.webp" alt="">`;
}

function move(direction) {
  const total = contenders(state.answers).length - 1;
  if (page === duelPage && state.round + direction >= 0 && state.round + direction < total) {
    state.round += direction;
    show(duelPage);
    return;
  }
  let target = page + direction;
  while (state.passed.includes(target) || (target === duelPage && total < 1)) target += direction;
  if (target === duelPage) state.round = direction > 0 ? 0 : total - 1;
  show(target);
}

function question(index) {
  if (index === 3) {
    const spring = new Image();
    spring.src = './assets/printemps.webp';
  }
  const values = state.answers;
  const album = albums[index - 2];
  const previous = index === 3 ? values[2].length : 0;
  const intro = [
    'Ça te dirait de te balader dans l’un de ces endroits ?',
    'Et le lendemain matin, qu’est-ce qui te donne le plus envie ?',
  ];
  const title = album?.title || intro[index];
  const checked = id => album ? values[index]?.includes(id) : values[index] === id;
  const option = (id, picture, name) => `<label class="choice">
    <input type="${album ? 'checkbox' : 'radio'}" name="answer" value="${id}" ${checked(id) ? 'checked' : ''}>
    ${picture}<span>${name}</span><i>${icon(album ? 'heart' : 'check')}</i>
  </label>`;
  let choices;
  if (index === 0) {
    choices = places.map(({ image, label }, i) => option(i, `<img class="spot-${image}" src="./assets/${image}.webp" alt="">`, label));
  } else if (index === 1) {
    choices = mornings.map(([symbol, text], i) => option(i, icon(symbol), text));
  } else {
    choices = album.ids.map(id => option(id, portrait(id), animals[id][0]));
  }

  stage.innerHTML = `<section class="step ${album ? 'album' : ''}">
    <h1 id="question">${title}</h1>
    <form>
      <div class="answers ${index === 1 ? '' : 'gallery'}" role="${album ? 'group' : 'radiogroup'}" aria-labelledby="question">
        ${choices.join('')}
      </div>
      <div class="submit-row"><button type="submit"></button></div>
    </form>
  </section>`;
  const form = $('.step form');
  const action = form.querySelector('[type=submit]');
  function updateButton() {
    const chosen = form.querySelector('input:checked');
    const skip = index === 2 && !chosen;
    action.disabled = !chosen && !skip && !previous;
    action.className = skip ? 'pass' : 'primary';
    let label = 'Continuer';
    if (skip) label = 'Aucun de ceux-là';
    if (previous && !chosen) label = previous === 1 ? 'Je garde mon choix' : 'Je garde mes choix';
    action.innerHTML = label + ' ' + icon('arrow-right');
  }
  function record() {
    const checked = new FormData(form).getAll('answer');
    values[index] = album ? checked : Number(checked[0]);
    if (album) {
      state.wins = [];
      state.round = 0;
    }
    state.favorite = '';
    selectedId = null;
    save();
  }
  updateButton();
  form.onchange = () => {
    record();
    updateButton();
  };
  form.onsubmit = event => {
    event.preventDefault();
    if (action.disabled) return;
    if (values[index] === undefined) record();
    move(1);
  };
}

function play(index) {
  const game = games[index];
  stage.innerHTML = `<section class="step game">
    <h1>${game.title}</h1>
    <div class="board"></div>
    <p class="status" role="status"></p>
    <button class="subtle advance">Passer</button>
  </section>`;
  const info = $('.status');
  const advance = $('.advance');
  advance.onclick = () => {
    if (!state.passed.includes(page)) state.passed.push(page);
    move(1);
  };
  stopGame = game.start($('.board'), info, () => {
    if (index !== 1) info.textContent = '';
    const title = $('.game h1');
    title.classList.add('finished');
    if (index === 2) {
      title.classList.add('vow');
      title.textContent = "Je t'aime plus que les étoiles";
    } else {
      title.innerHTML = '<span class="sr-only">Bravo !</span>' + star;
    }
    advance.className = 'primary advance';
    advance.innerHTML = index === 3 && contenders(state.answers).length === 1 ? 'Découvrir mon cadeau ' + icon('gift') : 'Continuer ' + icon('arrow-right');
    $('#trail .active')?.classList.add('earned');
    const box = $('.board').getBoundingClientRect();
    burst(innerWidth / 2, box.top + box.height / 2);
    advance.focus({ preventScroll: true });
  });
}

function duel() {
  const { answers, round, wins } = state;
  const queue = contenders(answers, wins.slice(0, round));
  const final = queue.length === 2;
  const total = round + queue.length - 1;
  stage.innerHTML = `<section class="step duel">
    ${total > 1 ? `<p class="decoration">${final ? 'La finale' : 'Duel ' + (round + 1) + ' / ' + total}</p>` : ''}
    <h1 id="question">${final ? 'Si tu ne devais en choisir qu’un ?' : 'Entre les deux, tu préfères lequel ?'}</h1>
    <form>
      <div class="answers gallery" role="radiogroup" aria-labelledby="question">
        ${queue.slice(0, 2).map(id => `<label class="choice">
          <input type="radio" name="winner" value="${id}" ${wins[round] === id ? 'checked' : ''}>
          ${portrait(id)}<span>${animals[id][0]}</span><i>${icon('heart')}</i>
        </label>`).join('')}
        <em aria-hidden="true">ou</em>
      </div>
      <button class="primary" type="submit" ${wins[round] ? '' : 'disabled'}>
        ${final ? 'Découvrir mon cadeau ' + icon('gift') : 'Continuer ' + icon('arrow-right')}
      </button>
    </form>
  </section>`;
  const form = $('.duel form');
  form.onchange = event => {
    wins.splice(round, wins.length - round, event.target.value);
    state.favorite = '';
    selectedId = null;
    form.querySelector('button').disabled = false;
    save();
  };
  form.onsubmit = event => {
    event.preventDefault();
    if (wins[round]) move(1);
  };
}

function byId(id) { return rooms.find(room => room.id === id); }
function photo(room, lazy = false) {
  const id = portraitFor(room.id);
  return `<img data-portrait="${id}" class="photo" ${lazy ? 'loading="lazy"' : ''} src="${room.photo}" alt="${room.name}, vue sur ${room.animals}">`;
}
stage.addEventListener('error', event => {
  const image = event.target;
  if (image.classList?.contains('photo')) {
    image.classList.remove('photo');
    image.alt = '';
    image.src = './assets/portraits/' + image.dataset.portrait + '.webp';
    image.classList.add('fallback');
  }
}, true);

function reveal() {
  const { picks } = results(state.answers, state.wins.at(-1));
  const animal = portraitFor(picks[0]);
  stage.innerHTML = `<section class="reveal">
    <h1>On va dormir à<span>Pairi Daiza</span></h1>
    <p class="message">Une nuit au cœur du parc, juste toi et moi.</p>
    <figure>${portrait(animal)}
      <figcaption><strong>${animals[animal][0]}</strong></figcaption>
    </figure>
    <button class="primary">Découvrir la chambre ${icon('arrow-right')}</button>
    <p class="signature">Je t'aime plus que les étoiles</p>
  </section>`;
  $('.reveal button').onclick = () => { expanded = false; show(path.indexOf('rooms')); };
  burst(innerWidth / 2, Math.min(290, innerHeight * .35), 52);
}

function roomList() {
  const { picks, others } = results(state.answers, state.wins.at(-1));
  selectedId = selectedId || byId(state.favorite)?.id || picks[0];
  if (!picks.includes(selectedId)) expanded = true;
  stage.innerHTML = `<section class="selection">
    <h1>On dort où ?</h1>
    <div id="detail"></div>
    <div class="picks"></div>
    <button class="subtle more" aria-expanded="${expanded}" aria-controls="others"></button>
    <div class="picks" id="others" ${expanded ? '' : 'hidden'}></div>
    <p class="fineprint">Photos © Pairi Daiza et Monique Morue.</p>
    <button class="subtle restart">${icon('rotate-ccw')} Recommencer</button>
  </section>`;
  function options() {
    function items(list) {
      return list.map(room => `<button class="option" data-id="${room.id}" aria-pressed="${selectedId === room.id}">
        ${photo(room, true)}<span>${room.name}<small>${room.animals}</small></span>
        ${icon(state.favorite === room.id ? 'heart' : 'chevron-right')}
      </button>`).join('');
    }
    $('.picks').innerHTML = items(picks.map(byId));
    $('#others').innerHTML = expanded ? items(others.map(byId)) : '';
    $('#others').hidden = !expanded;
    $('.more').hidden = !others.length;
    $('.more').textContent = expanded ? 'Voir moins' : 'Toutes les chambres';
    $('.more').ariaExpanded = String(expanded);
    for (const option of document.querySelectorAll('.option')) {
      option.onclick = () => {
        selectedId = option.dataset.id;
        update();
        window.scrollTo(0, 0);
        $('#detail h2').focus({ preventScroll: true });
      };
    }
  }
  function update() {
    const room = byId(selectedId);
    const saved = state.favorite === selectedId;
    $('#detail').innerHTML = `<article>
      <div class="scene">${photo(room)}${saved ? '<span>' + icon('heart') + ' Mon choix</span>' : ''}</div>
      <h2 tabindex="-1">${room.name}</h2>
      <p class="animals">Avec ${room.animals}</p>
      <p>${room.description}</p>
      <a target="_blank" rel="noopener noreferrer" href="${room.url}">Voir la chambre ${icon('arrow-up-right')}</a>
    </article>
    <button class="primary" id="choose">${saved ? 'Partager mon choix ' + icon('share-2') : 'Je choisis celle-ci ' + icon('heart')}</button>
    ${saved && !stored ? '<p class="saved">Partage ton choix pour le conserver.</p>' : ''}
    <div id="copy"></div>`;
    $('#choose').onclick = () => {
      if (saved) return share(room);
      state.favorite = room.id;
      save();
      update();
      $('#choose').focus({ preventScroll: true });
      const box = $('#choose').getBoundingClientRect();
      burst(innerWidth / 2, box.top);
    };
    options();
  }
  $('.more').onclick = () => { expanded = !expanded; options(); };
  $('.restart').onclick = () => dialog.showModal();
  update();
}
async function share(room) {
  const text = 'Pour notre nuit à Pairi Daiza, j’aimerais dormir à ' + room.name + ', avec ' + room.animals + '. ❤️';
  if (navigator.share) {
    try { return await navigator.share({ text, url: room.url }); }
    catch (error) { if (error.name === 'AbortError') return; }
  }
  const message = text + ' ' + room.url;
  try {
    await navigator.clipboard.writeText(message);
    notify('Choix copié, prêt à envoyer !');
  } catch {
    $('#copy').innerHTML = '<textarea aria-label="Ton choix à copier" readonly></textarea>';
    $('textarea').value = message;
    $('textarea').select();
  }
}

back.innerHTML = icon('arrow-left');
back.onclick = () => move(-1);
dialog.onclose = () => {
  if (dialog.returnValue !== 'restart') return;
  dialog.returnValue = '';
  state = fresh();
  selectedId = null;
  expanded = false;
  save();
  show(0);
};
initMusic();
snow();
glints();
show(0);
