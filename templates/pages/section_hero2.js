document.addEventListener("DOMContentLoaded", () => {
  const buttons = document.querySelectorAll(".acc__btn");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".acc__item");
      if (!item) return;

      const isOpen = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
    });
  });
});

