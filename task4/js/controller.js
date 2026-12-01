export function createGameController(model, view) {
    function handleSubmit(event) {
        event.preventDefault();
        const rawValue = view.getInputValue();
        const prevAttempts = model.getState().attempts;

        model.submitGuess(rawValue);
        const nextState = model.getState();

        if (nextState.attempts > prevAttempts && !nextState.isFinished) {
            view.clearInput();
        }
        view.render(nextState);
    }

    function handleGiveUp() {
        model.giveUp();
        view.render(model.getState());
    }

    function handleNewGame() {
        model.startNewGame();
        view.clearInput();
        view.render(model.getState());
    }

    function init() {
        view.formEl.addEventListener('submit', handleSubmit);
        view.giveUpBtn.addEventListener('click', handleGiveUp);
        view.newGameBtn.addEventListener('click', handleNewGame);

        view.render(model.getState());
        view.focusInput();
    }

    return { init };
}
