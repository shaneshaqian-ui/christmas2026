
const machine = document.getElementById("machine");
const pool = document.getElementById("ball-pool");
const knob = document.getElementById("knob");
const spinButton = document.getElementById("spin-button");
const droppedBall = document.getElementById("dropped-ball");
const statusText = document.getElementById("status");
const overlay = document.getElementById("reward-overlay");

let state = "ready";
let currentDay = null;
let currentGift = null;



const animationAssets = new Map();

function loadAnimationAsset(url, type) {

    const key = `${type}:${url}`;

    if (animationAssets.has(key)) {
        return animationAssets.get(key);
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
        }

        element.onload = () => resolve();

        element.onerror = () => {

            element.remove();

            reject(
                new Error(`Unable to load ${url}`)
            );
        };

        document.head.appendChild(element);
    });

    animationAssets.set(key, promise);

    promise.catch(() => {
        animationAssets.delete(key);
    });

    return promise;
}

async function loadGiftAnimation(reward) {

    const animation = reward.animation;

    if (!animation) return null;

    try {

        await Promise.all([
            loadAnimationAsset(
                animation.stylesheet,
                "css"
            ),
            loadAnimationAsset(
                animation.script,
                "js"
            )
        ]);

        const handler = window[animation.handler];

        if (typeof handler !== "function") {
            throw new Error("Animation handler unavailable");
        }

        return handler;

    } catch (error) {

        console.warn(
            "Special animation unavailable:",
            error
        );

        return null;
    }
}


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


function playEffect(name) {
    if (typeof window.playGachaSound === "function") {
        window.playGachaSound(name);
    }
}


async function spin() {

    if (state !== "ready") return;

    currentDay = ChristmasGifts.nextAvailableDay();
    currentGift = null;

    if (currentDay === null) {

        statusText.textContent =
            "今天没有可以领取的新惊喜啦！";

        return;
    }

    state = "loading";

    knob.disabled = true;
    spinButton.disabled = true;

    statusText.textContent =
        "熊熊正在准备你的圣诞惊喜……";

    try {

        currentGift =
            await ChristmasGifts.loadGift(currentDay);

    } catch (error) {

        console.error(error);

        statusText.textContent = error.message;

        state = "ready";
        knob.disabled = false;
        spinButton.disabled = false;

        return;
    }

    state = "spinning";

    statusText.textContent =
        "扭蛋正在转动……";

    machine.classList.add("spinning");

    playEffect("spin");

    setTimeout(() => {

        machine.classList.remove("spinning");

        droppedBall.hidden = false;
        droppedBall.disabled = false;

        state = "waiting";

        spinButton.textContent = "打开扭蛋";
        spinButton.disabled = false;

        statusText.textContent =
            "你的圣诞惊喜已经到达！";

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

    if (!currentGift || currentDay === null) return;

    let reward;

    try {

        reward = ChristmasGifts.saveGift(
            currentDay,
            currentGift
        );

    } catch (error) {

        console.error(error);

        statusText.textContent =
            "暂时无法保存惊喜，请再试一次。";

        return;
    }

    state = "revealing";

    spinButton.disabled = true;
    droppedBall.disabled = true;

    statusText.textContent =
        "正在打开你的惊喜……";

    droppedBall.classList.add("opening");

    setTimeout(async () => {

        droppedBall.hidden = true;
        droppedBall.classList.remove("opening");

        statusText.textContent =
            "这份惊喜已经收入收藏册啦！";

        if (reward.animation) {

            const handler = await loadGiftAnimation(reward);

            if (handler) {

                try {

                    await handler(reward, finishReward);

                    return;

                } catch (error) {

                    console.warn(
                        "Special animation failed:",
                        error
                    );
                }
            }
        }

        document.getElementById("rarity")
            .textContent = reward.rarity;

        renderGiftArt(
            document.getElementById("reward-icon"),
            reward
        );

        document.getElementById("reward-name")
            .textContent = reward.name;

        document.getElementById("reward-description")
            .textContent = reward.description;

        document.querySelector(".reward-card")
            .dataset.rarity = reward.rarity;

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


function finishReward() {

    overlay.hidden = true;

    state = "ready";

    currentDay = null;
    currentGift = null;

    knob.disabled = false;
    spinButton.disabled = false;
    droppedBall.disabled = false;

    spinButton.textContent = "再转一次";

    statusText.textContent = "还想再试一次吗？";
}

document.getElementById("close-reward")
    .addEventListener("click", finishReward);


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