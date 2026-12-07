document.addEventListener("DOMContentLoaded", () => {
  const langSwitch = document.querySelector(".site_top_panel_block-switch");
  const langBtn = langSwitch ? langSwitch.querySelector(".site_top_panel_block-lbtn") : null;
  const langMenu = langSwitch ? langSwitch.querySelector(".site_top_panel_block-lmenu") : null;

  if (!langSwitch || !langBtn || !langMenu) return;

  langBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = langMenu.classList.toggle("open");
    langBtn.setAttribute("aria-expanded", String(isOpen));
  });

  document.addEventListener("click", (e) => {
    if (!langSwitch.contains(e.target)) {
      langMenu.classList.remove("open");
      langBtn.setAttribute("aria-expanded", "false");
    }
  });
});
