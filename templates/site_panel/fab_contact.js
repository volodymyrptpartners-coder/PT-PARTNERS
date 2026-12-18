document.addEventListener("DOMContentLoaded", () => {
  if (window.innerWidth < 720) {
    const fabEl = document.getElementById("contact_fab_block-fab");
    if (fabEl && fabEl.parentNode) {
      fabEl.parentNode.removeChild(fabEl);
    }
  }
});

