
(() => {

    const STORAGE_KEY =
        "christmas2026_demo_collection";

    const days = [21, 22, 23, 24, 25, 26, 27];

    const grid =
        document.getElementById("collection-grid");

    const dialog =
        document.getElementById("ticket-dialog");

    const redeemButton =
        document.getElementById("redeem-button");

    let selectedDay = null;

    function loadCollection() {

        try {
            return JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "{}"
            ) || {};
        } catch {
            return {};
        }
    }

    function saveCollection(collection) {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(collection)
            );

            return true;

        } catch {

            alert("暂时无法保存收藏，请检查浏览器设置。");

            return false;
        }
    }

    function renderCollection() {

        const collection = loadCollection();

        grid.replaceChildren();

        let count = 0;

        days.forEach(day => {

            const reward = collection[day];

            const card = document.createElement("article");

            card.className = "collection-card";

            if (day === 25) {
                card.classList.add("christmas-day");
            }

            if (reward) {

                count++;

                card.dataset.rarity = reward.rarity;

            } else {

                card.classList.add("locked");
            }

            const date = document.createElement("div");

            date.className = "card-date";
            date.textContent = `DECEMBER ${day}`;

            const icon = document.createElement("div");

            icon.className = "card-icon";

            icon.textContent = reward
                ? reward.icon
                : day === 25 ? "🎄" : "🔒";

            const name = document.createElement("div");

            name.className = "card-name";

            name.textContent = reward
                ? reward.name
                : day === 25
                    ? "圣诞特别惊喜"
                    : "尚未收藏";

            const status = document.createElement("div");

            status.className = "card-status";

            status.textContent = reward
                ? reward.redeemed
                    ? "已兑换 · 永久纪念"
                    : "未兑换"
                : "敬请期待";

            card.append(date, icon, name, status);

            if (reward) {

                const button =
                    document.createElement("button");

                button.className = "view-ticket";

                button.textContent = "查看兑换券";

                button.addEventListener(
                    "click",
                    () => openTicket(day)
                );

                card.appendChild(button);
            }

            grid.appendChild(card);
        });

        document.getElementById(
            "progress-text"
        ).textContent = `${count} / 7`;

        document.getElementById(
            "progress-fill"
        ).style.width = `${count / 7 * 100}%`;

        document.getElementById(
            "progress-message"
        ).textContent = count === 7
            ? "恭喜你，集齐了全部圣诞惊喜！"
            : count === 0
                ? "你的圣诞故事即将开始……"
                : `已经收藏了 ${count} 份小小的幸福。`;
    }

    function setText(id, value) {

        document.getElementById(id).textContent = value;
    }

    function openTicket(day) {

        const collection = loadCollection();

        const reward = collection[day];

        if (!reward) return;

        selectedDay = day;

        setText("ticket-rarity", reward.rarity);
        setText("ticket-icon", reward.icon);
        setText("ticket-name", reward.name);

        setText(
            "ticket-description",
            reward.description
        );

        setText(
            "ticket-number",
            `收藏编号：${reward.number}`
        );

        setText(
            "ticket-date",
            `获得日期：${reward.receivedAt}`
        );

        setText(
            "ticket-expiry",
            `有效期至：${reward.expiry}`
        );

        setText(
            "ticket-status",
            reward.redeemed
                ? "已兑换 · 珍藏纪念"
                : "尚未兑换"
        );

        redeemButton.disabled = reward.redeemed;

        dialog.querySelector(".ticket")
            .classList.toggle(
                "redeemed",
                reward.redeemed
            );

        if (!dialog.open) {
            dialog.showModal();
        }
    }

    redeemButton.addEventListener("click", () => {

        const collection = loadCollection();

        const reward = collection[selectedDay];

        if (!reward || reward.redeemed) return;

        const confirmed = confirm(
            "确定要将这张测试兑换券标记为已兑换吗？"
        );

        if (!confirmed) return;

        reward.redeemed = true;

        if (saveCollection(collection)) {

            renderCollection();

            openTicket(selectedDay);
        }
    });

    document.getElementById("close-ticket")
        .addEventListener("click", () => {

            dialog.close();
        });

    document.getElementById("reset-demo")
        .addEventListener("click", () => {

            if (!confirm("确定清空所有测试收藏吗？")) {
                return;
            }

            if (saveCollection({})) {
                renderCollection();
            }
        });

    window.addEventListener(
        "pageshow",
        renderCollection
    );

    window.addEventListener("storage", event => {

        if (event.key === STORAGE_KEY) {
            renderCollection();
        }
    });

    renderCollection();

})();
