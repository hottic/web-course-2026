function pluralize(count, one, few, many) {
    const mod100 = count % 100;
    const mod10 = count % 10;
    if (mod100 >= 11 && mod100 <= 14) {
        return many;
    }
    if (mod10 === 1) {
        return one;
    }
    if (mod10 >= 2 && mod10 <= 4) {
        return few;
    }
    return many;
}

function formatHint(bulls, cows) {
    const bullsLabel = `${bulls} ${pluralize(bulls, 'бык', 'быка', 'быков')}`;
    const cowsLabel = `${cows} ${pluralize(cows, 'корова', 'коровы', 'коров')}`;
    return `${bullsLabel}, ${cowsLabel}`;
}

export function createGameView() {
    const formEl = document.getElementById('guess-form');
    const inputEl = document.getElementById('guess-input');
    const checkBtn = document.getElementById('check-btn');
    const giveUpBtn = document.getElementById('give-up-btn');
    const newGameBtn = document.getElementById('new-game-btn');
    const attemptsEl = document.getElementById('attempts-count');
    const statusEl = document.getElementById('status-message');
    const historyEl = document.getElementById('history-list');

    function render(state) {
        attemptsEl.textContent = String(state.attempts);
        statusEl.textContent = state.status.text;
        statusEl.className = `status-message ${state.status.kind}`.trim();

        inputEl.disabled = state.isFinished;
        checkBtn.disabled = state.isFinished;
        giveUpBtn.disabled = state.isFinished;

        historyEl.innerHTML = '';
        if (state.history.length === 0) {
            const emptyItem = document.createElement('li');
            emptyItem.className = 'history-empty';
            emptyItem.textContent = 'Пока нет попыток. Введите первую комбинацию.';
            historyEl.appendChild(emptyItem);
            return;
        }

        state.history
            .slice()
            .reverse()
            .map((entry) => {
                const li = document.createElement('li');
                li.className = entry.bulls === 4 ? 'history-item is-win' : 'history-item';

                const guessSpan = document.createElement('span');
                guessSpan.className = 'history-guess';
                guessSpan.textContent = `${entry.attemptNumber}. ${entry.guess}`;

                const hintSpan = document.createElement('span');
                hintSpan.textContent = `→ ${formatHint(entry.bulls, entry.cows)}`;

                li.append(guessSpan, hintSpan);
                return li;
            })
            .forEach((item) => historyEl.appendChild(item));
    }

    function getInputValue() {
        return inputEl.value;
    }

    function clearInput() {
        inputEl.value = '';
        inputEl.focus();
    }

    function focusInput() {
        inputEl.focus();
    }

    return {
        formEl,
        giveUpBtn,
        newGameBtn,
        render,
        getInputValue,
        clearInput,
        focusInput,
    };
}
