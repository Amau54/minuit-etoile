// Coordinates are in a 400 × 320 view, independent of screen size.
const goal = 5;
const water = 239;
const jumpTime = .9;
const wrap = (n, width) => ((n % width) + width) % width;

export function river(board, info, complete) {
  board.classList.add('river');
  board.innerHTML = `<button class="stream" aria-label="Faire sauter la loutre">
    <canvas width="800" height="640"></canvas>
  </button><button class="primary jump">Sauter</button>`;
  const pen = board.querySelector('canvas').getContext('2d', { alpha: false });
  pen.scale(2, 2);
  const draw = illustration(pen);
  let frame, last, time = 0, score = 0, nextFish = 0;
  let takeoff = -Infinity, finish = Infinity;
  const fish = [], sparks = [];
  info.textContent = '0 / ' + goal;

  function spray(x, y, gold = false) {
    for (let i = 0; i < 13; i++) {
      const vx = (Math.random() - .56) * 170;
      sparks.push({ x, y, vx, vy: -40 - Math.random() * 110, age: 0, gold, label: i === 0 });
    }
  }
  function jump() {
    if (time - takeoff < jumpTime || score === goal) return;
    takeoff = time;
    spray(82, water);
  }
  function key(event) {
    if (event.code !== 'ArrowUp' && (event.code !== 'Space' ||
        (event.target.closest('button') && !board.contains(event.target)))) return;
    event.preventDefault();
    if (!event.repeat) jump();
  }
  document.addEventListener('keydown', key);
  board.onpointerdown = event => {
    if (event.isPrimary && event.button === 0 && event.target.closest('button')) jump();
  };
  board.onclick = event => { if (!event.detail) jump(); };

  function update(now) {
    const dt = last ? Math.min((now - last) / 1000, .05) : 0;
    last = now;
    time += dt;
    const t = (time - takeoff) / jumpTime;
    if (t >= 1 && Number.isFinite(t)) {
      spray(95, water);
      takeoff = -Infinity;
    }
    const y = water - (t < 1 ? 4 * 122 * t * (1 - t) : Math.sin(time * 5) * 2);
    draw.background(time);
    if (time >= nextFish && score < goal) {
      fish.push({ x: 368, height: 110 + Math.random() * 34 });
      nextFish = time + 1.8 + Math.random() * .45;
      spray(368, water);
    }
    for (let i = fish.length - 1; i >= 0; i--) {
      const f = fish[i];
      f.x -= dt * 144;
      const arc = (f.x - 159) / 209;
      const fy = water - f.height * (1 - arc * arc);
      if (f.x < -32) fish.splice(i, 1);
      else if (t < 1 && Math.hypot((f.x - 105) / 49, (fy - y + 9) / 39) < 1) {
        fish.splice(i, 1);
        spray(f.x, fy, true);
        info.textContent = ++score + ' / ' + goal;
        if (score === goal) {
          finish = takeoff + jumpTime + .67;
          board.querySelectorAll('button').forEach(button => button.disabled = true);
          fish.length = 0;
          break;
        }
      } else draw.fish(f.x, fy, arc, time);
    }
    draw.otter(y, t, time);
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.age += dt;
      if (p.age > .63) sparks.splice(i, 1);
      else draw.particle(p);
    }
    draw.foreground(time);
    if (time < finish) frame = requestAnimationFrame(update);
    else {
      stop();
      board.querySelector('.jump').hidden = true;
      complete();
    }
  }
  function stop() {
    cancelAnimationFrame(frame);
    document.removeEventListener('keydown', key);
    board.onclick = board.onpointerdown = null;
  }
  frame = requestAnimationFrame(update);
  return stop;
}

