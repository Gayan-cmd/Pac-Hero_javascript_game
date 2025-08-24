// game.js

// Canvas
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// HUD
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const badgePaused = document.getElementById('badgePaused');
const badgeExited = document.getElementById('badgeExited');
const badgeGameOver = document.getElementById('badgeGameOver');
const badgeWin = document.getElementById('badgeWin');

// Buttons
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const exitBtn = document.getElementById('exitBtn');
const muteBtn = document.getElementById('muteBtn');

// Config
const TILE_SIZE = 24;
const ROWS = 20;
const COLS = 28;
canvas.width = COLS * TILE_SIZE;
canvas.height = ROWS * TILE_SIZE;

const COLORS = {
  wall: '#1a237e',
  pellet: '#ffd54d',
  special: '#ff3defff', // special pellet color
  empty: '#000000',
  pacman: '#ffeb3b',
  ghost1: '#e91e63',
  ghost2: '#00e5ff',
  ghost3: '#ff9100',
};

// Audio
const sound = {
  muted: false,
  start: new Audio('./assets/start.wav'),
  pellet: new Audio('./assets/pellet.wav'),
  special: new Audio('./assets/special.wav'), // optional; falls back to pellet if missing
  death: new Audio('./assets/death.wav'),
  win: new Audio('./assets/win.wav'),
  pause: new Audio('./assets/pause.wav'),
  exit: new Audio('./assets/exit.wav'),
};
Object.entries(sound).forEach(([k, s]) => {
  if (s instanceof HTMLAudioElement) {
    s.preload = 'auto';
    s.volume = k === 'special' ? 0.9 : 0.7;
  }
});
function play(name) {
  const a = sound[name] instanceof HTMLAudioElement
    ? sound[name]
    : (name === 'special' ? sound.pellet : null);
  if (!a || sound.muted) return;
  try { a.currentTime = 0; a.play(); } catch {}
}

// Game state
let gameOver = false;
let paused = true;  // start paused
let exited = false;

// Map: 0 empty, 1 wall, 2 pellet, 3 special pellet
const map = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,2,2,2,2,2,2,1,2,2,2,2,2,3,2,2,2,2,2,1,2,2,2,2,2,2,2,1],
  [1,2,1,1,1,2,2,1,2,1,1,1,2,1,2,1,1,1,2,1,2,2,1,1,1,2,2,1],
  [1,2,2,2,1,2,2,2,2,2,1,2,2,1,2,2,1,2,2,2,2,2,1,2,2,2,2,1],
  [1,2,1,2,1,1,1,1,1,2,1,2,2,2,2,2,1,2,1,1,1,1,1,2,1,2,2,1],
  [1,2,1,2,2,2,2,2,1,2,1,1,1,0,0,1,1,2,1,2,2,2,2,2,1,2,2,1],
  [1,2,1,1,1,1,1,2,1,2,1,2,2,0,0,2,2,2,1,2,1,1,1,1,1,2,2,1],
  [1,2,2,2,2,2,1,2,2,2,1,2,1,0,0,1,2,2,1,2,2,2,2,2,1,2,2,1],
  [1,2,1,1,1,2,1,1,1,2,1,2,1,0,0,1,2,1,1,2,1,1,1,2,1,2,1,1],
  [1,2,2,2,1,2,2,2,2,2,1,2,2,3,2,2,2,2,1,2,2,2,1,2,2,2,2,1],
  [1,1,1,2,1,1,1,1,1,2,1,1,2,0,0,2,1,1,1,2,1,1,1,1,1,2,1,1],
  [1,2,2,2,2,2,2,1,2,2,2,1,2,2,2,2,1,2,2,2,2,2,2,1,2,2,2,1],
  [1,2,1,1,1,2,2,1,2,1,2,1,1,1,1,1,1,2,1,2,2,1,1,1,2,2,1,1],
  [1,2,2,2,1,2,2,2,2,1,2,2,2,2,3,2,2,1,2,2,2,2,1,2,2,2,2,1],
  [1,1,2,1,1,2,1,1,2,1,1,1,2,0,0,2,1,1,1,2,1,1,2,1,1,2,1,1],
  [1,2,2,2,2,2,1,2,2,2,2,1,2,2,2,2,1,2,2,2,2,2,1,2,2,2,2,1],
  [1,2,1,1,1,1,1,2,1,1,2,1,1,0,0,1,1,2,1,1,1,1,1,2,1,1,2,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3,2,2,2,2,2,2,2,2,2,1],
  [1,2,2,2,2,2,2,1,1,1,2,2,2,2,2,2,2,1,1,1,2,2,2,2,2,2,2,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

// Utils
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const tileIsWall = (r, c) => r < 0 || c < 0 || r >= ROWS || c >= COLS || map[r][c] === 1;

function remainingPellets() {
  // Count both normal and special pellets
  let count = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (map[r][c] === 2 || map[r][c] === 3) count++;
    }
  }
  return count;
}

