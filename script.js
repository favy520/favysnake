const startOverlay = document.querySelector('#start-overlay');
const startButton = document.querySelector('#start-button');
let hasStarted = false;

function startGame() {
  hasStarted = true;
  if (startOverlay) startOverlay.hidden = true;
  isPaused = false;
  previousTime = performance.now();
  updateUi();
  draw();
  canvas.focus({ preventScroll: true });
}

if (startButton) {
  startButton.addEventListener('click', startGame);
}if (!hasStarted) {
  isPaused = true;
  if (startOverlay) startOverlay.hidden = false;
}
