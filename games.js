import { icon } from './icons.js';

import { river } from './river.js?v=4';

export const games = [
  { title: 'Retrouve les trois paires', start: memory },
  { title: 'Attrape 5 poissons', start: river },
  { title: 'Trace le cœur du bout du doigt', start: constellation },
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
  const segments = [
    'M50 87', 'Q34 73 24 63', 'Q10 49 10 34', 'Q10 16 23 11',
    'Q39 5 50 24', 'Q61 5 77 11', 'Q90 16 90 34', 'Q90 49 76 63', 'Q66 73 50 87Z',
  ];
  const heart = segments.join(' ');
  board.classList.add('constellation');
  board.innerHTML = `<svg aria-hidden="true" viewBox="0 0 100 100">
    <defs><clipPath id="window"><path d="${heart}"/></clipPath></defs>
    <image href="./assets/panorama.webp" x="9" y="9" width="82" height="80"
           preserveAspectRatio="xMidYMid slice" clip-path="url(#window)"/>
    <path class="guide" d="${heart}"/>
    <path class="trail"/>
    <path class="thread"/>
  </svg>`;
  const trail = board.querySelector('.trail');
  const thread = board.querySelector('.thread');
  let next = 0;
  let pointer = null;
  let previous, lastSpark;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function sparkle(x, y, count) {
    if (reduced.matches || !Element.prototype.animate) return;
    for (let i = 0; i < count; i++) {
      const spark = document.createElement('i');
      spark.className = 'spark';
      spark.style.left = x + '%';
      spark.style.top = y + '%';
      const angle = 2 * Math.PI * (i + Math.random() * .5) / count;
      const distance = count > 1 ? 28 + Math.random() * 28 : 8 + Math.random() * 12;
      const drift = `translate(${Math.cos(angle)*distance}px,${Math.sin(angle)*distance}px)`;
      board.append(spark);
      spark.animate([
        { opacity: 0, transform: 'scale(.25)' },
        { opacity: 1, transform: 'scale(1.15)', offset: .12 },
        { opacity: .95, transform: drift + ' rotate(65deg) scale(.8)', offset: .72 },
        { opacity: 0, transform: drift + ' rotate(100deg) scale(.25)' }
      ], { duration: 540 + Math.random() * 280, easing: 'ease-out' }).onfinish = () => spark.remove();
    }
  }
  info.textContent = '0 / 8';
  const stars = points.map(([x, y], i) => {
    const star = document.createElement('button');
    star.style.left = x + '%';
    star.style.top = y + '%';
    star.innerHTML = '<span>' + (i + 1) + '</span>';
    star.ariaLabel = 'Étoile ' + (i + 1);
    if (!i) star.classList.add('current');
    board.append(star);
    star.onclick = event => {
      if (event.detail === 0) select(i, true);
    };
    return star;
  });

  function select(index, keyboard = false) {
    if (next === 0 && index === 1) select(0);
    if (index !== next || next === points.length) return;
    sparkle(...points[next], 7);
    stars[next].disabled = true;
    stars[next++].className = 'lit';
    board.style.setProperty('--light', String((next / points.length) ** 2));
    if (next === points.length) {
      thread.removeAttribute('d');
      trail.setAttribute('d', heart);
      board.classList.add('complete');
      complete();
    } else {
      trail.setAttribute('d', segments.slice(0, next).join(' '));
      info.textContent = next + ' / ' + points.length;
      stars[next].classList.add('current');
      if (keyboard) stars[next].focus({ preventScroll: true });
    }
  }

  function trace(event) {
    if (event.pointerId !== pointer || next === points.length) return;
    const rect = board.getBoundingClientRect();
    const x = (event.clientX - rect.left) * 100 / rect.width;
    const y = (event.clientY - rect.top) * 100 / rect.height;
    const [px, py] = previous || [x, y];
    const dx = x - px, dy = y - py;
    // Test the whole stroke between events, including fast swipes on mobile.
    function crossed([sx, sy]) {
      const t = Math.max(0, Math.min(1, ((sx-px)*dx + (sy-py)*dy) / (dx*dx + dy*dy || 1)));
      return Math.hypot(sx - px - dx*t, sy - py - dy*t) <= 11.5;
    }
    if (next === 0 && crossed(points[1])) select(1);
    while (next < points.length && crossed(points[next])) select(next);
    if (next && next < points.length) {
      if (x >= 0 && x <= 100 && y >= 0 && y <= 100 &&
          (!lastSpark || Math.hypot(x - lastSpark[0], y - lastSpark[1]) >= 3)) {
        sparkle(x, y, 1);
        lastSpark = [x, y];
      }
      const [a, b] = points[next - 1];
      thread.setAttribute('d', `M${a} ${b} L${x} ${y}`);
    }
    previous = [x, y];
  }
  // Keep the browser from interpreting the final stroke as a page fling.
  board.addEventListener('touchstart', event => event.preventDefault(), { passive: false });
  board.onpointerdown = event => {
    if (event.button !== 0 || !event.isPrimary || pointer !== null || next === points.length) return;
    event.preventDefault();
    pointer = event.pointerId;
    board.setPointerCapture(pointer);
    trace(event);
  };
  board.onpointermove = trace;
  board.onpointerup = event => { trace(event); release(event); };
  function release(event) {
    if (event.pointerId !== pointer) return;
    pointer = null;
    previous = lastSpark = null;
    thread.removeAttribute('d');
  }
  board.onpointercancel = board.onlostpointercapture = release;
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