// Player
const player = {
  row: 1,
  col: 1,
  x: 1 * TILE_SIZE + TILE_SIZE / 2,
  y: 1 * TILE_SIZE + TILE_SIZE / 2,
  radius: TILE_SIZE * 0.5,
  speed: 2.8,
  dir: { x: 0, y: 0 },
  nextDir: { x: 0, y: 0 },
  lives: 3,
  score: 0,
};

// Ghosts
const ghosts = [
  { row: 17, col: 14, x: 0, y: 0, speed: 3.0, color: COLORS.ghost1, dir: { x: 0, y: 0 } },
  { row: 17, col: 13, x: 0, y: 0, speed: 2.6, color: COLORS.ghost2, dir: { x: 0, y: 0 } },
  { row: 17, col: 15, x: 0, y: 0, speed: 2.9, color: COLORS.ghost3, dir: { x: 0, y: 0 } },
];

function placeActors() {
  player.x = player.col * TILE_SIZE + TILE_SIZE / 2;
  player.y = player.row * TILE_SIZE + TILE_SIZE / 2;
  ghosts.forEach(g => {
    g.x = g.col * TILE_SIZE + TILE_SIZE / 2;
    g.y = g.row * TILE_SIZE + TILE_SIZE / 2;
  });
}
placeActors();

// Randomly scatter special pellets across the maze
// count: how many to place; avoidCells: array of {r,c} to exclude
function scatterSpecialPellets(count = 10, avoidCells = []) {
  // Build a list of candidate cells (currently normal pellets)
  const candidates = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (map[r][c] === 2) {
        candidates.push({ r, c });
      }
    }
  }

  // Remove avoid cells (player/ghost starts, etc.)
  const avoidSet = new Set(avoidCells.map(p => `${p.r},${p.c}`));
  const filtered = candidates.filter(p => !avoidSet.has(`${p.r},${p.c}`));

  // Shuffle filtered candidates (Fisher–Yates)
  for (let i = filtered.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [filtered[i], filtered[j]] = [filtered[j], filtered[i]];
  }

  const toPlace = Math.min(count, filtered.length);
  for (let i = 0; i < toPlace; i++) {
    const { r, c } = filtered[i];
    map[r][c] = 3; // special pellet
  }
}

// Input
window.addEventListener('keydown', (e) => {
  if (gameOver || exited) return;
  const k = e.key.toLowerCase();
  if (['arrowup', 'w'].includes(k)) player.nextDir = { x: 0, y: -1 };
  if (['arrowdown', 's'].includes(k)) player.nextDir = { x: 0, y: 1 };
  if (['arrowleft', 'a'].includes(k)) player.nextDir = { x: -1, y: 0 };
  if (['arrowright', 'd'].includes(k)) player.nextDir = { x: 1, y: 0 };
  if (k === 'r') restartGame();
});

