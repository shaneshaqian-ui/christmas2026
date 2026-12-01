
(() => {

    // V0.4 — Project Butterfly

    let overlay = null;
    let urAudio = null;
    let urGain = null;
    let previousFocus = null;

    let active = false;
    let onClose = null;

    // Create the UR overlay

    function createOverlay() {

        overlay = document.createElement("div");

        overlay.className = "ur-overlay";
        overlay.hidden = true;

        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.setAttribute(
            "aria-labelledby",
            "ur-name"
        );

        overlay.innerHTML = `
            <div class="ur-card">

                <div class="ur-edition">
                    CHRISTMAS 2026 · SPECIAL EDITION
                </div>

                <div class="ur-rarity">
                    ULTRA RARE
                </div>

                <div class="ur-icon"
                     id="ur-icon"></div>

                <h2 class="ur-name"
                    id="ur-name"></h2>

                <p class="ur-description"
                   id="ur-description"></p>

                <div class="ur-divider"></div>

                <p class="ur-note"
                   id="ur-note"></p>

                <button class="ur-close"
                        id="ur-close">
                    珍藏这份惊喜
                </button>

            </div>
        `;

        document.body.appendChild(overlay);

        document.getElementById("ur-close")
            .addEventListener("click", closeUR);

        overlay.addEventListener("keydown", event => {

            if (event.key === "Escape") {
                closeUR();
            }

            if (event.key === "Tab") {

                event.preventDefault();

                document.getElementById(
                    "ur-close"
                ).focus();
            }
        });
    }

    // Purple butterflies

    function createButterflies() {

        for (let i = 0; i < 16; i++) {

            const butterfly =
                document.createElement("div");

            butterfly.className = "ur-butterfly";

            butterfly.style.left =
                `${Math.random() * 90}%`;

            butterfly.style.top = "0";

            butterfly.style.setProperty(
                "--duration",
                `${8 + Math.random() * 8}s`
            );

            butterfly.style.setProperty(
                "--delay",
                `${Math.random() * 4}s`
            );

            butterfly.innerHTML = `
                <svg viewBox="0 0 70 60">

                    <g class="ur-wing-left">

                        <path
                            d="M35 30
                               C5 -5 -12 22 25 33
                               C0 48 25 68 35 30"
                            fill="#b78be4"
                            stroke="#e8cfff"
                            stroke-width=".8"
                        />

                        <path
                            d="M35 30 L10 12
                               M35 30 L15 45"
                            stroke="#e8cfff"
                            opacity=".6"
                        />

                    </g>

                    <g class="ur-wing-right">

                        <path
                            d="M35 30
                               C65 -5 82 22 45 33
                               C70 48 45 68 35 30"
                            fill="#b78be4"
                            stroke="#e8cfff"
                            stroke-width=".8"
                        />

                        <path
                            d="M35 30 L60 12
                               M35 30 L55 45"
                            stroke="#e8cfff"
                            opacity=".6"
                        />

                    </g>

                    <path
                        d="M35 20 L35 42"
                        stroke="#ead9fa"
                        stroke-width="2"
                        stroke-linecap="round"
                    />

                </svg>
            `;

            overlay.appendChild(butterfly);
        }
    }

    // Golden particles

    function createParticles() {

        for (let i = 0; i < 90; i++) {

            const particle =
                document.createElement("span");

            particle.className = "ur-particle";

            particle.style.left =
                `${Math.random() * 100}%`;

            particle.style.top =
                `${Math.random() * 100}%`;

            particle.style.setProperty(
                "--duration",
                `${2 + Math.random() * 4}s`
            );

            particle.style.setProperty(
                "--delay",
                `${Math.random() * 3}s`
            );

            overlay.appendChild(particle);
        }
    }

    // Original piano-style sound

    function pianoNote(midi, time, volume) {

        const frequency =
            440 * Math.pow(2, (midi - 69) / 12);

        const partials = [
            [1, 1],
            [2, .20],
            [3, .08]
        ];

        partials.forEach(([ratio, strength]) => {

            const oscillator =
                urAudio.createOscillator();

            const envelope =
                urAudio.createGain();

            oscillator.type = "sine";

            oscillator.frequency.value =
                frequency * ratio;

            envelope.gain.setValueAtTime(
                .0001, time
            );

            envelope.gain.exponentialRampToValueAtTime(
                volume * strength,
                time + .025
            );

            envelope.gain.exponentialRampToValueAtTime(
                .0001,
                time + 2.5
            );

            oscillator.connect(envelope);
            envelope.connect(urGain);

            oscillator.start(time);
            oscillator.stop(time + 2.6);
        });
    }

    async function playURMusic() {

        try {

            const AudioClass =
                window.AudioContext ||
                window.webkitAudioContext;

            if (!AudioClass) return;

            urAudio = new AudioClass();

            const context = urAudio;

            if (context.state === "suspended") {
                await context.resume();
            }

            if (!active || urAudio !== context) {
                return;
            }

            urGain = urAudio.createGain();

            urGain.gain.value = .35;

            urGain.connect(urAudio.destination);

            const start =
                urAudio.currentTime + .1;

            const beat = .48;

            // Original melody

            const melody = [
                [76, 1],
                [79, 1],
                [81, 2],
                [79, 1],
                [76, 1],
                [74, 2],

                [72, 1],
                [76, 1],
                [79, 2],
                [81, 1],
                [84, 1],
                [83, 2],

                [81, 1],
                [79, 1],
                [76, 2],
                [74, 1],
                [76, 1],
                [72, 4]
            ];

            let time = start;

            melody.forEach(([note, duration]) => {

                pianoNote(note, time, .14);

                time += duration * beat;
            });

            // Soft chord accompaniment

            const chords = [
                [48, 55, 64],
                [45, 52, 60],
                [41, 48, 57],
                [43, 50, 62],
                [48, 55, 64],
                [48, 55, 60]
            ];

            chords.forEach((chord, i) => {

                chord.forEach((note, j) => {

                    pianoNote(
                        note,
                        start + i * 4 * beat + j * .16,
                        .065
                    );
                });
            });

        } catch (error) {

            console.warn(
                "UR music unavailable:",
                error
            );
        }
    }

    // Close the UR experience

    function closeUR() {

        if (!active) return;

        active = false;

        overlay.hidden = true;

        overlay.querySelectorAll(
            ".ur-butterfly, .ur-particle"
        ).forEach(element => element.remove());

        if (urAudio) {

            urAudio.close().catch(() => {});

            urAudio = null;
            urGain = null;
        }

        document.body.style.overflow =
            overlay.dataset.previousOverflow || "";

        Array.from(document.body.children)
            .forEach(element => {

                if (
                    element.dataset.urInert === "true"
                ) {

                    element.inert = false;

                    delete element.dataset.urInert;
                }
            });

        if (previousFocus) {
            previousFocus.focus();
        }

        if (typeof window.resumeChristmasMusic
            === "function") {

            window.resumeChristmasMusic();
        }

        const callback = onClose;

        onClose = null;

        if (typeof callback === "function") {
            callback();
        }
    }

    // Public function for future rewards

    window.showURReward = function(
        reward,
        callback
    ) {

        if (active) return;

        active = true;
        onClose = callback;

        if (!overlay) {
            createOverlay();
        }

        previousFocus = document.activeElement;

        renderGiftArt(
            document.getElementById("ur-icon"),
            reward
        );

        document.getElementById(
            "ur-name"
        ).textContent = reward.name;

        document.getElementById(
            "ur-description"
        ).textContent = reward.description;

        document.getElementById(
            "ur-note"
        ).textContent = reward.note || "";

        createButterflies();
        createParticles();

        overlay.dataset.previousOverflow =
            document.body.style.overflow;

        document.body.style.overflow = "hidden";

        Array.from(document.body.children)
            .forEach(element => {

                if (element !== overlay && !element.inert) {

                    element.inert = true;

                    element.dataset.urInert = "true";
                }
            });

        overlay.hidden = false;

        document.getElementById("ur-close").focus();

        if (typeof window.pauseChristmasMusic
            === "function") {

            window.pauseChristmasMusic();
        }

        playURMusic();
    };


})();
