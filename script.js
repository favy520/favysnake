const canvas = document.querySelector('#game-board');
const context = canvas.getContext('2d');
const scoreValue = document.querySelector('#score-value');
const highScoreValue = document.querySelector('#high-score-value');
const statusLabel = document.querySelector('#status-label');
const pauseButton = document.querySelector('#pause-button');
const restartButton = document.querySelector('#restart-button');
const modal = document.querySelector('#game-over-modal');
const finalScore = document.querySelector('#final-score');
const gameOverCopy = document.querySelector('#game-over-copy');
const replayButton = document.querySelector('#replay-button');
const directionButtons = document.querySelectorAll('[data-direction]');
const modeButtons = document.querySelectorAll('[data-mode]');

const GRID_SIZE = 20;
const CELL_SIZE = canvas.width / GRID_SIZE;
const HIGH_SCORE_KEY = 'snake-best-score';
const MODE_KEY = 'snake-mode';
const SWIPE_THRESHOLD = 24;

const modes = {
  easy: { label: 'Easy', startSpeed: 185, minSpeed: 118, speedStep: 2 },
  normal: { label: 'Normal', startSpeed: 148, minSpeed: 72, speedStep: 4 },
  hard: { label: 'Hard', startSpeed: 105, minSpeed: 48, speedStep: 7 },
};

const directions = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

let snake;
let food;
let direction;
let queuedDirection;
let score;
let highScore = readHighScore();
let modeKey = readMode();
let speed;
let isPaused;
let isGameOver;
let animationId;
let previousTime = 0;
let foodPulse = 0;
let touchStart = null;

function readHighScore() {
  try {
    return Number.parseInt(localStorage.getItem(HIGH_SCORE_KEY), 10) || 0;
  } catch {
    return 0;
  }
}

function saveHighScore() {
  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(highScore));
  } catch {
    // The game remains playable when browser storage is unavailable.
  }
}

function readMode() {
  try {
    const savedMode = localStorage.getItem(MODE_KEY);
    return modes[savedMode] ? savedMode : 'normal';
  } catch {
    return 'normal';
  }
}

function saveMode() {
  try {
    localStorage.setItem(MODE_KEY, modeKey);
  } catch {
    // Mode selection remains available when browser storage is unavailable.
  }
}

function formatScore(value) {
  return String(value).padStart(3, '0');
}

function resetGame() {
  cancelAnimationFrame(animationId);
  snake = [
    { x: 9, y: 10 },
    { x: 8, y: 10 },
    { x: 7, y: 10 },
    { x: 6, y: 10 },
  ];
  direction = directions.right;
  queuedDirection = directions.right;
  score = 0;
  speed = modes[modeKey].startSpeed;
  isPaused = false;
  isGameOver = false;
  previousTime = 0;
  foodPulse = 0;
  food = placeFood();
  modal.hidden = true;
  updateUi();
  draw();
  animationId = requestAnimationFrame(gameLoop);
  canvas.focus({ preventScroll: true });
}

function gameLoop(timestamp) {
  if (!isGameOver) {
    if (!isPaused && timestamp - previousTime >= speed) {
      previousTime = timestamp;
      tick();
    }
    animationId = requestAnimationFrame(gameLoop);
  }
}

function tick() {
  direction = queuedDirection;
  const head = snake[0];
  const nextHead = {
    x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
    y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
  };
  const ateFood = nextHead.x === food.x && nextHead.y === food.y;
  const nextSnake = [nextHead, ...snake];

  if (!ateFood) nextSnake.pop();

  const hitSelf = nextSnake.slice(1).some((segment) => segment.x === nextHead.x && segment.y === nextHead.y);

  if (hitSelf) {
    endGame();
    return;
  }

  snake = nextSnake;
  if (ateFood) {
    score += 1;
    const selectedMode = modes[modeKey];
    speed = Math.max(selectedMode.minSpeed, selectedMode.startSpeed - score * selectedMode.speedStep);
    foodPulse = 1;
    if (score > highScore) {
      highScore = score;
      saveHighScore();
    }
    food = placeFood();
  }

  updateUi();
  draw();
}

