const GRID_SIZE = 24;
const CELL_SIZE = 20;
const INITIAL_LENGTH = 3;
const BEST_SCORE_KEY = 'snake-best-score-v1';

export const SPEED_INTERVALS = {
    slow: 190,
    normal: 135,
    fast: 90,
};

// Конфигурация плодов: цену (points) и рост (growth) можно менять в одном месте.
export const FRUIT_TYPES = {
    apple: { type: 'apple', points: 1, growth: 1, color: '#ef4444', accent: '#fca5a5' },
    berry: { type: 'berry', points: 3, growth: 2, color: '#a855f7', accent: '#e9d5ff' },
};

export const DIRECTIONS = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    KeyW: { x: 0, y: -1 },
    KeyS: { x: 0, y: 1 },
    KeyA: { x: -1, y: 0 },
    KeyD: { x: 1, y: 0 },
};

function loadBestScore() {
    try {
        return Number(localStorage.getItem(BEST_SCORE_KEY)) || 0;
    } catch {
        return 0;
    }
}

function saveBestScore(value) {
    try {
        localStorage.setItem(BEST_SCORE_KEY, String(value));
    } catch {
        // Ignore storage restrictions.
    }
}

export function createSnakeModel() {
    let snake = [];
    let direction = { x: 1, y: 0 };
    let directionQueue = [];
    let fruit = null;
    let score = 0;
    let bestScore = loadBestScore();
    let pendingGrowth = 0;
    let speedKey = 'normal';
    let paused = false;
    let gameOver = false;

    function isCellOccupied(x, y, ignoreTail = false) {
        const limit = ignoreTail ? snake.length - 1 : snake.length;
        for (let i = 0; i < limit; i += 1) {
            if (snake[i].x === x && snake[i].y === y) {
                return true;
            }
        }
        return false;
    }

    function spawnFruit() {
        const freeCells = [];
        for (let y = 0; y < GRID_SIZE; y += 1) {
            for (let x = 0; x < GRID_SIZE; x += 1) {
                if (!isCellOccupied(x, y)) {
                    freeCells.push({ x, y });
                }
            }
        }

        if (freeCells.length === 0) {
            gameOver = true;
            fruit = null;
            return;
        }

        const chosenCell = freeCells[Math.floor(Math.random() * freeCells.length)];
        const fruitConfig = Math.random() < 0.22 ? FRUIT_TYPES.berry : FRUIT_TYPES.apple;
        fruit = {
            x: chosenCell.x,
            y: chosenCell.y,
            ...fruitConfig,
        };
    }

    function reset() {
        const startY = Math.floor(GRID_SIZE / 2);
        const startX = Math.floor(GRID_SIZE / 3);

        snake = [];
        for (let i = 0; i < INITIAL_LENGTH; i += 1) {
            snake.push({ x: startX - i, y: startY });
        }

        direction = { x: 1, y: 0 };
        directionQueue = [];
        score = 0;
        pendingGrowth = 0;
        paused = false;
        gameOver = false;
        spawnFruit();
    }

    function setSpeed(nextSpeedKey) {
        if (SPEED_INTERVALS[nextSpeedKey]) {
            speedKey = nextSpeedKey;
        }
    }

    function getMoveInterval() {
        return SPEED_INTERVALS[speedKey];
    }

    function queueDirection(nextDir) {
        if (!nextDir || gameOver || paused) {
            return;
        }
        const lastPlanned = directionQueue.length > 0
            ? directionQueue[directionQueue.length - 1]
            : direction;

        const isOpposite = nextDir.x === -lastPlanned.x && nextDir.y === -lastPlanned.y;
        const isSame = nextDir.x === lastPlanned.x && nextDir.y === lastPlanned.y;
        if (isOpposite || isSame) {
            return;
        }

        if (directionQueue.length < 2) {
            directionQueue.push(nextDir);
        }
    }

    function togglePause() {
        if (!gameOver) {
            paused = !paused;
        }
    }

    function step() {
        if (gameOver || paused) {
            return;
        }

        if (directionQueue.length > 0) {
            direction = directionQueue.shift();
        }

        const head = snake[0];
        const nextHead = {
            x: head.x + direction.x,
            y: head.y + direction.y,
        };

        const outOfBounds =
            nextHead.x < 0 ||
            nextHead.y < 0 ||
            nextHead.x >= GRID_SIZE ||
            nextHead.y >= GRID_SIZE;

        const willEatFruit = fruit !== null && nextHead.x === fruit.x && nextHead.y === fruit.y;
        const willGrow = pendingGrowth > 0 || willEatFruit;

        if (outOfBounds || isCellOccupied(nextHead.x, nextHead.y, !willGrow)) {
            gameOver = true;
            return;
        }

        snake.unshift(nextHead);

        if (willEatFruit) {
            score += fruit.points;
            if (score > bestScore) {
                bestScore = score;
                saveBestScore(bestScore);
            }
            pendingGrowth += fruit.growth - 1;
            spawnFruit();
        } else if (pendingGrowth > 0) {
            pendingGrowth -= 1;
        } else {
            snake.pop();
        }
    }

    function getState() {
        return {
            gridSize: GRID_SIZE,
            cellSize: CELL_SIZE,
            snake: snake.map((segment) => ({ ...segment })),
            direction: { ...direction },
            fruit: fruit ? { ...fruit } : null,
            score,
            bestScore,
            paused,
            gameOver,
            speedKey,
        };
    }

    reset();

    return {
        reset,
        setSpeed,
        getMoveInterval,
        queueDirection,
        togglePause,
        step,
        getState,
    };
}
