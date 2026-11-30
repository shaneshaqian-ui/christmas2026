
const machine = document.getElementById("machine");
const pool = document.getElementById("ball-pool");
const knob = document.getElementById("knob");
const spinButton = document.getElementById("spin-button");
const droppedBall = document.getElementById("dropped-ball");
const statusText = document.getElementById("status");
const overlay = document.getElementById("reward-overlay");

let state = "ready";

// Decorative capsules

const colors = [
    "#c77c82",
    "#83a58a",
    "#d9b879",
    "#b4a0c9",
    "#88b5c4"
];

const positions = [
    [12, 148], [65, 155], [119, 151], [174, 144],
    [0, 99], [51, 104], [106, 101], [161, 95],
    [31, 54], [86, 57], [142, 48],
    [84, 12]
];

positions.forEach(([x, y], i) => {
    const ball = document.createElement("div");

    ball.className = "ball";
    ball.style.left = `${x}px`;
    ball.style.top = `${y}px`;

    ball.style.setProperty(
        "--ball-color",
        colors[i % colors.length]
    );

    ball.style.setProperty(
        "--delay",
        `${(i % 4) * 0.03}s`
    );

    pool.appendChild(ball);
});

// Fictional demo rewards only

const demoRewards = [
    {
        name: "圣诞小星星",
        icon: "⭐",
        rarity: "R",
        description: "送你一颗闪闪发光的小星星。"
    },
    {
        name: "冬日雪花",
        icon: "❄️",
        rarity: "R",
        description: "收藏一片永远不会融化的雪花。"
    },
    {
        name: "幸运铃铛",
        icon: "🔔",
        rarity: "SR",
        description: "愿好运伴随你的每一天。"
    },
    {
        name: "圣诞魔法",
        icon: "🎄",
        rarity: "SSR",
        description: "来自圣诞扭蛋屋的一点点魔法。"
    }
];

function playEffect(name) {
    if (typeof window.playGachaSound === "function") {
        window.playGachaSound(name);
    }
}

function spin() {
    if (state !== "ready") return;

    state = "spinning";

    knob.disabled = true;
    spinButton.disabled = true;

    statusText.textContent = "扭蛋正在转动中……";

    machine.classList.add("spinning");

    playEffect("spin");

    setTimeout(() => {
        machine.classList.remove("spinning");

        droppedBall.hidden = false;

        state = "waiting";

        statusText.textContent = "扭蛋掉出来啦！";

        spinButton.textContent = "打开扭蛋";
        spinButton.disabled = false;

        playEffect("drop");

    }, 1800);
}

function createSparkles() {
    const container = document.getElementById("sparkles");

    container.innerHTML = "";

    for (let i = 0; i < 40; i++) {
        const star = document.createElement("span");

        star.className = "sparkle";
        star.textContent = i % 3 === 0 ? "★" : "✦";

        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;
        star.style.fontSize = `${10 + Math.random() * 22}px`;
        star.style.animationDelay = `${Math.random() * .5}s`;

        container.appendChild(star);
    }
}


function openCapsule() {

    if (state !== "waiting") return;

    state = "revealing";

    spinButton.disabled = true;
    droppedBall.disabled = true;

    const reward = demoRewards[
        Math.floor(Math.random() * demoRewards.length)
    ];

    statusText.textContent = "正在打开你的惊喜……";

    droppedBall.classList.add("opening");

    setTimeout(() => {

        droppedBall.hidden = true;
        droppedBall.classList.remove("opening");

        document.getElementById("rarity").textContent =
            reward.rarity;

        document.getElementById("reward-icon").textContent =
            reward.icon;

        document.getElementById("reward-name").textContent =
            reward.name;

        document.getElementById("reward-description").textContent =
            reward.description;

        document.querySelector(".reward-card")
            .dataset.rarity = reward.rarity;

        statusText.textContent = saveDemoReward(reward);
        
        overlay.hidden = false;

        createSparkles();

        playEffect("reward");

    }, 1200);
}


knob.addEventListener("click", spin);

droppedBall.addEventListener("click", openCapsule);

spinButton.addEventListener("click", () => {
    if (state === "ready") {
        spin();
    } else if (state === "waiting") {
        openCapsule();
    }
});

