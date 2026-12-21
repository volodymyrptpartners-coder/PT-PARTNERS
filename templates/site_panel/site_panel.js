document.addEventListener("DOMContentLoaded", () => {
  const box = document.querySelector(".lang-switch");
  if (!box) return;
  const btn = box.querySelector(".lang-switch__btn");
  const menu = box.querySelector(".lang-switch__menu");
  if (!btn || !menu) return;

  const close = () => {
    menu.classList.remove("open");
    btn.setAttribute("aria-expanded", "false");
  };

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = menu.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
  });

  document.addEventListener("click", (e) => {
    if (!box.contains(e.target)) close();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
});

