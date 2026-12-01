import { DIRECTIONS } from './model.js';

export function createSnakeController(model, view) {
    let lastMoveTime = 0;
    let animationFrameId = null;

    function startLoop() {
        if (animationFrameId !== null) {
            cancelAnimationFrame(animationFrameId);
        }
        lastMoveTime = 0;
        animationFrameId = requestAnimationFrame(tick);
    }

    function tick(currentTime) {
        const stateBefore = model.getState();

        if (!stateBefore.paused && !stateBefore.gameOver) {
            if (lastMoveTime === 0) {
                lastMoveTime = currentTime;
            }
            const interval = model.getMoveInterval();
            if (currentTime - lastMoveTime >= interval) {
                // Предотвращаем рывок после сворачивания вкладки.
                if (currentTime - lastMoveTime > interval * 3) {
                    lastMoveTime = currentTime;
                } else {
                    lastMoveTime += interval;
                }
                model.step();
            }
        } else {
            lastMoveTime = currentTime;
        }

        const currentState = model.getState();
        view.render(currentState);

        if (currentState.gameOver) {
            animationFrameId = null;
            return;
        }

        animationFrameId = requestAnimationFrame(tick);
    }

    function restartGame() {
        model.reset();
        view.render(model.getState());
        startLoop();
    }

    function handleTogglePause() {
        model.togglePause();
        lastMoveTime = 0;
        view.render(model.getState());
    }

    function handleSpeedChange() {
        model.setSpeed(view.speedSelectEl.value);
        view.speedSelectEl.blur();
    }

    function handleKeyDown(event) {
        if (event.code === 'Space') {
            event.preventDefault();
            handleTogglePause();
            return;
        }

        const direction = DIRECTIONS[event.code] || DIRECTIONS[event.key];
        if (!direction) {
            return;
        }
        event.preventDefault();
        model.queueDirection(direction);
    }

    function init() {
        document.addEventListener('keydown', handleKeyDown);
        view.speedSelectEl.addEventListener('change', handleSpeedChange);
        view.pauseBtn.addEventListener('click', handleTogglePause);
        view.resumeBtn.addEventListener('click', handleTogglePause);
        view.restartBtn.addEventListener('click', restartGame);
        view.newGameBtn.addEventListener('click', restartGame);

        view.render(model.getState());
        startLoop();
    }

    return { init };
}
