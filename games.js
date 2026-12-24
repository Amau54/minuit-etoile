import { icon } from './icons.js';

export const games = [
  {
    title: 'Les duos de Noël',
    prompt: 'Retourne les cartes pour retrouver les trois paires.',
    finish: 'Trois paires, et notre première étoile !',
    start: memory,
  },
  {
    title: 'Notre constellation',
    prompt: 'Touche les étoiles dans l’ordre des numéros pour tracer une forme dans le ciel.',
    finish: 'Un cœur dans le ciel, rien que pour toi.',
    start: constellation,
  },
  {
    title: 'Tu te souviens du baiser ?',
    prompt: 'Retrouve la photo que tu as choisie en tournant chaque morceau du bout du doigt.',
    finish: 'Je te dois toujours ce baiser…',
    start: postcard,
  },
];

function memory(board, info, complete) {
  const motifs = { cadeaux: 'Cadeaux', voeu: 'Étoile', branches: 'Arbre illuminé' };
  const deck = Object.keys(motifs).concat(Object.keys(motifs));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  board.classList.add('memory');
  let first = null;
  let pairs = 0;
  let waiting = false;
  info.textContent = '0 / 3 paires';
  deck.forEach((name, i) => {
    const card = document.createElement('button');
    const label = 'Carte ' + (i + 1);
    card.ariaLabel = label;
    card.innerHTML = '<span class="cover"></span><span class="face">' + '<img src="./assets/' + name + '.webp" alt="">' + '</span>';
    board.append(card);
    card.onclick = () => {
      if (waiting || card === first?.card || card.disabled) return;
      card.classList.add('turned');
      card.ariaLabel = label + ' · ' + motifs[name];
      info.textContent = motifs[name];
      if (!first) {
        first = { name, card, label };
        return;
      }
      if (first.name === name) {
        for (const match of [card, first.card]) {
          match.disabled = true;
          match.classList.add('matched');
        }
        pairs++;
        first = null;
        info.textContent = pairs + ' / 3 paires';
        if (pairs === 3) complete();
      } else {
        waiting = true;
        info.textContent = 'Essaie encore…';
        setTimeout(() => {
          card.classList.remove('turned');
          first.card.classList.remove('turned');
          card.ariaLabel = label;
          first.card.ariaLabel = first.label;
          first = null;
          waiting = false;
          info.textContent = pairs + ' / 3 paires';
        }, 840);
      }
    };
  });
}

function constellation(board, info, complete) {
  const points = [[50,87],[24,63],[10,34],[23,11],[50,24],[77,11],[90,34],[76,63]];
  board.classList.add('constellation');
  board.innerHTML = '<svg aria-hidden="true" viewBox="0 0 100 100"><polyline /></svg>';
  const trail = board.querySelector('polyline');
  let next = 0;
  info.textContent = 'Commence par le 1';
  points.forEach(([x, y], i) => {
    const star = document.createElement('button');
    star.style.left = x + '%';
    star.style.top = y + '%';
    star.innerHTML = '<span>' + (i + 1) + '</span>';
    star.ariaLabel = 'Étoile ' + (i + 1);
    if (!i) star.classList.add('current');
    board.append(star);
    star.onclick = () => {
      if (i !== next) {
        info.textContent = 'Cherche le numéro ' + (next + 1);
        return;
      }
      star.disabled = true;
      star.className = 'lit';
      const route = points.slice(0, ++next);
      if (next === points.length) {
        route.push(points[0]);
        board.classList.add('complete');
        complete();
      } else {
        info.textContent = next + ' / ' + points.length + ' étoiles';
        star.nextElementSibling.classList.add('current');
        star.nextElementSibling.focus({ preventScroll: true });
      }
      trail.setAttribute('points', route.join(' '));
    };
  });
}

function postcard(board, info, complete, image) {
  board.classList.add('puzzle');
  info.textContent = '0 / 4 morceaux';
  let solved = 0;
  [1, 3, 2, 1].forEach((turn, i) => {
    const piece = document.createElement('button');
    piece.ariaLabel = 'Tourner le morceau ' + (i + 1);
    piece.innerHTML = '<span></span><i>' + icon('rotate-cw') + '</i>';
    const tile = piece.firstElementChild;
    tile.innerHTML = `<img src="./assets/${image}.webp" alt="" style="left:${i % 2 ? -100 : 0}%;top:${i < 2 ? 0 : -100}%">`;
    const rotate = () => { tile.style.transform = 'rotate(' + turn * 90 + 'deg)'; };
    rotate();
    board.append(piece);
    piece.onclick = () => {
      turn++;
      rotate();
      if (turn === 4) {
        piece.disabled = true;
        piece.ariaLabel = 'Morceau ' + (i + 1) + ' à l’endroit';
        piece.lastElementChild.innerHTML = icon('check');
        info.textContent = (++solved) + ' / 4 morceaux';
        if (solved === 4) {
          board.classList.add('complete');
          complete();
        }
      }
    };
  });
}
