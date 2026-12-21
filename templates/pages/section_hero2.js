document.addEventListener("DOMContentLoaded", () => {
  const buttons = document.querySelectorAll(".accordion_container-button");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".accordion_container-item");
      if (!item) return;

      const isOpen = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
    });
  });
});