// Buttons
startBtn.addEventListener('click', () => {
  if (gameOver || exited) return;
  paused = !paused;
  updateBadges();
  play('pause');
  if (!paused) play('start');
});

restartBtn.addEventListener('click', restartGame);

exitBtn.addEventListener('click', () => {
  exited = true;
  paused = true;
  updateBadges();
  play('exit');
});

muteBtn.addEventListener('click', () => {
  sound.muted = !sound.muted;
  muteBtn.textContent = sound.muted ? '🔈 Unmute' : '🔊 Mute';
});

// Restart
function restartGame() {
  // Reset pellets: convert any non-wall, non-empty tile back to normal pellet (2)
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (map[r][c] !== 1 && map[r][c] !== 0) map[r][c] = 2;
    }
  }

  // Scatter extra specials randomly across the mesh
  scatterSpecialPellets(
    12, // how many specials to add on restart
    [
      { r: 1, c: 1 },     // player start
      { r: 17, c: 14 },   // ghost 1 start
      { r: 17, c: 13 },   // ghost 2 start
      { r: 17, c: 15 },   // ghost 3 start
    ]
  );

  player.row = 1; player.col = 1;
  player.score = 0; scoreEl.textContent = '0';
  player.lives = 3; livesEl.textContent = '3';
  gameOver = false; paused = false; exited = false;
  player.dir = { x: 0, y: 0 };
  player.nextDir = { x: 0, y: 0 };
  ghosts[0].row = 17; ghosts.col = 14;
  ghosts.row = 17; ghosts.col = 13;
  ghosts.row = 17; ghosts.col = 15;
  placeActors();
  updateBadges();
  play('start');
}

// Badges
function updateBadges() {
  badgePaused.classList.toggle('hidden', !paused || gameOver || exited);
  badgeExited.classList.toggle('hidden', !exited);
  badgeGameOver.classList.toggle('hidden', !gameOver);
  badgeWin.classList.add('hidden');
}

// Movement helpers
function canEnter(row, col) { return !tileIsWall(row, col); }

function tryApplyNextDir() {
  const nr = player.row + player.nextDir.y;
  const nc = player.col + player.nextDir.x;
  if (canEnter(nr, nc)) player.dir = { ...player.nextDir };
}

function snapToGridIfCentered() {
  const targetX = player.col * TILE_SIZE + TILE_SIZE / 2;
  const targetY = player.row * TILE_SIZE + TILE_SIZE / 2;
  const dx = Math.abs(player.x - targetX);
  const dy = Math.abs(player.y - targetY);
  if (dx <= 1 && dy <= 1) {
    player.x = targetX; player.y = targetY;
    tryApplyNextDir();
  }
}

function movePlayer() {
  snapToGridIfCentered();
  const nextX = player.x + player.dir.x * player.speed;
  const nextY = player.y + player.dir.y * player.speed;

  if (player.dir.x !== 0) {
    const sign = Math.sign(player.dir.x);
    const edge = nextX + sign * player.radius;
    const tileEdgeCol = Math.floor(edge / TILE_SIZE);
    if (!tileIsWall(player.row, tileEdgeCol)) {
      player.x = nextX;
    } else {
      player.x = player.col * TILE_SIZE + TILE_SIZE / 2;
      player.dir = { x: 0, y: 0 };
    }
    player.col = clamp(Math.floor(player.x / TILE_SIZE), 0, COLS - 1);
  }

  if (player.dir.y !== 0) {
    const sign = Math.sign(player.dir.y);
    const edge = nextY + sign * player.radius;
    const tileEdgeRow = Math.floor(edge / TILE_SIZE);
    if (!tileIsWall(tileEdgeRow, player.col)) {
      player.y = nextY;
    } else {
      player.y = player.row * TILE_SIZE + TILE_SIZE / 2;
      player.dir = { x: 0, y: 0 };
    }
    player.row = clamp(Math.floor(player.y / TILE_SIZE), 0, ROWS - 1);
  }

  // Eat pellet or special
  const cell = map[player.row][player.col];
  if (cell === 2) {
    map[player.row][player.col] = 0;
    player.score += 10;
    scoreEl.textContent = player.score;
    play('pellet');
  } else if (cell === 3) {
    map[player.row][player.col] = 0;
    player.score += 50;
    scoreEl.textContent = player.score;
    play('special');
  }
}

