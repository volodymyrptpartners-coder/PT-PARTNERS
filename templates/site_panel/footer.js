document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("site-footer-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
