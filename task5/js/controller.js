const FLASH_MS = 440;
const PAUSE_MS = 200;
const ROUND_START_DELAY_MS = 550;
const PLAYER_FLASH_MS = 180;

export function createSimonController(model, view) {
    async function playSequence(sessionId) {
        view.dimAllSectors();
        const initialState = model.getState();
        view.render(initialState, `Раунд ${initialState.level}: запоминайте последовательность…`);

        await model.wait(ROUND_START_DELAY_MS);
        if (!model.isSessionActive(sessionId)) {
            return;
        }

        const { sequence } = model.getState();
        for (let i = 0; i < sequence.length; i += 1) {
            if (!model.isSessionActive(sessionId)) {
                return;
            }
            const sectorIndex = sequence[i];
            const soundOn = model.getState().soundEnabled;

            view.lightSector(sectorIndex, FLASH_MS, soundOn);
            await model.wait(FLASH_MS);
            view.dimSector(sectorIndex);

            if (!model.isSessionActive(sessionId)) {
                return;
            }
            await model.wait(PAUSE_MS);
        }

        if (!model.isSessionActive(sessionId)) {
            return;
        }

        model.setPhase('input');
        const readyState = model.getState();
        view.render(readyState, `Ваш ход: повторите ${readyState.level} шаг(ов)`);
    }

    function handleStartClick() {
        const sessionId = model.startNewGame();
        playSequence(sessionId);
    }

    async function handleSectorClick(sectorIndex) {
        const stateBefore = model.getState();
        if (stateBefore.phase !== 'input') {
            return;
        }

        const sessionId = stateBefore.sessionId;
        const result = model.submitPlayerInput(sectorIndex);
        if (!result.accepted) {
            return;
        }

        if (!result.correct) {
            view.dimAllSectors();
            view.playErrorSound(model.getState().soundEnabled);
            view.render(
                model.getState(),
                `Ошибка! Вы дошли до уровня ${result.levelReached}. Нажмите «Заново».`,
                true
            );
            return;
        }

        view.lightSector(sectorIndex, PLAYER_FLASH_MS, model.getState().soundEnabled);
        await model.wait(PLAYER_FLASH_MS);
        view.dimSector(sectorIndex);

        if (result.roundCompleted) {
            const nextSessionId = model.getState().sessionId;
            await playSequence(nextSessionId);
        } else if (model.isSessionActive(sessionId)) {
            const current = model.getState();
            view.render(
                current,
                `Ваш ход: осталось ${current.sequence.length - current.playerIndex}`
            );
        }
    }

    function handleSoundToggle() {
        const soundEnabled = model.toggleSound();
        view.updateSoundButton(soundEnabled);
    }

    function init() {
        view.startBtn.addEventListener('click', handleStartClick);
        view.soundBtn.addEventListener('click', handleSoundToggle);
        view.sectorButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                handleSectorClick(Number(btn.dataset.sector));
            });
        });

        view.render(model.getState(), 'Нажмите «Старт», чтобы начать игру');
    }

    return { init };
}
