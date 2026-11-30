
// ==========================================
// PROJECT CHRISTMAS 2026
// Homepage V0.1
// ==========================================

const openingDate = new Date(
    "2026-12-21T00:00:00+08:00"
).getTime();

const closingDate = new Date(
    "2026-12-28T00:00:00+08:00"
).getTime();

const pad = number => String(number).padStart(2, "0");

// ==========================================
// Countdown
// ==========================================

function updateCountdown() {

    const now = Date.now();
    const remaining = Math.max(0, openingDate - now);

    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor(
        remaining / 3600000
    ) % 24;
    const minutes = Math.floor(
        remaining / 60000
    ) % 60;
    const seconds = Math.floor(
        remaining / 1000
    ) % 60;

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

    if (now >= closingDate) {
        label.textContent =
            "圣诞活动已结束，惊喜仍然为你保留";
    } else if (now >= openingDate) {
        label.textContent =
            "圣诞扭蛋屋正式营业啦！";
    }

}

// ==========================================
// Christmas calendar
// ==========================================

function renderCalendar() {

    const calendar = document.getElementById("calendar");
    const now = Date.now();

    calendar.innerHTML = "";

    for (let day = 21; day <= 27; day++) {

        const unlockDate = new Date(
            `2026-12-${day}T00:00:00+08:00`
        ).getTime();

        const unlocked = now >= unlockDate;

        const card = document.createElement("div");

        card.className = "calendar-day";

        if (day === 25) {
            card.classList.add("special");
        }

        card.innerHTML = `
            <small>DEC</small>
            <span>${day}</span>
            <div class="day-icon">
                ${unlocked ? "🎁" : "🔒"}
            </div>
            <small>
                ${unlocked ? "已解锁" : "待解锁"}
            </small>
        `;

        calendar.appendChild(card);

    }

}

// ==========================================
// Menu interactions
// ==========================================


document.querySelectorAll(".menu-card").forEach(button => {

    button.addEventListener("click", () => {

        const page = button.dataset.page;

        if (page === "calendar") {

            document.querySelector(
                ".calendar-section"
            ).scrollIntoView({
                behavior: "smooth"
            });

        } else if (page === "collection") {

            window.location.href = "collection.html";

        } else {

            alert("熊熊和 Benny 正在准备中，敬请期待！");

        }

    });

});


// ==========================================
// Initialise
// ==========================================

updateCountdown();
renderCalendar();

setInterval(updateCountdown, 1000);
setInterval(renderCalendar, 1000);

const gachaEntry = document.querySelector(
    '[data-page="gacha"]'
);

if (gachaEntry) {
    const newEntry = gachaEntry.cloneNode(true);

    gachaEntry.replaceWith(newEntry);

    newEntry.addEventListener("click", () => {
        window.location.href = "gacha.html";
    });
}