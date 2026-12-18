document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("site_footer_block-footer-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
});