function placeFood() {
  const openCells = [];
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (!snake.some((segment) => segment.x === x && segment.y === y)) openCells.push({ x, y });
    }
  }
  return openCells[Math.floor(Math.random() * openCells.length)] || { x: 0, y: 0 };
}

function endGame() {
  isGameOver = true;
  statusLabel.textContent = 'Run complete';
  const liveDot = document.querySelector('.live-dot');
  if (liveDot) {
    liveDot.style.background = '#b8001c';
    liveDot.style.boxShadow = '0 0 0 4px rgba(184, 0, 28, 0.16), 0 0 14px rgba(184, 0, 28, 0.4)';
  }
  finalScore.textContent = formatScore(score);
  gameOverCopy.textContent = score === highScore && score > 0 ? 'New best run. The grid is yours.' : 'Your own path caught up with you.';
  modal.hidden = false;
  replayButton.focus({ preventScroll: true });
  draw();
}

function togglePause() {
  if (isGameOver) return;
  isPaused = !isPaused;
  if (!isPaused) previousTime = performance.now();
  updateUi();
  draw();
}

function updateUi() {
  scoreValue.textContent = formatScore(score);
  highScoreValue.textContent = formatScore(highScore);
  modeButtons.forEach((button) => {
    const isActive = button.dataset.mode === modeKey;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
  pauseButton.querySelector('span:last-child').textContent = isPaused ? 'Resume game' : 'Pause game';
  pauseButton.querySelector('.button-icon').textContent = isPaused ? '▶' : 'Ⅱ';
  statusLabel.textContent = isPaused ? 'Paused' : 'Playing';
  if (!isPaused && !isGameOver) {
    const liveDot = document.querySelector('.live-dot');
    if (liveDot) {
      liveDot.style.background = '#e60023';
      liveDot.style.boxShadow = '0 0 0 4px rgba(230, 0, 35, 0.18), 0 0 14px #e60023';
    }
  }
}

function setDirection(name) {
  if (isGameOver) return;
  const nextDirection = directions[name];
  const isReverse = nextDirection.x + direction.x === 0 && nextDirection.y + direction.y === 0;
  if (!isReverse) queuedDirection = nextDirection;
  if (isPaused) togglePause();
}

function getSwipeDirection(deltaX, deltaY) {
  if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < SWIPE_THRESHOLD) return null;
  if (Math.abs(deltaX) > Math.abs(deltaY)) return deltaX > 0 ? 'right' : 'left';
  return deltaY > 0 ? 'down' : 'up';
}

function draw() {
  const background = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  background.addColorStop(0, 'rgba(255, 255, 255, 0.88)');
  background.addColorStop(0.5, 'rgba(255, 232, 236, 0.78)');
  background.addColorStop(1, 'rgba(255, 214, 221, 0.86)');
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);

  drawGrid();
  drawFood();
  drawSnake();
  if (isPaused) drawPauseState();
}

function drawGrid() {
  context.save();
  context.strokeStyle = 'rgba(230, 0, 35, 0.08)';
  context.lineWidth = 1;
  for (let index = 1; index < GRID_SIZE; index += 1) {
    const position = index * CELL_SIZE + 0.5;
    context.beginPath();
    context.moveTo(position, 0);
    context.lineTo(position, canvas.height);
    context.stroke();
    context.beginPath();
    context.moveTo(0, position);
    context.lineTo(canvas.width, position);
    context.stroke();
  }
  context.restore();
}

