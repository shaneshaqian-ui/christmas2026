
(() => {

    // ========================================
    // V0.7.4 — Dynamic Shopkeeper Messages
    // ========================================

    const bearElement =
        document.getElementById("bear-daily-message");

    const bennyElement =
        document.getElementById("benny-daily-message");

    if (!bearElement || !bennyElement) return;

    let lastSignature = "";

    const messages = {

        before: [
            "圣诞小店正在进行最后的准备工作，请耐心等待哦！",
            "汪！礼物已经全部包装好了，熊熊说不可以偷看！"
        ],

        21: [
            "欢迎光临！圣诞小店今天正式营业啦！",
            "本店不收会员费，也不收服务费。"
        ],

        22: [
            "今天也有一份小小的快乐在等你。",
            "熊熊，今天可以申请员工零食补贴吗？"
        ],

        23: [
            "距离圣诞节还有两天，今天也要开开心心的哦！",
            "本店正在播放圣诞音乐，音响设备由投资人赞助。"
        ],

        24: [
            "平安夜快乐！愿你今晚有一个甜甜的梦。",
            "今晚我要负责守护所有圣诞礼物，绝对不会偷吃！"
        ],

        25: [
            "圣诞快乐！愿你喜欢我们为你准备的每一份惊喜。",
            "汪！今天可是圣诞节，记得给自己多一点快乐！"
        ],

        26: [
            "今天的惊喜有一点特别，请亲自打开看看吧。",
            "本店今日执行最高级别保密协议，连我都不能说！"
        ],

        27: [
            "今天是最后一份惊喜送达的日子，谢谢你来陪我们过圣诞节。",
            "虽然今天是最后一天，但我们准备的快乐还可以慢慢享用哦！"
        ],

        after: [
            "圣诞小店的节日营业结束啦，没领取的惊喜依然为你保留。",
            "收藏册和圣诞信箱会一直开放，欢迎随时回来看看我们！"
        ],

        complete: [
            "七份惊喜已经全部收藏完成！谢谢你陪我们度过这个圣诞节。",
            "汪！本店年度快乐派送任务圆满完成！"
        ]
    };

    function getDailyMessages(today, claimedCount) {

        if (claimedCount === 7) {
            return messages.complete;
        }

        if (today < "2026-12-21") {
            return messages.before;
        }

        if (today > "2026-12-27") {
            return messages.after;
        }

        const day = Number(today.slice(-2));

        return messages[day] || messages.before;
    }

    function renderCharacters() {

        if (!window.ChristmasGifts) return;

        const today = ChristmasGifts.today();

        const collection =
            ChristmasGifts.getCollection();

        const claimedCount =
            [21, 22, 23, 24, 25, 26, 27]
                .filter(day => Boolean(collection[day]))
                .length;

        const availableCount =
            ChristmasGifts.availableDays().length;

        const unreadCount = window.ChristmasMail
            ? ChristmasMail.unreadDays().length
            : 0;

        const signature = JSON.stringify([
            today,
            claimedCount,
            availableCount,
            unreadCount
        ]);

        if (signature === lastSignature) return;

        lastSignature = signature;

        const daily =
            getDailyMessages(today, claimedCount);

        let bear = daily[0];
        let benny = daily[1];

        // Remind the guest about unclaimed gifts.

        if (availableCount > 0) {

            bear +=
                ` 还有 ${availableCount} 份惊喜等着你领取哦！`;
        }

        // Remind the guest about unread letters.

        if (unreadCount > 0) {

            benny +=
                ` 对了，邮局还有 ${unreadCount} 封未读来信！`;
        }

        bearElement.textContent = bear;
        bennyElement.textContent = benny;
    }

    // Initial rendering

    renderCharacters();

    // Refresh when date or collection changes.

    setInterval(renderCharacters, 1000);

    window.addEventListener(
        "pageshow",
        renderCharacters
    );

    window.addEventListener(
        "storage",
        renderCharacters
    );

    document.addEventListener(
        "visibilitychange",
        () => {

            if (!document.hidden) {
                renderCharacters();
            }
        }
    );

})();
