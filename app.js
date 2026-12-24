import { icon } from './icons.js';
import { albums, animals, hearts, mornings, places, portraits, results, validAnswers } from './quiz.js?v=3';
import { games } from './games.js?v=3';
import { rooms } from './rooms.js?v=3';

const $ = selector => document.querySelector(selector);
const stage = $('#stage');
const back = $('#back');
const home = $('.home');
const dialog = $('dialog');
const storageKey = 'minuit-etoile:3';
const path = ['home', 0, 1, 'g0', 2, 3, 'g1', 4, 5, 'g2', 'reveal', 'rooms'];
const fresh = () => ({ answers: [], step: 0, passed: [], favorite: '' });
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
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (data && Number.isInteger(data.step) && data.step >= 0 && data.step < path.length &&
        Array.isArray(data.passed) && data.passed.every(n => [3, 6, 9].includes(n)) &&
        validAnswers(data.answers) &&
        data.answers.length >= path.slice(0, data.step).filter(n => typeof n === 'number').length) {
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
  $('#trail').innerHTML = [3, 6, 9].map(n => '<span class="' +
    (page > n ? 'earned' : page === n ? 'active' : '') + '">' + star + '</span>').join('');
}
function show(nextPage) {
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
  const resume = state.step >= 10 ? 'Revoir mon cadeau' : 'Reprendre ma lettre';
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
  let target = page + direction;
  const likes = hearts(state.answers);
  // A single favorite needs no tie-breaker, even on the way back.
  while (state.passed.includes(target) || (path[target] === 5 && likes.length === 1)) {
    if (path[target] === 5 && direction === 1) state.answers[5] = likes[0];
    target += direction;
  }
  show(target);
}

function question(index) {
  if (index === 4) {
    const spring = new Image();
    spring.src = './assets/printemps.webp';
  }
  const values = state.answers;
  const last = index === 5;
  const album = albums[index - 2];
  const multi = Boolean(album);
  const shortlist = hearts(values);
  const all = !shortlist.length;
  const intro = [
    'On se balade où, tous les deux ?',
    'Et demain matin, on fait quoi ?',
  ];
  const title = last ? 'Si tu pouvais en voir un au réveil, ce serait lequel ?' :
    album?.title || intro[index];
  const isGallery = index === 0 || multi;
  const current = values[index];
  const isChecked = id => multi ? current?.includes(id) : current === id;
  function option(id, picture, name) {
    return `<label class="choice">
      <input type="${multi ? 'checkbox' : 'radio'}" name="answer" value="${id}" ${isChecked(id) ? 'checked' : ''} ${multi ? '' : 'required'}>
      ${picture}
      <span>${name}</span>
      <i>${icon(multi ? 'heart' : 'check')}</i>
    </label>`;
  }
  function animalChoice(id) {
    return option(id, portrait(id), animals[id][0]);
  }

  let choices;
  if (index === 0) {
    choices = places.map(({ image, label }, i) => option(i, `<img src="./assets/${image}.webp" alt="">`, label));
  } else if (index === 1) {
    choices = mornings.map(([symbol, text], i) => option(i, icon(symbol), text));
  } else if (multi) {
    choices = album.ids.map(animalChoice);
  } else {
    const favorites = portraits.filter(id => shortlist.includes(id));
    const remaining = portraits.filter(id => !shortlist.includes(id));
    choices = favorites.map(animalChoice);
    if (all) choices = remaining.map(animalChoice);
    else if (remaining.length) {
      choices.push(`<details ${remaining.includes(current) ? 'open' : ''}>
        <summary>Voir les autres</summary>
        <div class="extra-choices">${remaining.map(animalChoice).join('')}</div>
      </details>`);
    }
  }

  stage.innerHTML = `<section class="step ${multi ? 'album' : ''} ${last ? 'finalist' : ''}">
    <h1 id="question">${title}</h1>
    <form>
      <div class="answers ${isGallery ? 'gallery' : ''}" role="${multi ? 'group' : 'radiogroup'}" aria-labelledby="question">
        ${choices.join('')}
      </div>
      <div class="submit-row"><button class="primary" type="submit"></button></div>
    </form>
  </section>`;
  const form = $('.step form');
  const action = form.querySelector('button');
  function updateButton() {
    const empty = multi && !values[index]?.length;
    action.disabled = !multi && values[index] == null;
    action.className = empty ? 'pass' : 'primary';
    action.innerHTML = (empty ? 'Aucun de ceux-là' : 'Continuer') + ' ' + icon('arrow-right');
  }
  updateButton();
  form.onchange = event => {
    const answer = multi ? new FormData(form).getAll('answer') :
      last ? event.target.value : Number(event.target.value);
    if (multi && !answer.includes(values[5]) && album.ids.includes(values[5])) values.splice(5);
    state.favorite = '';
    selectedId = null;
    values[index] = answer;
    save();
    updateButton();
  };
  form.onsubmit = event => {
    event.preventDefault();
    if (multi) values[index] ??= [];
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
  game.start($('.board'), info, () => {
    info.textContent = '';
    const title = $('.game h1');
    title.classList.add('finished');
    if (index === 1) {
      title.classList.add('vow');
      title.textContent = "Je t'aime plus que les étoiles";
    } else {
      title.innerHTML = '<span class="sr-only">Bravo !</span>' + star;
    }
    advance.className = 'primary advance';
    advance.innerHTML = index === 2 ? 'Découvrir mon cadeau ' + icon('gift') : 'Continuer ' + icon('arrow-right');
    $('#trail .active')?.classList.add('earned');
    const box = $('.board').getBoundingClientRect();
    burst(innerWidth / 2, box.top + box.height / 2);
    advance.focus({ preventScroll: true });
  });
}

function byId(id) { return rooms.find(room => room.id === id); }
function photo(room, lazy = false) {
  const id = portraits.find(id => animals[id][1] === room.id) || 'otarie';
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
  stage.innerHTML = `<section class="reveal">
    <h1>On va dormir à<span>Pairi Daiza</span></h1>
    <p class="message">Une nuit au cœur du parc, juste toi et moi.</p>
    <figure>${portrait(state.answers[5])}
      <figcaption><strong>${animals[state.answers[5]][0]}</strong></figcaption>
    </figure>
    <button class="primary">Découvrir la chambre ${icon('arrow-right')}</button>
    <p class="signature">Je t'aime plus que les étoiles</p>
  </section>`;
  $('.reveal button').onclick = () => { expanded = false; show(11); };
  burst(innerWidth / 2, Math.min(290, innerHeight * .35), 52);
}

function roomList() {
  const ids = results(state.answers);
  const picks = ids.map(byId);
  selectedId = selectedId || byId(state.favorite)?.id || ids[0];
  if (!ids.slice(0, 3).includes(selectedId)) expanded = true;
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
    $('.picks').innerHTML = items(picks.slice(0, 3));
    $('#others').innerHTML = expanded ? items(picks.slice(3)) : '';
    $('#others').hidden = !expanded;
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
