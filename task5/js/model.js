const SECTOR_COUNT = 4;

export function createSimonModel() {
    let sequence = [];
    let playerIndex = 0;
    let phase = 'idle'; // 'idle' | 'showing' | 'input' | 'gameover'
    let bestLevel = 0;
    let soundEnabled = true;
    let sessionId = 0;
    const pendingTimers = new Set();

    function clearTimers() {
        pendingTimers.forEach((timerId) => clearTimeout(timerId));
        pendingTimers.clear();
    }

    function wait(ms) {
        return new Promise((resolve) => {
            const timerId = setTimeout(() => {
                pendingTimers.delete(timerId);
                resolve();
            }, ms);
            pendingTimers.add(timerId);
        });
    }

    function startNewGame() {
        sessionId += 1;
        clearTimers();
        sequence = [];
        playerIndex = 0;
        phase = 'showing';
        addNextStep();
        return sessionId;
    }

    function addNextStep() {
        const nextSector = Math.floor(Math.random() * SECTOR_COUNT);
        sequence = [...sequence, nextSector];
        playerIndex = 0;
        if (sequence.length > bestLevel) {
            bestLevel = sequence.length;
        }
    }

    function setPhase(nextPhase) {
        phase = nextPhase;
    }

    function submitPlayerInput(sectorIndex) {
        if (phase !== 'input') {
            return { accepted: false };
        }

        const expected = sequence[playerIndex];
        if (sectorIndex !== expected) {
            sessionId += 1;
            clearTimers();
            phase = 'gameover';
            return {
                accepted: true,
                correct: false,
                levelReached: sequence.length,
            };
        }

        playerIndex += 1;
        if (playerIndex === sequence.length) {
            phase = 'showing';
            addNextStep();
            return {
                accepted: true,
                correct: true,
                roundCompleted: true,
            };
        }

        return {
            accepted: true,
            correct: true,
            roundCompleted: false,
        };
    }

    function toggleSound() {
        soundEnabled = !soundEnabled;
        return soundEnabled;
    }

    function isSessionActive(id) {
        return id === sessionId;
    }

    function getState() {
        return {
            sequence: [...sequence],
            level: sequence.length,
            bestLevel,
            playerIndex,
            phase,
            soundEnabled,
            sessionId,
        };
    }

    return {
        wait,
        clearTimers,
        startNewGame,
        setPhase,
        submitPlayerInput,
        toggleSound,
        isSessionActive,
        getState,
    };
}
