document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "pt_cookie_consent_v2";
  const askBox = document.getElementById("cookie_consent_v2-ask_table");
  const customBox = document.getElementById("cookie_consent_v2-customize_table");
  const entryBtn = document.getElementById("cookie_consent_v2-entry");
  const acceptBtn = document.getElementById("cookie_consent_v2-accept_all");
  const rejectBtn = document.getElementById("cookie_consent_v2-reject_all");
  const customizeBtn = document.getElementById("cookie_consent_v2-customize");
  const applyBtn = document.getElementById("cookie_consent_v2-apply");

  const inputs = {
    preferences: document.getElementById("cookie_consent_v2-input_preferences"),
    statistics: document.getElementById("cookie_consent_v2-input_statistics"),
    marketing: document.getElementById("cookie_consent_v2-input_marketing")
  };

  const hideAll = () => {
    if (askBox) askBox.classList.remove("open");
    if (customBox) customBox.classList.remove("open");
  };

  const setAll = (state) => {
    Object.values(inputs).forEach((el) => {
      if (el) el.checked = state;
    });
  };

  const saveState = (state) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
    hideAll();
  };

  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  } catch (_) {}

  if (!saved && askBox) {
    askBox.classList.add("open");
  } else if (saved) {
    Object.keys(inputs).forEach((key) => {
      if (inputs[key] && typeof saved[key] === "boolean") {
        inputs[key].checked = saved[key];
      }
    });
  }

  if (entryBtn) {
    entryBtn.addEventListener("click", () => {
      const customOpen = customBox && customBox.classList.contains("open");
      const askOpen = askBox && askBox.classList.contains("open");
      hideAll();
      if (!customOpen && !askOpen && askBox) {
        askBox.classList.add("open");
      }
    });
  }

  if (acceptBtn) {
    acceptBtn.addEventListener("click", () => {
      setAll(true);
      saveState({ necessary: true, preferences: true, statistics: true, marketing: true });
    });
  }

  if (rejectBtn) {
    rejectBtn.addEventListener("click", () => {
      setAll(false);
      saveState({ necessary: true, preferences: false, statistics: false, marketing: false });
    });
  }

  if (customizeBtn) {
    customizeBtn.addEventListener("click", () => {
      if (askBox) askBox.classList.remove("open");
      if (customBox) customBox.classList.add("open");
    });
  }

  if (applyBtn) {
    applyBtn.addEventListener("click", () => {
      saveState({
        necessary: true,
        preferences: Boolean(inputs.preferences && inputs.preferences.checked),
        statistics: Boolean(inputs.statistics && inputs.statistics.checked),
        marketing: Boolean(inputs.marketing && inputs.marketing.checked)
      });
    });
  }
});
