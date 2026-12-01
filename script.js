
// ==========================================
// PROJECT CHRISTMAS 2026
// Homepage V0.5.8
// ==========================================

const openingDate = new Date(
    "2026-12-21T00:00:00+08:00"
).getTime();

const openingDay = "2026-12-21";
const closingDay = "2026-12-28";

const calendarDays = [21, 22, 23, 24, 25, 26, 27];

const pad = number =>
    String(number).padStart(2, "0");

let lastCalendarSignature = "";

// ==========================================
// Countdown
// ==========================================

function updateCountdown() {

    const today = ChristmasGifts.today();

    const remaining = today >= openingDay
        ? 0
        : Math.max(0, openingDate - Date.now());

    const days = Math.floor(remaining / 86400000);

    const hours =
        Math.floor(remaining / 3600000) % 24;

    const minutes =
        Math.floor(remaining / 60000) % 60;

    const seconds =
        Math.floor(remaining / 1000) % 60;

    document.getElementById("days").textContent =
        pad(days);

    document.getElementById("hours").textContent =
        pad(hours);

    document.getElementById("minutes").textContent =
        pad(minutes);

    document.getElementById("seconds").textContent =
        pad(seconds);

    const label = document.getElementById(
        "countdown-label"
    );

    if (today >= closingDay) {

        label.textContent =
            "圣诞活动已结束，惊喜仍然为你保留";

    } else if (today >= openingDay) {

        label.textContent =
            "圣诞扭蛋屋正式营业啦！";

    } else {

        label.textContent =
            "距离扭蛋屋正式营业还有";
    }
}

// ==========================================
// Christmas calendar
// ==========================================

function renderCalendar() {

    const calendar =
        document.getElementById("calendar");

    const today = ChristmasGifts.today();

    const collection =
        ChristmasGifts.getCollection();

    const claimedDays = calendarDays.filter(
        day => Boolean(collection[day])
    );

    const signature = JSON.stringify([
        today,
        claimedDays
    ]);

    if (signature === lastCalendarSignature) {
        return;
    }

    lastCalendarSignature = signature;

    calendar.replaceChildren();

    let count = 0;
    let availableCount = 0;

    calendarDays.forEach(day => {

        const date = `2026-12-${day}`;

        const claimed = Boolean(collection[day]);

        const unlocked =
            ChristmasGifts.isUnlocked(day);

        let status;
        let icon;
        let label;

        if (claimed) {

            status = "claimed";
            icon = "✓";
            label = "已收藏";

            count++;

        } else if (!unlocked) {

            status = "locked";
            icon = day === 25 ? "🎄" : "🔒";
            label = "尚未解锁";

        } else if (today === date) {

            status = "today";
            icon = "🎁";
            label = "今日惊喜";

            availableCount++;

        } else {

            status = "available";
            icon = "🎁";
            label = "待领取";

            availableCount++;
        }

        const card = document.createElement("button");

        card.type = "button";
        card.className = "calendar-day";
        card.dataset.status = status;

        if (day === 25) {
            card.classList.add("special");
        }

        card.innerHTML = `
            <small>DEC</small>
            <span>${day}</span>
            <div class="day-icon">${icon}</div>
            <small>${label}</small>
        `;

        card.setAttribute(
            "aria-label",
            `12月${day}日，${label}`
        );

        if (status === "locked") {

            card.disabled = true;

        } else if (status === "claimed") {

            card.addEventListener("click", () => {
                window.location.href = "collection.html";
            });

        } else {

            card.addEventListener("click", () => {
                window.location.href = "gacha.html";
            });
        }

        calendar.appendChild(card);
    });

    document.getElementById(
        "calendar-progress-text"
    ).textContent =
        `已经收藏 ${count} / 7 份圣诞惊喜`;

    document.getElementById(
        "calendar-progress-fill"
    ).style.width = `${count / 7 * 100}%`;

    const hint =
        document.getElementById("calendar-hint");

    if (count === 7) {

        hint.textContent =
            "恭喜你，集齐了全部圣诞惊喜！";

    } else if (today < openingDay) {

        hint.textContent =
            "七份小小的幸福，正在等待与你见面。";

    } else if (availableCount > 0) {

        hint.textContent =
            `还有 ${availableCount} 份惊喜等你领取哦！`;

    } else {

        hint.textContent =
            "今天的惊喜已经收好啦，记得明天再来！";
    }
}

// ==========================================
// Menu interactions
// ==========================================

document.querySelectorAll(".menu-card")
    .forEach(button => {

        button.addEventListener("click", () => {

            const page = button.dataset.page;

            if (page === "calendar") {

                document.querySelector(
                    ".calendar-section"
                ).scrollIntoView({
                    behavior: "smooth"
                });

            } else if (page === "collection") {

                window.location.href =
                    "collection.html";

            } else if (page === "gacha") {

                window.location.href =
                    "gacha.html";

            } else if (page === "mail") {
                    window.location.href = "mail.html";
                }
        });
    });



function updateMailNotification() {

    const button = document.querySelector(
        '.menu-card[data-page="mail"]'
    );

    const badge = document.getElementById(
        "home-mail-badge"
    );

    const note = document.getElementById(
        "home-mail-note"
    );

    if (
        !button ||
        !badge ||
        !note ||
        !window.ChristmasMail
    ) {
        return;
    }

    const unread =
        ChristmasMail.unreadDays().length;

    const received =
        ChristmasMail.availableDays().length;

    badge.textContent = unread;
    badge.hidden = unread === 0;

    button.classList.toggle(
        "has-unread-mail",
        unread > 0
    );

    if (unread > 0) {

        note.textContent =
            `你有 ${unread} 封新的来信`;

    } else if (received > 0) {

        note.textContent =
            "收藏每一封温暖的来信";

    } else {

        note.textContent =
            "圣诞来信正在路上";
    }
}


// ==========================================
// Initialise
// ==========================================

function refreshHomepage() {

    updateCountdown();
    renderCalendar();
    updateMailNotification();
}

refreshHomepage();

setInterval(refreshHomepage, 1000);

window.addEventListener(
    "pageshow",
    refreshHomepage
);

window.addEventListener(
    "storage",
    refreshHomepage
);

document.addEventListener(
    "visibilitychange",
    () => {

        if (!document.hidden) {
            refreshHomepage();
        }
    }
);
