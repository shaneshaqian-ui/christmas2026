
// ==========================================
// CHRISTMAS POST OFFICE
// Letter Opening Animation V0.6.2
// ==========================================

(() => {

    let active = false;

    const DURATION = 5500;

    window.playMailOpening = function () {

        if (
            active ||
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches
        ) {
            return Promise.resolve();
        }

        return new Promise(resolve => {

            active = true;

            const previousFocus =
                document.activeElement;

            const dialog =
                document.createElement("dialog");

            dialog.className =
                "mail-opening-dialog";

            dialog.setAttribute(
                "aria-label",
                "正在打开圣诞来信"
            );

            dialog.innerHTML = `

                <div class="mail-opening-stage">

                    <div class="mail-opening-heading">
                        CHRISTMAS POST OFFICE
                    </div>

                    <div class="opening-paper">

                        <img
                            src="images/mail/mail-stamp.png"
                            alt=""
                        >

                        <p>CHRISTMAS MAIL</p>

                        <div class="opening-paper-lines">
                        </div>

                    </div>

                    <img
                        class="opening-envelope
                               opening-envelope-sealed"
                        src="images/mail/envelope-unread.png"
                        alt=""
                    >

                    <img
                        class="opening-envelope
                               opening-envelope-opened"
                        src="images/mail/envelope-read.png"
                        alt=""
                    >

                    <p class="mail-opening-message"
                       aria-live="polite">
                        一封来自圣诞邮局的信……
                    </p>

                    <button
                        type="button"
                        class="mail-opening-skip">
                        跳过动画
                    </button>

                </div>
            `;

            const stage = dialog.querySelector(
                ".mail-opening-stage"
            );

            const message = dialog.querySelector(
                ".mail-opening-message"
            );

            const skipButton = dialog.querySelector(
                ".mail-opening-skip"
            );

            const timers = [];

            let finished = false;

            // Golden sparkles

            for (let i = 0; i < 18; i++) {

                const sparkle =
                    document.createElement("span");

                sparkle.className =
                    "mail-opening-sparkle";

                sparkle.textContent =
                    i % 3 === 0 ? "✦" : "✧";

                sparkle.setAttribute(
                    "aria-hidden",
                    "true"
                );

                sparkle.style.left =
                    `${8 + Math.random() * 84}%`;

                sparkle.style.top =
                    `${12 + Math.random() * 65}%`;

                sparkle.style.animationDelay =
                    `${3.4 + Math.random() * .6}s`;

                stage.appendChild(sparkle);
            }

            // Clean up animation

            function finish() {

                if (finished) {
                    return;
                }

                finished = true;

                timers.forEach(clearTimeout);

                if (dialog.open) {
                    dialog.close();
                }

                dialog.remove();

                active = false;

                if (previousFocus?.isConnected) {
                    previousFocus.focus();
                }

                resolve();
            }

            skipButton.addEventListener(
                "click",
                finish
            );

            dialog.addEventListener(
                "cancel",
                event => {

                    event.preventDefault();
                    finish();
                }
            );

            dialog.addEventListener(
                "close",
                finish
            );

            document.body.appendChild(dialog);

            try {

                dialog.showModal();

            } catch (error) {

                console.warn(
                    "Mail animation unavailable:",
                    error
                );

                finish();
                return;
            }


            timers.push(
                setTimeout(() => {

                    message.textContent =
                        "轻轻拆开火漆封印……";

                }, 1800)
            );

            timers.push(
                setTimeout(() => {

                    message.textContent =
                        "慢慢取出信纸……";

                }, 3400)
            );

            timers.push(
                setTimeout(() => {

                    message.textContent =
                        "你的圣诞来信到了！";

                }, 4800)
            );

            timers.push(
                setTimeout(finish, DURATION)
            );

        });
    };

})();
