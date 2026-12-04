
/* Christmas 2026 - Official Gift Engine */

window.ChristmasGifts = (() => {

    const STORAGE_KEY =
        "christmas2026_official_collection";

    const DAYS = [21, 22, 23, 24, 25, 26, 27];

    // LOCAL DEVELOPMENT ONLY
    const TEST_MODE = false;
    const TEST_DATE = "2026-12-21";
    function today() {

        if (TEST_MODE) {
            return TEST_DATE;
        }

        return new Intl.DateTimeFormat("sv-SE", {
            timeZone: "Asia/Shanghai",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(new Date());
    }

    function dateFor(day) {
        return `2026-12-${day}`;
    }

    function getCollection() {

        try {

            return JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "{}"
            ) || {};

        } catch (error) {

            console.error(error);
            return {};
        }
    }

    function isUnlocked(day) {

        return DAYS.includes(day)
            && today() >= dateFor(day);
    }

    function isClaimed(day) {

        const collection = getCollection();

        return Boolean(collection[day]);
    }

    function availableDays() {

        return DAYS.filter(day =>
            isUnlocked(day) && !isClaimed(day)
        );
    }

    function nextAvailableDay() {

        return availableDays()[0] ?? null;
    }

    async function loadGift(day) {

        if (!isUnlocked(day)) {
            throw new Error("这份惊喜还没有解锁哦！");
        }

        if (isClaimed(day)) {
            throw new Error("这份惊喜已经收藏过啦！");
        }

        const response = await fetch(
            `gifts/${dateFor(day)}.json`,
            { cache: "no-store" }
        );

        if (!response.ok) {
            throw new Error(
                "熊熊正在准备这份礼物，请稍后再试。"
            );
        }

        const gift = await response.json();

        if (
            gift.date !== dateFor(day) ||
            !gift.id ||
            !gift.name
        ) {
            throw new Error("礼物资料暂时无法读取。");
        }

        return gift;
    }

    function saveGift(day, gift) {

        if (!isUnlocked(day)) {
            throw new Error("礼物尚未解锁。");
        }

        if (gift.date !== dateFor(day)) {
            throw new Error("礼物日期不正确。");
        }

        const collection = getCollection();

        if (collection[day]) {
            return collection[day];
        }

        collection[day] = {
            ...gift,
            number: gift.id,
            receivedAt: today(),
            redeemed: false
        };

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(collection)
        );

        return collection[day];
    }

    return {
        today,
        getCollection,
        isUnlocked,
        isClaimed,
        availableDays,
        nextAvailableDay,
        loadGift,
        saveGift
    };

})();
