function draw() {
  const background = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  background.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
  background.addColorStop(0.5, 'rgba(255, 232, 236, 0.72)');
  background.addColorStop(1, 'rgba(255, 214, 221, 0.82)');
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

  // Glass specular highlight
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

    // Subtle glass top gloss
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