document.getElementById("close-reward")
    .addEventListener("click", () => {

        overlay.hidden = true;

        state = "ready";

        knob.disabled = false;
        spinButton.disabled = false;
        droppedBall.disabled = false;

        spinButton.textContent = "再转一次";

        statusText.textContent = "还想再试一次吗？";
    });

// Christmas atmosphere

const snowLayer = document.getElementById("snow-layer");

for (let i = 0; i < 45; i++) {
    const snow = document.createElement("span");

    snow.className = "snowflake";
    snow.textContent = i % 4 === 0 ? "❄" : "•";

    snow.style.left = `${Math.random() * 100}%`;
    snow.style.fontSize = `${5 + Math.random() * 12}px`;
    snow.style.opacity = 0.3 + Math.random() * 0.6;
    snow.style.animationDuration = `${9 + Math.random() * 15}s`;
    snow.style.animationDelay = `${-Math.random() * 24}s`;

    snowLayer.appendChild(snow);
}

const lights = document.getElementById("christmas-lights");

for (let i = 0; i < 24; i++) {
    const light = document.createElement("span");

    light.className = "christmas-bulb";

    light.style.setProperty("--i", i);
    light.style.animationDelay = `${i * 0.23}s`;

    lights.appendChild(light);
} 


// ==================================
// V0.2.2 — Shopkeeper dialogues
// ==================================

const bearSpeech = document.getElementById("bear-speech");
const bennySpeech = document.getElementById("benny-speech");
const shopStage = document.querySelector(".shop-stage");

const keeperDialogues = {

    ready: {
        bear: "欢迎光临！今天也有惊喜哦！",
        benny: "汪！快来转扭蛋吧！"
    },

    spinning: {
        bear: "正在为你准备惊喜……",
        benny: "汪！好期待！"
    },

    waiting: {
        bear: "你的扭蛋到啦！",
        benny: "快打开看看！"
    },

    revealing: {
        bear: "圣诞魔法即将揭晓！",
        benny: "会是什么呢？"
    },

    rewarded: {
        bear: "恭喜你获得新的惊喜！",
        benny: "今天也要开心哦！"
    }
};

let lastKeeperState = "";

function updateSpeech(element, message) {

    if (!element) return;

    element.textContent = message;

    element.classList.remove("talking");

    void element.offsetWidth;

    element.classList.add("talking");
}

function updateShopkeepers() {

    const currentKeeperState =
        !overlay.hidden ? "rewarded" : state;

    if (currentKeeperState === lastKeeperState) {
        return;
    }

    lastKeeperState = currentKeeperState;

    const dialogue =
        keeperDialogues[currentKeeperState];

    if (!dialogue) return;

    updateSpeech(bearSpeech, dialogue.bear);
    updateSpeech(bennySpeech, dialogue.benny);

    if (shopStage) {

        shopStage.classList.toggle(
            "is-spinning",
            currentKeeperState === "spinning"
        );
    }
}

updateShopkeepers();

setInterval(updateShopkeepers, 150);


// V0.3 — Save demo rewards

function saveDemoReward(reward) {

    const key = "christmas2026_demo_collection";

    try {

        const collection = JSON.parse(
            localStorage.getItem(key) || "{}"
        ) || {};

        const days = [21, 22, 23, 24, 25, 26, 27];

        const day = days.find(
            d => !collection[d]
        );

        if (day === undefined) {

            return "测试收藏册已经集满啦！";
        }

        const receivedAt =
            new Intl.DateTimeFormat("sv-SE", {
                timeZone: "Asia/Shanghai",
                year: "numeric",
                month: "2-digit",
                day: "2-digit"
            }).format(new Date());

        collection[day] = {

            name: reward.name,

            icon: reward.icon,

            rarity: reward.rarity,

            description: reward.description,

            number: `DEMO-2026-${day}`,

            receivedAt: receivedAt,

            expiry: `2027-12-${day}`,

            redeemed: false
        };

        localStorage.setItem(
            key,
            JSON.stringify(collection)
        );

        return "这份惊喜已经收入收藏册啦！";

    } catch (error) {

        console.error(
            "Unable to save reward:",
            error
        );

        return "暂时无法保存这份惊喜。";
    }
}
