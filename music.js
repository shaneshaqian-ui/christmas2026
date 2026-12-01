
(() => {

    // ==================================
    // V0.2.3 — Christmas Soundtrack
    // ==================================

    let audio = null;
    let musicGain = null;
    let playing = false;
    let timer = null;
    let starting = false;

    let noteIndex = 0;
    let nextNoteTime = 0;

    const beat = 0.36;

    const button =
        document.getElementById("music-toggle");

    const STORAGE_KEY = "christmas2026_music";
    const POSITION_KEY = "christmas2026_music_position";

    function readSetting(key, fallback) {
        try {
            return localStorage.getItem(key) ?? fallback;
        } catch {
            return fallback;
        }
    }

    function saveSetting(key, value) {
        try {
            localStorage.setItem(key, String(value));
        } catch {
            // Music still works without localStorage.
        }
    }

    let musicEnabled =
        readSetting(STORAGE_KEY, "off") === "on";

    // Jingle Bells — public domain melody

    const melody = [
        [64,1], [64,1], [64,2],
        [64,1], [64,1], [64,2],
        [64,1], [67,1], [60,1.5],
        [62,.5], [64,4],

        [65,1], [65,1], [65,1.5],
        [65,.5], [65,1], [64,1],
        [64,1], [64,.5], [64,.5],
        [62,1], [62,1], [64,1],
        [62,2], [67,2],

        [64,1], [64,1], [64,2],
        [64,1], [64,1], [64,2],
        [64,1], [67,1], [60,1.5],
        [62,.5], [64,4],

        [65,1], [65,1], [65,1.5],
        [65,.5], [65,1], [64,1],
        [64,1], [64,.5], [64,.5],
        [67,1], [67,1], [65,1],
        [62,1], [60,4]
    ];

    noteIndex = Number(
        readSetting(POSITION_KEY, "0")
    );

    if (
        !Number.isInteger(noteIndex) ||
        noteIndex < 0 ||
        noteIndex >= melody.length
    ) {
        noteIndex = 0;
    }

    // Audio initialization

    async function initAudio() {

        if (!audio) {

            const AudioClass =
                window.AudioContext ||
                window.webkitAudioContext;

            if (!AudioClass) return false;

            audio = new AudioClass();

            musicGain = audio.createGain();
            musicGain.gain.value = 0.20;
            musicGain.connect(audio.destination);
        }

        if (audio.state === "suspended") {
            await audio.resume();
        }

        return audio.state === "running";
    }

    // Music box sound synthesis

    function bell(midi, time, volume, output) {

        const frequency = 440 *
            Math.pow(2, (midi - 69) / 12);

        const partials = [
            [1, 1],
            [2, .18],
            [3, .07]
        ];

        partials.forEach(([ratio, strength]) => {

            const oscillator = audio.createOscillator();
            const envelope = audio.createGain();

            oscillator.type = "sine";

            oscillator.frequency.value =
                frequency * ratio;

            envelope.gain.setValueAtTime(
                .0001, time
            );

            envelope.gain.exponentialRampToValueAtTime(
                Math.max(.0002, volume * strength),
                time + .012
            );

            envelope.gain.exponentialRampToValueAtTime(
                .0001,
                time + .85
            );

            oscillator.connect(envelope);
            envelope.connect(output);

            oscillator.start(time);
            oscillator.stop(time + .9);
        });
    }

    // Schedule one note at a time

    function scheduleMusic() {

        if (!playing || !audio) return;

        if (nextNoteTime < audio.currentTime) {
            nextNoteTime = audio.currentTime + .03;
        }

        const [note, duration] = melody[noteIndex];

        bell(
            note + 12,
            nextNoteTime,
            .24,
            musicGain
        );

        // Gentle lower accompaniment

        if (noteIndex % 4 === 0) {

            bell(
                note - 12,
                nextNoteTime,
                .06,
                musicGain
            );
        }

        nextNoteTime += duration * beat;

        noteIndex++;

        if (noteIndex >= melody.length) {

            noteIndex = 0;

            // Small pause between repetitions

            nextNoteTime += 1.5;
        }

        saveSetting(POSITION_KEY, noteIndex);

        const delay = Math.max(
            20,
            (nextNoteTime - audio.currentTime - .05)
                * 1000
        );

        timer = setTimeout(scheduleMusic, delay);
    }

    function updateButton() {

        if (!button) return;

        if (playing) {

            button.textContent = "♫ 音乐：开启";

        } else if (musicEnabled) {

            button.textContent = "♫ 点击继续音乐";

        } else {

            button.textContent = "♫ 音乐：关闭";
        }

        button.classList.toggle(
            "music-playing",
            playing
        );

        button.setAttribute(
            "aria-pressed",
            String(playing)
        );
    }

    async function startMusic() {

        if (playing || starting) return;

        starting = true;

        try {

            const ready = await initAudio();

            if (!ready || !musicEnabled) return;

            // Prevent old notes from overlapping.

            if (musicGain) {

                musicGain.gain.setTargetAtTime(
                    0, audio.currentTime, .03
                );
            }

            musicGain = audio.createGain();
            musicGain.gain.value = .20;
            musicGain.connect(audio.destination);

            playing = true;

            nextNoteTime = audio.currentTime + .05;

            scheduleMusic();

        } catch (error) {

            console.warn(
                "Music playback unavailable:",
                error
            );

        } finally {

            starting = false;

            updateButton();
        }
    }

    function stopMusic() {

        playing = false;

        clearTimeout(timer);

        if (musicGain && audio) {

            musicGain.gain.setTargetAtTime(
                0, audio.currentTime, .03
            );
        }

        saveSetting(POSITION_KEY, noteIndex);

        updateButton();
    }

    // Music button

    if (button) {

        button.addEventListener("click", async () => {

            if (playing || starting) {

                musicEnabled = false;

                saveSetting(STORAGE_KEY, "off");

                stopMusic();

            } else {

                musicEnabled = true;

                saveSetting(STORAGE_KEY, "on");

                await startMusic();
            }
        });
    }

    // Resume after navigating to another page.
    // Browser requires a user interaction.

    document.addEventListener("click", event => {
        if (event.target.closest(".ur-overlay")) return;
        if (event.target.closest("#ur-test")) return;

        if (
            button &&
            button.contains(event.target)
        ) return;

        if (musicEnabled && !playing) {
            startMusic();
        }
    });

    // Save progress before leaving the page.

    window.addEventListener("pagehide", () => {

        stopMusic();
    });

    // Gashapon sound effects

    window.playGachaSound = async function(name) {

        try {

            const ready = await initAudio();

            if (!ready) return;

            const now = audio.currentTime;

            if (name === "spin") {

                for (let i = 0; i < 12; i++) {

                    bell(
                        45 + i % 3,
                        now + i * .12,
                        .025,
                        audio.destination
                    );
                }

            } else if (name === "drop") {

                bell(
                    72, now, .12,
                    audio.destination
                );

                bell(
                    84, now + .1, .07,
                    audio.destination
                );

            } else if (name === "reward") {

                [72, 76, 79, 84].forEach((note, i) => {

                    bell(
                        note,
                        now + i * .12,
                        .12,
                        audio.destination
                    );
                });
            }

        } catch (error) {

            console.warn(
                "Sound effect unavailable:",
                error
            );
        }
    };

    
    // V0.4 — Special reward music control

    let resumeAfterSpecial = false;

    window.pauseChristmasMusic = function() {

        resumeAfterSpecial = playing || starting;

        stopMusic();
    };

    window.resumeChristmasMusic = function() {

        if (resumeAfterSpecial && musicEnabled) {

            startMusic();
        }

        resumeAfterSpecial = false;
    };

    updateButton();

})();

