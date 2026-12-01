
// ==========================================
// CHRISTMAS POST OFFICE
// Mail Interface V0.6
// ==========================================

(() => {

    const list = document.getElementById("mail-list");

    const dialog =
        document.getElementById("letter-dialog");

    const closeButton =
        document.getElementById("close-letter");

    let openingLetter = false;
    let lastSignature = "";

    // ======================================
    // Render mailbox
    // ======================================

    function renderMailbox() {

        const today = ChristmasMail.today();

        const collection =
            ChristmasMail.getCollection();

        const signature = JSON.stringify([
            today,
            collection
        ]);

        if (signature === lastSignature) {
            return;
        }

        lastSignature = signature;

        list.replaceChildren();

        const available =
            ChristmasMail.availableDays();

        const unread =
            ChristmasMail.unreadDays();

        document.getElementById(
            "mail-count"
        ).textContent =
            `收到 ${available.length} 封来信`;

        document.getElementById(
            "unread-count"
        ).textContent =
            `${unread.length} 封未读`;

        ChristmasMail.days.forEach(day => {

            const unlocked =
                ChristmasMail.isUnlocked(day);

            const saved = collection[day];

            const read = Boolean(saved?.read);

            const letter = saved?.letter;

            let status;
            let title;
            let icon;
            let label;
            let sender;

            if (!unlocked) {

                status = "locked";
                title = "一封尚未送达的信";
                icon = "🔒";
                label = "派送中";
                sender = "圣诞邮局";

            } else if (read) {

                status = "read";
                title = letter?.title || "圣诞来信";
                icon = "📜";
                label = "已读";
                sender = letter?.sender || "圣诞邮局";

            } else {

                status = "unread";
                title = "你有一封新的来信";
                icon = "💌";
                label = "未读";
                sender = "神秘寄件人";
            }

            const item =
                document.createElement("button");

            item.type = "button";
            item.className = "mail-item";
            item.dataset.status = status;

            item.disabled = !unlocked;

     
            const envelope =
                document.createElement("span");

            envelope.className = "envelope-icon";

            const envelopeImage =
                document.createElement("img");

            envelopeImage.src =
                `images/mail/envelope-${status}.png`;

            envelopeImage.alt = label;

            envelopeImage.addEventListener(
                "error",
                () => {
                    envelope.textContent = icon;
                },
                { once: true }
            );

            envelope.appendChild(envelopeImage);


            const info =
                document.createElement("span");

            info.className = "mail-info";

            const titleElement =
                document.createElement("strong");

            titleElement.className = "mail-title";
            titleElement.textContent = title;

            const meta =
                document.createElement("small");

            meta.className = "mail-meta";

            meta.textContent =
                `${sender} · DEC ${day}`;

            info.append(titleElement, meta);

            const statusElement =
                document.createElement("span");

            statusElement.className = "mail-status";
            statusElement.textContent = label;

            item.append(
                envelope,
                info,
                statusElement
            );

            if (unlocked) {

                item.addEventListener(
                    "click",
                    () => openLetter(day, item)
                );
            }

            list.appendChild(item);
        });
    }

    // ======================================
    // Open letter
    // ======================================

    function setText(id, value) {

        document.getElementById(id)
            .textContent = value;
    }

    async function openLetter(day, item) {

        if (openingLetter || dialog.open) {
            return;
        }

        openingLetter = true;
        item.disabled = true;

        const statusElement =
            item.querySelector(".mail-status");

        const previousLabel =
            statusElement.textContent;

        statusElement.textContent = "拆信中…";

        try {

            
            const letter =
                await ChristmasMail.loadLetter(day);

            // Play animation only on the first reading

            if (
                !ChristmasMail.isRead(day) &&
                typeof window.playMailOpening === "function"
            ) {

                try {

                    await window.playMailOpening();

                } catch (animationError) {

                    console.warn(
                        "Mail opening animation unavailable:",
                        animationError
                    );
                }
            }

            setText(
                "letter-date",
                letter.date
            );


            setText(
                "letter-title",
                letter.title
            );

            setText(
                "letter-subtitle",
                letter.subtitle || ""
            );

            setText(
                "letter-content",
                letter.content.join("\n\n")
            );

            setText(
                "letter-signature",
                letter.signature || ""
            );

            dialog.showModal();
            dialog.scrollTop = 0;

            try {

                ChristmasMail.markAsRead(
                    day,
                    letter
                );

            } catch (storageError) {

                console.error(storageError);

                alert(
                    "信件已打开，但暂时无法保存已读状态。"
                );
            }

            renderMailbox();

        } catch (error) {

            console.error(error);

            alert(
                error.message
                || "这封信暂时无法打开，请稍后再试。"
            );

        } finally {

            openingLetter = false;
            item.disabled = false;

            statusElement.textContent =
                previousLabel;
        }
    }

    // ======================================
    // Close letter
    // ======================================

    closeButton.addEventListener(
        "click",
        () => dialog.close()
    );

    dialog.addEventListener("close", () => {

        renderMailbox();
    });

    // ======================================
    // Initialise
    // ======================================

    renderMailbox();

    setInterval(renderMailbox, 1000);

    window.addEventListener(
        "pageshow",
        renderMailbox
    );

    window.addEventListener(
        "storage",
        renderMailbox
    );

    document.addEventListener(
        "visibilitychange",
        () => {

            if (!document.hidden) {
                renderMailbox();
            }
        }
    );

})();
