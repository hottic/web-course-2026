const CODE_LENGTH = 4;

function generateSecretCode() {
    const digits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
    for (let i = digits.length - 1; i > 0; i--) {
        const randomIndex = Math.floor(Math.random() * (i + 1));
        const temp = digits[i];
        digits[i] = digits[randomIndex];
        digits[randomIndex] = temp;
    }
    return digits.slice(0, CODE_LENGTH).join('');
}

export function validateGuess(rawValue) {
    const value = String(rawValue).trim();

    if (!/^\d*$/.test(value)) {
        return { valid: false, error: 'Разрешены только цифры от 0 до 9.' };
    }
    if (value.length !== CODE_LENGTH) {
        return { valid: false, error: `Введите ровно ${CODE_LENGTH} цифры.` };
    }
    if (new Set(value).size !== CODE_LENGTH) {
        return { valid: false, error: 'Цифры не должны повторяться.' };
    }

    return { valid: true, value };
}

export function countBullsAndCows(secret, guess) {
    let bulls = 0;
    let cows = 0;

    for (let i = 0; i < CODE_LENGTH; i++) {
        if (guess[i] === secret[i]) {
            bulls += 1;
        } else if (secret.includes(guess[i])) {
            cows += 1;
        }
    }

    return { bulls, cows };
}

export function createGameModel() {
    let secretCode = '';
    let history = [];
    let isFinished = false;
    let status = { text: '', kind: '' };

    function startNewGame() {
        secretCode = generateSecretCode();
        history = [];
        isFinished = false;
        status = { text: '', kind: '' };
    }

    function submitGuess(rawValue) {
        if (isFinished) {
            return;
        }

        const check = validateGuess(rawValue);
        if (!check.valid) {
            status = { text: check.error, kind: 'is-error' };
            return;
        }

        const { bulls, cows } = countBullsAndCows(secretCode, check.value);
        history = [...history, { attemptNumber: history.length + 1, guess: check.value, bulls, cows }];

        if (bulls === CODE_LENGTH) {
            isFinished = true;
            status = {
                text: `Победа! Загаданное число ${secretCode} угадано за ${history.length} поп.`,
                kind: 'is-win',
            };
        } else {
            status = { text: '', kind: '' };
        }
    }

    function giveUp() {
        if (isFinished) {
            return;
        }
        isFinished = true;
        status = {
            text: `Вы сдались. Загаданное число было: ${secretCode}.`,
            kind: 'is-info',
        };
    }

    function getState() {
        return {
            history: [...history],
            attempts: history.length,
            isFinished,
            status: { ...status },
        };
    }

    startNewGame();

    return {
        startNewGame,
        submitGuess,
        giveUp,
        getState,
    };
}
