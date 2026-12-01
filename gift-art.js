
/* Christmas 2026 - Gift Artwork */

window.renderGiftArt = function (container, reward) {

    if (!container) return;

    container.replaceChildren();

    const fallback = reward.icon || "🎁";

    if (!reward.image) {
        container.textContent = fallback;
        return;
    }

    const image = document.createElement("img");

    image.className = "gift-art";
    image.alt = reward.name || "圣诞惊喜";

    image.addEventListener("error", () => {
        container.textContent = fallback;
    }, { once: true });

    container.appendChild(image);

    image.src = reward.image;
};
