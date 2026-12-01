const SECTOR_FREQUENCIES = [261.63, 329.63, 392.0, 523.25];

export function createSimonView() {
    const sectorButtons = Array.from(document.querySelectorAll('.sector'));
    const levelEl = document.getElementById('level-value');
    const bestEl = document.getElementById('best-value');
    const hubLevelEl = document.getElementById('hub-level');
    const statusEl = document.getElementById('status-text');
    const startBtn = document.getElementById('start-btn');
    const soundBtn = document.getElementById('sound-btn');

    let audioCtx = null;

    function playTone(frequency, durationMs, waveType = 'sine', enabled = true) {
        if (!enabled) {
            return;
        }
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) {
                return;
            }
            if (!audioCtx) {
                audioCtx = new AudioContextClass();
            }
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }

            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            const now = audioCtx.currentTime;

            oscillator.type = waveType;
            oscillator.frequency.setValueAtTime(frequency, now);
            gainNode.gain.setValueAtTime(0.001, now);
            gainNode.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + durationMs / 1000);

            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            oscillator.start(now);
            oscillator.stop(now + durationMs / 1000 + 0.03);
        } catch {
            // Audio is optional and must never break game flow.
        }
    }

    function lightSector(index, durationMs, soundEnabled) {
        const sector = sectorButtons[index];
        if (!sector) {
            return;
        }
        sector.classList.add('is-lit');
        playTone(SECTOR_FREQUENCIES[index], durationMs, 'sine', soundEnabled);
    }

    function dimSector(index) {
        const sector = sectorButtons[index];
        if (sector) {
            sector.classList.remove('is-lit');
        }
    }

    function dimAllSectors() {
        sectorButtons.forEach((btn) => btn.classList.remove('is-lit'));
    }

    function playErrorSound(soundEnabled) {
        playTone(130, 420, 'sawtooth', soundEnabled);
    }

    function render(state, statusMessage, isError = false) {
        levelEl.textContent = String(state.level);
        hubLevelEl.textContent = String(state.level);
        bestEl.textContent = String(state.bestLevel);

        const inputAllowed = state.phase === 'input';
        sectorButtons.forEach((btn) => {
            btn.disabled = !inputAllowed;
        });

        startBtn.textContent = state.phase === 'idle' ? 'Старт' : 'Заново';
        updateSoundButton(state.soundEnabled);

        statusEl.textContent = statusMessage;
        statusEl.className = isError ? 'status-text is-error' : 'status-text';
    }

    function updateSoundButton(soundEnabled) {
        soundBtn.textContent = soundEnabled ? 'Звук: вкл' : 'Звук: выкл';
        soundBtn.setAttribute('aria-pressed', String(soundEnabled));
    }

    return {
        sectorButtons,
        startBtn,
        soundBtn,
        lightSector,
        dimSector,
        dimAllSectors,
        playErrorSound,
        render,
        updateSoundButton,
    };
}
