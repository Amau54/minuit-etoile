import { icon } from './icons.js';

import { river } from './river.js?v=4';

export const games = [
  { title: 'Retrouve les trois paires', start: memory },
  { title: 'Attrape 5 poissons', start: river },
  { title: 'Relie les étoiles dans l’ordre', start: constellation },
  { title: 'Remets la photo à l’endroit', start: postcard },
];

function memory(board, info, complete) {
  const motifs = { pavillon: 'Pavillon fleuri', moulin: 'Moulin', pont: 'Pont suspendu' };
  const deck = Object.keys(motifs).concat(Object.keys(motifs));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  board.classList.add('memory');
  let first = null;
  let pairs = 0;
  let waiting = false;
  info.textContent = '0 / 3';
  deck.forEach((name, i) => {
    const card = document.createElement('button');
    const label = 'Carte ' + (i + 1);
    card.ariaLabel = label;
    card.innerHTML = `<span class="cover"></span><span class="face"><img src="./assets/${name}.webp" alt=""></span>`;
    board.append(card);
    card.onclick = () => {
      if (waiting || card === first?.card || card.disabled) return;
      card.classList.add('turned');
      card.ariaLabel = label + ' · ' + motifs[name];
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
        info.textContent = pairs + ' / 3';
        if (pairs === 3) complete();
      } else {
        waiting = true;
        setTimeout(() => {
          card.classList.remove('turned');
          first.card.classList.remove('turned');
          card.ariaLabel = label;
          first.card.ariaLabel = first.label;
          first = null;
          waiting = false;
        }, 840);
      }
    };
  });
}

function constellation(board, info, complete) {
  const points = [[50,87],[24,63],[10,34],[23,11],[50,24],[77,11],[90,34],[76,63]];
  board.classList.add('constellation');
  board.innerHTML = `<svg aria-hidden="true" viewBox="0 0 100 100">
    <defs><clipPath id="window"><polygon points="${points.join(' ')}"/></clipPath></defs>
    <image href="./assets/panorama.webp" x="9" y="10" width="82" height="78"
           preserveAspectRatio="xMidYMid slice" clip-path="url(#window)"/>
    <polyline />
  </svg>`;
  const trail = board.querySelector('polyline');
  let next = 0;
  info.textContent = '0 / 8';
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
        info.textContent = 'À toi de trouver le ' + (next + 1);
        return;
      }
      star.disabled = true;
      star.className = 'lit';
      const route = points.slice(0, ++next);
      board.style.setProperty('--light', String((next / points.length) ** 2));
      if (next === points.length) {
        route.push(points[0]);
        board.classList.add('complete');
        complete();
      } else {
        info.textContent = next + ' / ' + points.length;
        star.nextElementSibling.classList.add('current');
        star.nextElementSibling.focus({ preventScroll: true });
      }
      trail.setAttribute('points', route.join(' '));
    };
  });
}

function postcard(board, info, complete) {
  const size = 3;
  const count = size * size;
  const turns = [3, 1, 2, 3, 2, 3, 1, 2, 3];
  let solved = 0;
  board.classList.add('puzzle');
  board.style.setProperty('--side', size);
  info.textContent = '0 / ' + count;
  turns.forEach((turn, i) => {
    const piece = document.createElement('button');
    piece.ariaLabel = 'Tourner la case ' + (i + 1);
    const x = (i % size) * -100;
    const y = Math.floor(i / size) * -100;
    piece.innerHTML = `<span><img src="./assets/printemps.webp" alt="" style="left:${x}%;top:${y}%"></span>
      <i>${icon('rotate-cw')}</i>`;
    const tile = piece.firstElementChild;
    const rotate = () => { tile.style.transform = 'rotate(' + turn * 90 + 'deg)'; };
    rotate();
    board.append(piece);
    piece.onclick = () => {
      turn++;
      rotate();
      if (turn !== 4) return;
      piece.disabled = true;
      piece.ariaLabel = 'Case ' + (i + 1) + ' à l’endroit';
      piece.lastElementChild.innerHTML = icon('check');
      info.textContent = (++solved) + ' / ' + count;
      if (solved === count) {
        board.classList.add('complete');
        complete();
      }
    };
  });
}