function randomGhostDir(g) {
  const options = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 },
  ].filter(d => canEnter(g.row + d.y, g.col + d.x));
  if (options.length === 0) return { x: 0, y: 0 };
  const notReverse = options.filter(d => !(d.x === -g.dir.x && d.y === -g.dir.y));
  const choices = notReverse.length ? notReverse : options;
  return choices[Math.floor(Math.random() * choices.length)];
}

function moveGhosts() {
  ghosts.forEach(g => {
    const centerX = g.col * TILE_SIZE + TILE_SIZE / 2;
    const centerY = g.row * TILE_SIZE + TILE_SIZE / 2;
    const dx = Math.abs(g.x - centerX);
    const dy = Math.abs(g.y - centerY);
    if (dx < 1 && dy < 1) {
      g.x = centerX; g.y = centerY;
      if (Math.random() < 0.25 || !canEnter(g.row + g.dir.y, g.col + g.dir.x)) {
        g.dir = randomGhostDir(g);
      }
    }

    const nextX = g.x + g.dir.x * g.speed;
    const nextY = g.y + g.dir.y * g.speed;

    const edgeCol = Math.floor((nextX + Math.sign(g.dir.x || 1) * (TILE_SIZE * 0.4)) / TILE_SIZE);
    const edgeRow = Math.floor((nextY + Math.sign(g.dir.y || 1) * (TILE_SIZE * 0.4)) / TILE_SIZE);

    if (!tileIsWall(g.row, edgeCol) && !tileIsWall(edgeRow, g.col)) {
      g.x = nextX; g.y = nextY;
    } else {
      g.dir = randomGhostDir(g);
    }

    g.col = clamp(Math.floor(g.x / TILE_SIZE), 0, COLS - 1);
    g.row = clamp(Math.floor(g.y / TILE_SIZE), 0, ROWS - 1);

    // Collision with player
    const dist2 = (g.x - player.x) ** 2 + (g.y - player.y) ** 2;
    const hitRadius = (player.radius + TILE_SIZE * 0.35);
    if (!gameOver && dist2 <= hitRadius * hitRadius) {
      loseLife();
    }
  });
}

function loseLife() {
  player.lives -= 1;
  livesEl.textContent = player.lives;
  play('death');

  if (player.lives <= 0) {
    gameOver = true;
    paused = true;
    updateBadges();
    return;
  }

  // Reset positions
  player.row = 1; player.col = 1;
  ghosts[0].row = 17; ghosts.col = 14;
  ghosts.row = 17; ghosts.col = 13;
  ghosts.row = 17; ghosts.col = 15;
  placeActors();
  player.dir = { x: 0, y: 0 };
  player.nextDir = { x: 0, y: 0 };

  // Brief pause after hit
  paused = true;
  updateBadges();
  setTimeout(() => { if (!gameOver && !exited) { paused = false; updateBadges(); } }, 600);
}

// Drawing
function drawMap() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const x = c * TILE_SIZE;
      const y = r * TILE_SIZE;
      ctx.fillStyle = COLORS.empty;
      ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

      if (map[r][c] === 1) {
        ctx.fillStyle = COLORS.wall;
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
      } else if (map[r][c] === 2) {
        // normal pellet
        ctx.fillStyle = COLORS.pellet;
        ctx.beginPath();
        ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2, TILE_SIZE * 0.12, 0, Math.PI * 2);
        ctx.fill();
      } else if (map[r][c] === 3) {
        // special pellet (bigger, blue, slight glow)
        ctx.fillStyle = COLORS.special;
        ctx.beginPath();
        ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2, TILE_SIZE * 0.22, 0, Math.PI * 2);
        ctx.shadowColor = COLORS.special;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
  }
}