function illustration(c) {
  const tau = 2 * Math.PI;
  const paths = new Map();
  function shape(path, color, stroke, weight = 1.6) {
    if (!paths.has(path)) paths.set(path, new Path2D(path));
    const p = paths.get(path);
    if (color) { c.fillStyle = color; c.fill(p); }
    if (stroke) { c.lineWidth = weight; c.strokeStyle = stroke; c.stroke(p); }
  }
  function oval(x,y,w,h,color,angle = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x,y,w,h,angle,0,tau);
    c.fill();
  }
  function gradient(y, end, ...colors) {
    const g = c.createLinearGradient(0,y,0,end);
    colors.forEach((v,i) => g.addColorStop(i / (colors.length - 1),v));
    return g;
  }
  const sky = gradient(0,177,'#343975','#a373a7','#ffab93','#ffe396');
  const stream = gradient(173,320,'#79d3c4','#2387a2','#145280','#102550');
  const fur = gradient(-36,17,'#d58a51','#955034','#62302a');
  const scales = gradient(-10,11,'#ff7839','#ffc536','#fff3b7');
  const glow = c.createRadialGradient(284,84,20,284,84,87);
  glow.addColorStop(0,'#ffefb685');
  glow.addColorStop(1,'#ffde9800');
  c.lineCap = c.lineJoin = 'round';
  function glint(x,y,size) {
    c.save();
    c.translate(x,y);
    c.scale(size,size);
    shape('M0 -1Q.08 -.08 .74 0Q.08 .08 0 1Q-.08 .08 -.74 0Q-.08 -.08 0 -1','#fffcc9');
    c.restore();
  }
  function background(time) {
    c.fillStyle = sky;
    c.fillRect(0,0,400,182);
    c.fillStyle = glow;
    c.fillRect(0,0,400,182);
    oval(284,84,32,32,'#fff5cd');
    for (let i = 0; i < 23; i++) {
      glint(wrap(i*157-time*3,400),9+i*41%84,2.4+Math.sin(time*2+i)*1.6);
    }
    for (let layer = 0; layer < 2; layer++) {
      c.save();
      c.translate(-wrap(time*(6+layer*7),400),layer*25);
      for (let i = 0; i < 2; i++) {
        shape('M0 119Q56 93 131 133T265 131T400 119V183H0Z',layer ? '#396982' : '#79658b');
        c.translate(400,0);
      }
      c.restore();
    }
    for (let i = 0; i < 10; i++) {
      c.save();
      c.translate(wrap(i*56-time*31,560)-74,177);
      const s = [1,.34,.54,.25,.3,.76,.53,.26,.4,.6][i];
      c.scale(s,s);
      shape('M-6 0Q4 -39 -26 -67Q-12 -63 -4 -52L-1 -85L4 -35L23 -58Q4 -31 7 0','#253957');
      for (let j = 0; j < 5; j++) {
        const x = [0,-26,24,-11,11][j], y = [-88,-64,-62,-72,-77][j];
        oval(x,y,25,18,'#9b5279');
        oval(x-2,y-5,24,16,'#df7491');
        oval(x+3,y-12,16,10,'#ffb0ac');
      }
      c.restore();
    }
    for (let i = 0; i < 25; i++) {
      oval(wrap(i*20-time*31,500)-50,178,28,8+i*7%16,i%3 ? '#174863' : '#226472');
    }
    c.fillStyle = stream;
    c.fillRect(0,177,400,143);
    for (let i = 0; i < 21; i++) {
      const x = 284+Math.sin(i*9+time)*i*1.6;
      oval(x,178+i*3,8+i*11%21,1,'#ffe2a37d');
    }
    for (let i = 0; i < 68; i++) {
      const y = 181+i*37%138;
      const x = wrap(i*173-time*(y-139),480)-40;
      oval(x,y,4+i%22,.6+i%3*.35,i%3 ? '#aef8ee66' : '#18386f63');
      if (!(i%9)) glint(x,y,3+Math.sin(i+time*4)*2);
    }
  }
  function fish(x,y,arc,time) {
    c.save();
    c.translate(x,y);
    c.rotate(arc*.86);
    c.save();
    c.rotate(Math.sin(time*15)*.16);
    shape('M8 0L25 -11Q21 0 25 11Z','#ff8239','#fff1ac');
    c.restore();
    shape('M-6 -7Q-2 -17 9 -14L6 -6','#ff8243','#ffedaa');
    oval(0,2,17,11,'#52253b77');
    shape('M-18 0Q-7 -20 16 0Q-7 21 -18 0Z',scales,'#fff6bc',2);
    oval(-9,-2,2.7,2.9,'#301e35');
    oval(-10,-3,1,1,'white');
    oval(2,2,5,2.7,'#eb702c',.48);
    glint(6,-16,5+Math.sin(time*8)*2);
    c.restore();
  }
  function otter(y,t,time) {
    const dark = '#4d2729', cream = '#ffe1b3';
    oval(78,water+6,53,6,'#04284b61');
    c.save();
    c.translate(83,y);
    c.rotate(t < 1 ? (t-.5)*1.52 : -.09);
    c.save();
    c.translate(-21,1);
    c.rotate(Math.sin(time*7)*.21);
    shape('M4 10Q-30 12 -51 -4Q-56 -10 -45 -7Q-22 0 4 -7Z','#85422e',dark,2);
    c.restore();
    shape('M-32 0C-28 -18 2 -19 20 -16L27 3Q19 22 -21 13Q-34 10 -32 0Z',fur,dark,2);
    oval(8,6,18,8,cream,-.19);
    oval(-23,10,10,5,dark,-.5);
    oval(8,8,10,5,dark,.24);
    oval(32,-29,6,7,dark);
    oval(20,-13,24,22,dark);
    oval(20,-13,22,20,fur);
    oval(2,-24,7,7,dark);
    oval(3,-24,5,5,'#da8854');
    oval(4,-23,3,3,'#824135');
    oval(25,-5,18,11,cream);
    oval(37,-6,9,7,cream);
    for (const x of [16,36]) {
      oval(x,-17,3.3,4.2,'#241527');
      oval(x+1,-18.5,1.3,1.3,'white');
    }
    oval(10,-10,4,2.4,'#fc957f');
    oval(29,-10,5,3.4,'#30202b');
    shape('M29 -8Q29 -2 23 -4M29 -7Q31 -2 35 -5',null,dark,1.5);
    shape('M17 -6L3 -8M17 -3L3 0M40 -7L51 -9M40 -4L51 -2',null,'#fff4d7',1.25);
    c.restore();
    if (y > water-17) {
      oval(63,water+8,55,5,'#47bcd1');
      oval(67,water+6,46,2,'#b3fff2');
      oval(28,water,15,1.5,'white');
    }
  }
  function particle({x,y,vx,vy,age,gold,label}) {
    const a = 1-age/.63;
    c.globalAlpha = a;
    if (gold) {
      glint(x+vx*age,y+vy*age,8*a);
      if (label) {
        c.fillStyle = '#fff6b8';
        c.font = 'bold 22px DM, sans-serif';
        c.fillText('+1',x-11,y-26-age*54);
      }
    } else oval(x+vx*age,y+vy*age+260*age*age,2*a,4*a,'#ceffff',vx*.008);
    c.globalAlpha = 1;
  }
  function foreground(time) {
    for (let i = 0; i < 5; i++) {
      const x = wrap(i*141-time*185,705)-65;
      for (let j = -3; j < 4; j++) {
        oval(x+j*7,322,5,21+(j+i+3)*11%21,j%2 ? '#0d3154' : '#13536a',j*.29);
      }
      oval(x,295,4,9,'#f1a184');
    }
  }
  return { background, fish, otter, particle, foreground };
}
