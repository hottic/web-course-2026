export function createSnakeView() {
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('score-value');
    const bestEl = document.getElementById('best-value');
    const finalScoreEl = document.getElementById('final-score');
    const pauseOverlayEl = document.getElementById('pause-overlay');
    const gameOverOverlayEl = document.getElementById('gameover-overlay');
    const speedSelectEl = document.getElementById('speed-select');
    const pauseBtn = document.getElementById('pause-btn');
    const resumeBtn = document.getElementById('resume-btn');
    const restartBtn = document.getElementById('restart-btn');
    const newGameBtn = document.getElementById('new-game-btn');

    function drawGrid(gridSize, cellSize) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1;
        for (let i = 1; i < gridSize; i += 1) {
            const pos = i * cellSize;
            ctx.beginPath();
            ctx.moveTo(pos, 0);
            ctx.lineTo(pos, canvas.height);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(0, pos);
            ctx.lineTo(canvas.width, pos);
            ctx.stroke();
        }
    }

    function drawFruit(fruit, cellSize) {
        if (!fruit) {
            return;
        }
        const centerX = fruit.x * cellSize + cellSize / 2;
        const centerY = fruit.y * cellSize + cellSize / 2;
        const radius = cellSize * 0.38;

        ctx.fillStyle = fruit.color;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = fruit.accent;
        ctx.beginPath();
        ctx.arc(centerX - radius * 0.28, centerY - radius * 0.28, radius * 0.28, 0, Math.PI * 2);
        ctx.fill();
    }

    function drawSnake(snake, direction, cellSize) {
        snake.forEach((segment, index) => {
            const x = segment.x * cellSize + 1;
            const y = segment.y * cellSize + 1;
            const size = cellSize - 2;

            ctx.fillStyle = index === 0 ? '#22c55e' : '#16a34a';
            ctx.beginPath();
            ctx.roundRect(x, y, size, size, index === 0 ? 6 : 4);
            ctx.fill();

            if (index === 0) {
                drawEyes(segment, direction, cellSize);
            }
        });
    }

    function drawEyes(head, direction, cellSize) {
        const cx = head.x * cellSize + cellSize / 2;
        const cy = head.y * cellSize + cellSize / 2;
        const offsetForward = direction.x !== 0 ? direction.x * 3 : 0;
        const offsetVertical = direction.y !== 0 ? direction.y * 3 : 0;

        ctx.fillStyle = '#0f172a';
        const eyeRadius = 2.2;

        if (direction.x !== 0) {
            ctx.beginPath();
            ctx.arc(cx + offsetForward, cy - 4, eyeRadius, 0, Math.PI * 2);
            ctx.arc(cx + offsetForward, cy + 4, eyeRadius, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.beginPath();
            ctx.arc(cx - 4, cy + offsetVertical, eyeRadius, 0, Math.PI * 2);
            ctx.arc(cx + 4, cy + offsetVertical, eyeRadius, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function render(state) {
        drawGrid(state.gridSize, state.cellSize);
        drawFruit(state.fruit, state.cellSize);
        drawSnake(state.snake, state.direction, state.cellSize);

        scoreEl.textContent = String(state.score);
        bestEl.textContent = String(state.bestScore);
        finalScoreEl.textContent = String(state.score);

        pauseOverlayEl.hidden = !state.paused || state.gameOver;
        gameOverOverlayEl.hidden = !state.gameOver;
        pauseBtn.textContent = state.paused ? 'Продолжить' : 'Пауза';
        pauseBtn.disabled = state.gameOver;
    }

    return {
        speedSelectEl,
        pauseBtn,
        resumeBtn,
        restartBtn,
        newGameBtn,
        render,
    };
}