function drawFood() {
  const centerX = food.x * CELL_SIZE + CELL_SIZE / 2;
  const centerY = food.y * CELL_SIZE + CELL_SIZE / 2;
  const pulse = Math.sin(performance.now() / 180) * 1.4 + foodPulse * 3.5;
  foodPulse = Math.max(0, foodPulse - 0.04);
  context.save();
  context.shadowColor = 'rgba(230, 0, 35, 0.45)';
  context.shadowBlur = 14 + pulse;
  context.fillStyle = '#e60023';
  context.beginPath();
  context.arc(centerX, centerY, CELL_SIZE * 0.28 + pulse * 0.25, 0, Math.PI * 2);
  context.fill();

  context.shadowBlur = 0;
  context.fillStyle = 'rgba(255, 255, 255, 0.65)';
  context.beginPath();
  context.arc(centerX - CELL_SIZE * 0.09, centerY - CELL_SIZE * 0.09, CELL_SIZE * 0.09, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawSnake() {
  snake.forEach((segment, index) => {
    const inset = index === 0 ? 2 : 3;
    const x = segment.x * CELL_SIZE + inset;
    const y = segment.y * CELL_SIZE + inset;
    const size = CELL_SIZE - inset * 2;
    context.save();
    context.fillStyle = index === 0 ? '#b8001c' : '#e60023';
    context.shadowColor = 'rgba(230, 0, 35, 0.26)';
    context.shadowBlur = index === 0 ? 12 : 6;
    roundedRect(x, y, size, size, index === 0 ? 7 : 6);
    context.fill();

    context.shadowBlur = 0;
    context.fillStyle = 'rgba(255, 255, 255, 0.26)';
    roundedRect(x + 2, y + 2, size - 4, size * 0.35, 3);
    context.fill();

    if (index === 0) drawSnakeEyes(x, y, size);
    context.restore();
  });
}

function drawSnakeEyes(x, y, size) {
  const eyeSize = 2.6;
  const isHorizontal = direction.x !== 0;
  const firstX = isHorizontal ? x + size * 0.62 : x + size * 0.28;
  const secondX = isHorizontal ? x + size * 0.62 : x + size * 0.62;
  const firstY = isHorizontal ? y + size * 0.28 : y + size * 0.38;
  const secondY = isHorizontal ? y + size * 0.66 : y + size * 0.38;
  context.fillStyle = '#ffffff';
  context.fillRect(firstX, firstY, eyeSize, eyeSize);
  context.fillRect(secondX, secondY, eyeSize, eyeSize);
}

function drawPauseState() {
  context.save();
  context.fillStyle = 'rgba(255, 255, 255, 0.62)';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#b8001c';
  context.font = '600 18px DM Mono, monospace';
  context.textAlign = 'center';
  context.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
  context.fillStyle = 'rgba(122, 0, 20, 0.72)';
  context.font = '500 12px DM Mono, monospace';
  context.fillText('Press space to resume', canvas.width / 2, canvas.height / 2 + 27);
  context.restore();
}

function roundedRect(x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

document.addEventListener('keydown', (event) => {
  const keyMap = {
    ArrowUp: 'up',
    w: 'up',
    W: 'up',
    ArrowDown: 'down',
    s: 'down',
    S: 'down',
    ArrowLeft: 'left',
    a: 'left',
    A: 'left',
    ArrowRight: 'right',
    d: 'right',
    D: 'right',
  };
  if (keyMap[event.key]) {
    event.preventDefault();
    setDirection(keyMap[event.key]);
  } else if (event.code === 'Space') {
    event.preventDefault();
    togglePause();
  } else if (event.key === 'Enter' && isGameOver) {
    resetGame();
  }
});

pauseButton.addEventListener('click', togglePause);
restartButton.addEventListener('click', resetGame);
replayButton.addEventListener('click', resetGame);
directionButtons.forEach((button) => {
  button.addEventListener('click', () => setDirection(button.dataset.direction));
});
modeButtons.forEach((button) => {
  button.addEventListener('click', () => {
    if (button.dataset.mode === modeKey) return;
    modeKey = button.dataset.mode;
    saveMode();
    resetGame();
  });
});
canvas.addEventListener('click', () => canvas.focus({ preventScroll: true }));
canvas.addEventListener('touchstart', (event) => {
  if (event.touches.length !== 1) {
    touchStart = null;
    return;
  }
  const [touch] = event.touches;
  touchStart = { x: touch.clientX, y: touch.clientY };
  event.preventDefault();
}, { passive: false });
canvas.addEventListener('touchmove', (event) => {
  if (touchStart) event.preventDefault();
}, { passive: false });
canvas.addEventListener('touchend', (event) => {
  if (!touchStart) return;
  const [touch] = event.changedTouches;
  const swipeDirection = getSwipeDirection(touch.clientX - touchStart.x, touch.clientY - touchStart.y);
  touchStart = null;
  event.preventDefault();
  if (swipeDirection) setDirection(swipeDirection);
}, { passive: false });
canvas.addEventListener('touchcancel', () => {
  touchStart = null;
}, { passive: true });

resetGame();