// Pac-Man visuals
let globalTime = 0;
function mouthAngle(time) { return 0.18 + Math.abs(Math.sin(time * 0.008)) * 0.17; }
function getPlayerDirAngle() {
  if (player.dir.x === -1) return Math.PI;
  if (player.dir.y === -1) return -Math.PI / 2;
  if (player.dir.y === 1) return Math.PI / 2;
  return 0;
}
function drawPlayer() {
  const angle = mouthAngle(globalTime);
  const dirAngle = getPlayerDirAngle();

  // body
  ctx.fillStyle = COLORS.pacman;
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fill();

  // mouth cut
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.moveTo(player.x, player.y);
  ctx.arc(player.x, player.y, player.radius + 0.5, dirAngle - angle, dirAngle + angle, false);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // eye
  const eyeDirAngle = dirAngle - Math.PI / 2;
  const eyeOffsetR = player.radius * 0.45;
  const eyeX = player.x + Math.cos(eyeDirAngle) * eyeOffsetR;
  const eyeY = player.y + Math.sin(eyeDirAngle) * eyeOffsetR;

  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, player.radius * 0.17, 0, Math.PI * 2);
  ctx.fill();
}

function drawGhosts() {
  ghosts.forEach(g => {
    const r = TILE_SIZE * 0.4;
    ctx.fillStyle = g.color;

    // body
    ctx.beginPath();
    ctx.arc(g.x, g.y, r, Math.PI, 0);
    ctx.lineTo(g.x + r, g.y + r * 0.8);
    const feet = 4;
    for (let i = feet; i >= 0; i--) {
      const fx = g.x - r + (i * (2 * r / feet));
      const fy = g.y + r * 0.8 + (i % 2 === 0 ? r * 0.2 : 0);
      ctx.lineTo(fx, fy);
    }
    ctx.closePath();
    ctx.fill();

    // eyes
    const dir = g.dir.x !== 0 || g.dir.y !== 0 ? g.dir : { x: 1, y: 0 };
    const eyeDX = Math.sign(dir.x) * r * 0.15;
    const eyeDY = Math.sign(dir.y) * r * 0.15;
    const eyeOffsetX = r * 0.4;
    const eyeOffsetY = -r * 0.1;

    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(g.x - eyeOffsetX, g.y + eyeOffsetY, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(g.x + eyeOffsetX, g.y + eyeOffsetY, r * 0.28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(g.x - eyeOffsetX + eyeDX, g.y + eyeOffsetY + eyeDY, r * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(g.x + eyeOffsetX + eyeDX, g.y + eyeOffsetY + eyeDY, r * 0.12, 0, Math.PI * 2);
    ctx.fill();
  });
}

// Loop
let lastTime = 0;
function gameLoop(t) {
  const dt = t - lastTime;
  lastTime = t;
  globalTime += dt;

  if (!gameOver && !paused && !exited) {
    movePlayer();
    moveGhosts();
  }

  // Win check (includes specials)
  if (!gameOver && remainingPellets() === 0) {
    gameOver = true;
    paused = true;
    updateBadges();
    play('win');
  }

  // Draw
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawMap();
  drawPlayer();
  drawGhosts();

  // Badges for states
  badgeWin.classList.toggle('hidden', !(gameOver && remainingPellets() === 0));

  requestAnimationFrame(gameLoop);
}

// Initial scatter at first load (optional but enabled)
scatterSpecialPellets(
  10,
  [
    { r: player.row, c: player.col },
    { r: 17, c: 14 }, { r: 17, c: 13 }, { r: 17, c: 15 }
  ]
);

updateBadges();
requestAnimationFrame(gameLoop);
