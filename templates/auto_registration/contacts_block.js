/* contacts_block.js */
document.addEventListener("DOMContentLoaded", () => {
  const cards = document.querySelectorAll(".contacts_block-card[data-copy]");

  cards.forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-no-copy]")) return;

      const text = card.getAttribute("data-copy");
      if (!text) return;

      const showCheckmark = () => {
        card.classList.add("copied");
        clearTimeout(card._copyTimer);
        card._copyTimer = setTimeout(() => {
          card.classList.remove("copied");
        }, 1600);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(showCheckmark).catch(() => {});
      }
    });
  });
});
