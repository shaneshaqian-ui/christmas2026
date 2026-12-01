
// ==========================================
// CHRISTMAS POST OFFICE
// Letter Engine V0.6
// ==========================================

window.ChristmasMail = (() => {

    const STORAGE_KEY =
        "christmas2026_letter_collection";

    const LETTER_DAYS = [17, 21, 24, 25, 27];

    function today() {
        return ChristmasGifts.today();
    }

    function dateFor(day) {
        return `2026-12-${day}`;
    }

    function getCollection() {

        try {

            return JSON.parse(
                localStorage.getItem(STORAGE_KEY)
                || "{}"
            ) || {};

        } catch (error) {

            console.error(error);
            return {};
        }
    }

    function isUnlocked(day) {

        return LETTER_DAYS.includes(day)
            && today() >= dateFor(day);
    }

    function isRead(day) {

        return Boolean(
            getCollection()[day]?.read
        );
    }

    function availableDays() {

        return LETTER_DAYS.filter(
            day => isUnlocked(day)
        );
    }

    function unreadDays() {

        return availableDays().filter(
            day => !isRead(day)
        );
    }

    async function loadLetter(day) {

        if (!isUnlocked(day)) {

            throw new Error(
                "这封信还在路上哦！"
            );
        }

        const saved = getCollection()[day];

        if (saved?.letter) {
            return saved.letter;
        }

        const response = await fetch(
            `letters/${dateFor(day)}.json`,
            { cache: "no-store" }
        );

        if (!response.ok) {

            throw new Error(
                "Benny 正在派送这封信，请稍后再试。"
            );
        }

        const letter = await response.json();

        if (
            letter.date !== dateFor(day)
            || !letter.id
            || !letter.title
            || !Array.isArray(letter.content)
            || !letter.content.every(
                paragraph => typeof paragraph === "string"
            )
        ) {

            throw new Error(
                "这封信暂时无法读取。"
            );
        }

        return letter;
    }

    function markAsRead(day, letter) {

        if (!isUnlocked(day)) {
            throw new Error("信件尚未解锁。");
        }

        if (letter.date !== dateFor(day)) {
            throw new Error("信件日期不正确。");
        }

        const collection = getCollection();

        collection[day] = {
            letter,
            read: true,
            firstReadAt:
                collection[day]?.firstReadAt
                || today()
        };

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(collection)
        );
    }

    return {
        today,
        days: [...LETTER_DAYS],
        dateFor,
        getCollection,
        isUnlocked,
        isRead,
        availableDays,
        unreadDays,
        loadLetter,
        markAsRead
    };

})();
