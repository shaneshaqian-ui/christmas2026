
(function () {
    "use strict";

    const stages = [
        {
            image: "images/ssr/gift-closed.png",
            title: "神秘圣诞礼物",
            description:
                "熊熊和 Benny 为你准备了一份特别的圣诞礼物。请亲手打开看看吧！",
            button: "解开蝴蝶结"
        },
        {
            image: "images/ssr/gift-unwrapped.png",
            title: "蝴蝶结已经解开啦！",
            description:
                "里面究竟藏着什么呢？接下来，轻轻打开礼物盒吧。",
            button: "打开礼物盒"
        },
        {
            image: "images/ssr/gift-opened.png",
            title: "里面好像藏着什么……",
            description:
                "圣诞小店的特别惊喜，即将揭晓！",
            button: "揭晓惊喜"
        },
        {
            image: "images/ssr/game-reward.png",
            title: "圣诞心愿 · 游戏卡带",
            description:
                "任选一款你喜欢的 Switch 游戏卡带，开启一段全新的故事吧！",
            button: "收藏这份惊喜"
        }
    ];

    let activeDialog = null;
        // ===== SSR Music Engine =====

    
    // ===== SSR Reveal Persistence =====

    function saveSSRReveal(reward) {

        const STORAGE_KEY =
            "christmas2026_official_collection";

        try {

            const collection = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "{}"
            );

            const savedReward = collection[25];

            if (!savedReward ||
                savedReward.id !== reward.id) {
                return false;
            }

            // Already revealed: preserve original record
            if (savedReward.revealed === true) {
                return true;
            }

            savedReward.revealed = true;

            savedReward.revealedAt =
                window.ChristmasGifts?.today() ||
                new Intl.DateTimeFormat("sv-SE", {
                    timeZone: "Asia/Shanghai",
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit"
                }).format(new Date());

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(collection)
            );

            return true;

        } catch (error) {

            console.error("SSR reveal save failed:", error);

            return false;
        }
    }


    function createSSRAudio() {

        let context = null;
        let master = null;

        async function play(stage) {

            try {

                // Respect the user's music preference
                if (
                    localStorage.getItem("christmas2026_music")
                    === "off"
                ) {
                    return;
                }
                const AudioContext =
                    window.AudioContext ||
                    window.webkitAudioContext;

                if (!AudioContext) return;

                if (!context) {
                    context = new AudioContext();

                    master = context.createGain();
                    master.gain.value = 0.20;
                    master.connect(context.destination);
                }

                if (context.state === "suspended") {
                    await context.resume();
                }

                if (!context || context.state !== "running") {
                    return;
                }

                function bell(midi, time, duration, volume) {

                    const frequency =
                        440 * Math.pow(2, (midi - 69) / 12);

                    [1, 2, 3].forEach((harmonic, index) => {

                        const osc = context.createOscillator();
                        const gain = context.createGain();

                        osc.type = "sine";

                        osc.frequency.value =
                            frequency * harmonic;

                        const amplitude =
                            volume / Math.pow(3, index);

                        gain.gain.setValueAtTime(
                            0.0001, time
                        );

                        gain.gain.exponentialRampToValueAtTime(
                            amplitude, time + 0.015
                        );

                        gain.gain.exponentialRampToValueAtTime(
                            0.0001, time + duration
                        );

                        osc.connect(gain);
                        gain.connect(master);

                        osc.start(time);
                        osc.stop(time + duration + 0.05);

                        osc.onended = () => {
                            osc.disconnect();
                            gain.disconnect();
                           };
                    });
                }

                const now = context.currentTime + 0.04;

                if (stage === 1) {

                    // Ribbon
                    [76, 79, 84].forEach((note, i) => {
                        bell(note, now + i * 0.13, 0.65, 0.25);
                    });

                } else if (stage === 2) {

                    // Opening the box
                    [72, 76, 79, 83, 84].forEach((note, i) => {
                        bell(note, now + i * 0.15, 0.9, 0.28);
                    });

                } else if (stage === 3) {

                    // Original Christmas music-box melody
                    const melody = [
                        [76, 0.00],
                        [79, 0.28],
                        [84, 0.56],
                        [83, 0.98],
                        [81, 1.26],
                        [79, 1.54],
                        [76, 1.96],
                        [77, 2.24],
                        [81, 2.52],
                        [79, 2.94],
                        [74, 3.22],
                        [76, 3.50],
                        [84, 3.92]
                    ];

                    melody.forEach(([note, offset]) => {
                        bell(note, now + offset, 1.2, 0.32);
                    });

                    // Soft supporting chords
                    const chords = [
                        [[60, 64, 67], 0.00],
                        [[57, 60, 64], 1.26],
                        [[53, 57, 60], 2.24],
                        [[55, 59, 62], 2.94],
                        [[60, 64, 67], 3.92]
                    ];

                    chords.forEach(([notes, offset]) => {
                        notes.forEach(note => {
                            bell(note, now + offset, 1.5, 0.12);
                        });
                    });
                }

            } catch (error) {
                console.warn("SSR audio:", error);
            }
        }

        function stop() {

            const oldContext = context;

            context = null;
            master = null;

            if (oldContext && oldContext.state !== "closed") {
                oldContext.close().catch(() => {});
            }
        }

        return { play, stop };
    }

    async function preloadImages() {
        await Promise.all(
            stages.map(stage => new Promise((resolve, reject) => {
                const img = new Image();

                img.onload = resolve;
                img.onerror = () => reject(
                    new Error("无法加载图片：" + stage.image)
                );

                img.src = stage.image;
            }))
        );
    }

    window.showSSRReward = async function (reward, onComplete) {

        if (activeDialog) return;

        const dialog = document.createElement("dialog");
        dialog.className = "ssr-dialog";

        activeDialog = dialog;

        const previousFocus = document.activeElement;

        let currentStage = 0;
        let transitioning = false;
        let finished = false;
        let closed = false;
        let transitionTimer = null;

        dialog.innerHTML = `
            <div class="ssr-stage">
                <div class="ssr-edition">
                    CHRISTMAS SPECIAL · 2026
                </div>

                <div class="ssr-rarity">✦ SSR ✦</div>

                <div class="ssr-art">
                    <div class="ssr-glow"></div>
                    <div class="ssr-magic"></div>
                </div>

                <h2 class="ssr-title"></h2>

                <p class="ssr-description"
                   aria-live="polite">
                    正在准备圣诞礼物……
                </p>

                <div class="ssr-progress"></div>

                <div class="ssr-keepers" hidden>

                    <div class="ssr-keeper">
                        <img src="images/characters/bear-avatar.png"
                            alt="熊熊">

                        <div class="ssr-bubble">
                            <strong>店长 · 熊熊</strong>
                            今年的圣诞礼物，就由你自己来挑选吧！
                            喜欢哪一款，就选哪一款。
                        </div>
                    </div>

                    <div class="ssr-keeper">
                        <img src="images/characters/benny-avatar.png"
                            alt="Benny">

                        <div class="ssr-bubble">
                            <strong>首席惊喜官 · Benny</strong>
                            乙女游戏也可以哦！
                            不过许教授的赞助费还是没有到账。
                        </div>
                    </div>

                    <div class="ssr-keeper">
                        <img src="images/characters/bear-avatar.png"
                            alt="熊熊">

                        <div class="ssr-bubble">
                            <strong>店长 · 熊熊</strong>
                            今天是圣诞节，不讨论坏账。
                            圣诞快乐！
                        </div>
                    </div>

                </div>


                <button class="ssr-next" disabled>
                    请稍候……
                </button>

                <button class="ssr-close">
                    稍后再打开
                </button>

                <div class="ssr-footer">
                    BEAR &amp; BENNY · CHRISTMAS 2026
                </div>
            </div>
        `;

        document.body.appendChild(dialog);

        const art = dialog.querySelector(".ssr-art");
        const title = dialog.querySelector(".ssr-title");
        const description =
            dialog.querySelector(".ssr-description");
        const progress =
            dialog.querySelector(".ssr-progress");
        const nextButton =
            dialog.querySelector(".ssr-next");
        const closeButton =
            dialog.querySelector(".ssr-close");

        const images = [];
        const dots = [];


        // ===== Christmas Magic Controller =====

        const magic = dialog.querySelector(".ssr-magic");
        const glow = dialog.querySelector(".ssr-glow");
        const rarity = dialog.querySelector(".ssr-rarity");
        const keepers = dialog.querySelector(".ssr-keepers");

        const ssrAudio = createSSRAudio();

        function restartAnimation(element, className) {

            element.classList.remove(className);

            void element.offsetWidth;

            element.classList.add(className);
        }

        function createSparkles(count) {

            const reducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            if (reducedMotion) return;

            magic.replaceChildren();

            const symbols = ["✦", "✧", "·", "✦"];

            for (let i = 0; i < count; i++) {

                const sparkle = document.createElement("span");

                sparkle.className = "ssr-sparkle";

                sparkle.textContent =
                    symbols[Math.floor(Math.random() * symbols.length)];

                sparkle.style.setProperty(
                    "--x", `${8 + Math.random() * 84}%`
                );

                sparkle.style.setProperty(
                    "--y", `${35 + Math.random() * 65}%`
                );

                sparkle.style.setProperty(
                    "--size", `${8 + Math.random() * 18}px`
                );

                sparkle.style.setProperty(
                    "--drift", `${-50 + Math.random() * 100}px`
                );

                sparkle.style.setProperty(
                    "--duration", `${1.5 + Math.random() * 2}s`
                );

                sparkle.style.setProperty(
                    "--delay", `${Math.random() * 0.8}s`
                );

                sparkle.addEventListener(
                    "animationend",
                    () => sparkle.remove(),
                    { once: true }
                );

                magic.appendChild(sparkle);
            }
        }

        function playStageEffects(stage) {

            if (stage === 1) {

                createSparkles(16);

            } else if (stage === 2) {

                createSparkles(32);

                restartAnimation(glow, "is-shining");

            } else if (stage === 3) {

                createSparkles(64);

            restartAnimation(glow, "is-shining");

            restartAnimation(rarity, "is-celebrating");

            art.classList.add("is-revealed");

            keepers.hidden = false;
        }

        if (stage > 0) {
            ssrAudio.play(stage);
        }
    }


        function cleanup() {
            if (closed) return;

            closed = true;
            clearTimeout(transitionTimer);

            ssrAudio.stop();
            magic.replaceChildren();
            // Restore Christmas background music
            if (typeof window.resumeChristmasMusic === "function") {
                window.resumeChristmasMusic();
            }

            if (dialog.open) dialog.close();

            dialog.remove();
            activeDialog = null;


            if (previousFocus?.isConnected) {
                previousFocus.focus();
            }

            if (typeof onComplete === "function") {
                onComplete({
                    revealed: finished,
                    reward: reward
                });
            }
        }

        closeButton.addEventListener("click", cleanup);

        dialog.addEventListener("cancel", event => {
            event.preventDefault();
            cleanup();
        });

        function renderStage() {
            const stage = stages[currentStage];

            images.forEach((img, index) => {
                img.classList.toggle(
                    "is-active",
                    index === currentStage
                );
            });

            dots.forEach((dot, index) => {
                dot.classList.toggle(
                    "is-active",
                    index === currentStage
                );
            });

            title.textContent = stage.title;
            description.textContent = stage.description;
            nextButton.textContent = stage.button;

            
            if (currentStage === stages.length - 1) {

                finished = true;

                closeButton.textContent = "关闭";

                // Save immediately when the surprise is revealed
                saveSSRReveal(reward);
            }

        }

        nextButton.addEventListener("click", () => {

            if (transitioning || closed) return;

            if (currentStage === stages.length - 1) {
                cleanup();
                return;
            }

            transitioning = true;
            nextButton.disabled = true;

            currentStage++;
            renderStage();
            playStageEffects(currentStage);

            const reducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            transitionTimer = setTimeout(() => {
                if (closed) return;

                transitioning = false;
                nextButton.disabled = false;
            }, reducedMotion ? 0 : 
                currentStage === 3 ? 3000 : 1200);
        });

        dialog.showModal();
        // Pause Christmas background music
        if (typeof window.pauseChristmasMusic === "function") {
            window.pauseChristmasMusic();
        }

        try {
            await preloadImages();

            if (closed) return;

            stages.forEach((stage, index) => {
                const img = document.createElement("img");

                img.src = stage.image;
                img.alt = stage.title;
                img.draggable = false;

                art.appendChild(img);
                images.push(img);

                const dot = document.createElement("span");

                dot.className = "ssr-dot";
                dot.setAttribute("aria-hidden", "true");

                progress.appendChild(dot);
                dots.push(dot);
            });

            renderStage();
            nextButton.disabled = false;
            nextButton.focus();

        } catch (error) {
            if (closed) return;

            console.error(error);

            title.textContent = "礼物还在准备中";
            description.textContent =
                "Benny 正在检查礼物包装，请稍后再试。";

            nextButton.disabled = true;
            closeButton.textContent = "关闭";
        }
    };

})();
