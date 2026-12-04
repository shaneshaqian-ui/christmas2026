
(() => {

    const STORAGE_KEY = "christmas2026_official_collection";

    const days = [21, 22, 23, 24, 25, 26, 27];

    const grid =
        document.getElementById("collection-grid");

    const dialog =
        document.getElementById("ticket-dialog");

    const redeemButton =
        document.getElementById("redeem-button");

    let selectedDay = null;
    const ssrReplayButton =
        document.getElementById("ssr-replay-button");

    let ssrLoading = false;

    const ssrAssetPromises = new Map();


    function isSSR(reward) {
        return reward?.id === "XMAS-2026-1225";
    }

    function getDisplayReward(reward) {

        if (!isSSR(reward)) {
            return reward;
        }

        if (reward.revealed !== true) {

            return {
                ...reward,

                image: "images/ssr/gift-closed.png",

                icon: "🎁",

                subtitle: "等待你的亲手开启",

                description:
                    "一份特别的圣诞礼物，正在等待你亲手揭晓。",

                bearMessage:
                    "这份礼物可是为你特别准备的哦！",

                bennyMessage:
                    "汪！快来看看礼物盒里藏着什么吧！",

                terms:
                    "请先打开圣诞礼物，揭晓后即可查看完整兑换说明。"
            };
        }

        return {
            ...reward,

            image: "images/ssr/game-reward.png",

            icon: "🎮",

            subtitle: "圣诞心愿 · 游戏卡带",

            description:
                "任选一款你喜欢的 Switch 游戏卡带，开启一段全新的故事吧！",

            bearMessage:
                "今年的圣诞礼物，就由你自己来挑选吧！",

            bennyMessage:
                "乙女游戏也可以哦！许教授的赞助费仍未到账。",

            terms:
                "可兑换一款由你自行挑选的 Switch 实体游戏卡带。实际收到礼物后，再标记为已兑换。"
        };
    }


    function isExpired(reward) {
        if (!reward.expiry) return false;
        return ChristmasGifts.today() > reward.expiry;
    }

    
    function getRewardStatus(reward) {

        if (reward.redeemable === false) {
            return "permanent";
        }

        if (reward.redeemed) {
            return "redeemed";
        }

        if (isExpired(reward)) {
            return "expired";
        }

        if (isSSR(reward) &&
            reward.revealed !== true) {
            return "unrevealed";
        }

        return "available";
    }


    
    function getStatusLabel(reward) {

        const labels = {
            available: "尚未兑换",
            redeemed: "已兑换 · 永久纪念",
            expired: "已过期 · 珍藏纪念",
            permanent: "永久珍藏",
            unrevealed: "尚未揭晓"
        };

        return labels[getRewardStatus(reward)];
    }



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
                ? getStatusLabel(reward)
                : "敬请期待";

            
            card.append(date, icon, name);

            if (reward && isSSR(reward)) {

                const subtitle = document.createElement("div");

                subtitle.className = "card-subtitle";

                subtitle.textContent =
                    getDisplayReward(reward).subtitle;

                card.appendChild(subtitle);
            }


            card.appendChild(status);


            if (reward) {

                const button =
                    document.createElement("button");

                button.className = "view-ticket";

                button.textContent =
                    isSSR(reward) && reward.revealed !== true
                        ? "打开圣诞礼物"
                        : "查看兑换券";

                button.addEventListener(
                    "click",
                    () => openTicket(day)
                );

                card.appendChild(button);
            }

            if (reward) {
                card.dataset.status = getRewardStatus(reward);
                renderGiftArt(
                    card.querySelector(".card-icon"),
                    getDisplayReward(reward)
                );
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

        const displayReward = getDisplayReward(reward);

        selectedDay = day;

        setText("ticket-rarity", reward.rarity);

        renderGiftArt(
            document.getElementById("ticket-icon"),
            displayReward
        );

        setText("ticket-name", reward.name);

        setText(
            "ticket-description",
            displayReward.description
        );

        setText(
            "ticket-subtitle",
            displayReward.subtitle || ""
        );

        setText(
            "ticket-bear",
            "🐻 熊熊：" + (displayReward.bearMessage || "")
        );

        setText(
            "ticket-benny",
            "🐕 Benny：" + (displayReward.bennyMessage || "")
        );

        setText(
            "ticket-terms",
            displayReward.terms || ""
        );

        setText(
            "ticket-number",
            `收藏编号：${reward.number}`
        );

        setText(
            "ticket-date",
            `获得日期：${reward.receivedAt}`
        );

        const status = getRewardStatus(reward);

        setText(
            "ticket-expiry",
            reward.expiry
                ? `有效期至：${reward.expiry}`
                : "收藏期限：永久"
        );

        setText(
            "ticket-status",
            getStatusLabel(reward)
        );

        redeemButton.hidden = status === "permanent";

        redeemButton.disabled = status !== "available";

        const buttonLabels = {
            available: "标记为已兑换",
            redeemed: "已完成兑换",
            expired: "兑换券已过期",
            permanent: "永久珍藏",
            unrevealed: "请先揭晓圣诞礼物"
        };

        redeemButton.textContent = buttonLabels[status];

        // SSR opening and replay button

        ssrReplayButton.hidden = !isSSR(reward);

        ssrReplayButton.disabled = ssrLoading;

        ssrReplayButton.textContent =
            reward.revealed === true
                ? "✦ 重温圣诞惊喜"
                : "🎁 打开圣诞礼物";

        const ticket = document.querySelector(".ticket");

        ticket.dataset.status = status;

        ticket.dataset.rarity = reward.rarity;

        ticket.classList.toggle(
            "redeemed",
            status === "redeemed"
        );

        if (!dialog.open) {
        dialog.showModal();
        }
    }


    // ===== SSR Dynamic Asset Loader =====

    function loadSSRAsset(url, type) {

        const key = `${type}:${url}`;

        if (ssrAssetPromises.has(key)) {
            return ssrAssetPromises.get(key);
        }

        const promise = new Promise((resolve, reject) => {

            const element = document.createElement(
                type === "css" ? "link" : "script"
            );

            if (type === "css") {

                element.rel = "stylesheet";
                element.href = url;

            } else {

                element.src = url;
                element.async = true;
            }

            element.onload = () => resolve();

            element.onerror = () => {

                element.remove();

                reject(
                    new Error("无法加载：" + url)
                );
            };

            document.head.appendChild(element);
        });

        ssrAssetPromises.set(key, promise);

        promise.catch(() => {
            ssrAssetPromises.delete(key);
        });

        return promise;
    }

    async function loadSSRAnimation() {

        await loadSSRAsset("ssr.css", "css");

        if (typeof window.showSSRReward !== "function") {

            await loadSSRAsset("ssr.js", "js");
        }

        if (typeof window.showSSRReward !== "function") {

            throw new Error("SSR animation unavailable");
        }

        return window.showSSRReward;
    }


    // ===== SSR Opening and Replay =====

    ssrReplayButton.addEventListener("click", async () => {

        if (ssrLoading || selectedDay === null) {
            return;
        }

        const day = selectedDay;

        const reward = loadCollection()[day];

        if (!reward || !isSSR(reward)) {
            return;
        }

        ssrLoading = true;

        ssrReplayButton.disabled = true;

        ssrReplayButton.textContent = "正在准备圣诞礼物……";

        try {

            const handler = await loadSSRAnimation();

            if (selectedDay !== day || !dialog.open) {
                ssrLoading = false;
                ssrReplayButton.disabled = false;
                return;
            }

            dialog.close();

            await handler(reward, () => {

                ssrLoading = false;

                renderCollection();

                openTicket(day);
            });

        } catch (error) {

            console.error("SSR replay failed:", error);

            ssrLoading = false;

            alert(
                "熊熊正在重新准备礼物，请稍后再试。"
        );

            openTicket(day);
        }

    });


    redeemButton.addEventListener("click", () => {

        if (selectedDay === null) return;

        const collection = loadCollection();

        const reward = collection[selectedDay];

        if (!reward) return;

        if (getRewardStatus(reward) !== "available") {

            alert("这份惊喜目前无法兑换哦！");

            openTicket(selectedDay);

            return;
        }

        const confirmed = confirm(
            `确定将「${reward.name}」标记为已兑换吗？\n\n` +
            "请在实际收到礼物后再确认。\n" +
            "确认后不可重复兑换，但兑换券将永久保留在收藏册中。"
        );

        if (!confirmed) return;

        reward.redeemed = true;

        reward.redeemedAt = ChristmasGifts.today();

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
