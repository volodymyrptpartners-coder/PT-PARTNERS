console.log("[COOKIE CONSENT] JS file loaded");
document.addEventListener("DOMContentLoaded", () => {
  const DEBUG = true;
  const STORAGE_KEY = "pt_cookie_consent_v2";

  const log = (...args) => {
    if (DEBUG) console.log("[COOKIE CONSENT]", ...args);
  };

  const warn = (...args) => {
    console.warn("[COOKIE CONSENT]", ...args);
  };

  const error = (...args) => {
    console.error("[COOKIE CONSENT]", ...args);
  };

  log("DOMContentLoaded fired");

  // HTML elements
  const askBox = document.getElementById("cookie_consent_v2-ask_table");
  const customBox = document.getElementById("cookie_consent_v2-customize_table");

  const entryBtn = document.getElementById("cookie_consent_v2-entry");
  const acceptBtn = document.getElementById("cookie_consent_v2-accept_all");
  const rejectBtn = document.getElementById("cookie_consent_v2-reject_all");
  const customizeBtn = document.getElementById("cookie_consent_v2-customize");
  const applyBtn = document.getElementById("cookie_consent_v2-apply");

  const inputs = {
    necessary: document.getElementById("cookie_consent_v2-input_necessary"),
    preferences: document.getElementById("cookie_consent_v2-input_preferences"),
    statistics: document.getElementById("cookie_consent_v2-input_statistics"),
    marketing: document.getElementById("cookie_consent_v2-input_marketing")
  };

  // Перевірка HTML
  const elements = {
    askBox,
    customBox,
    entryBtn,
    acceptBtn,
    rejectBtn,
    customizeBtn,
    applyBtn,
    ...inputs
  };

  log("HTML elements check:");

  Object.entries(elements).forEach(([name, element]) => {
    if (element) {
      log("FOUND:", name);
    } else {
      error("NOT FOUND:", name);
    }
  });

  // Закриття вікон
  const hideAll = () => {
    log("hideAll()");

    if (askBox) askBox.classList.remove("open");
    if (customBox) customBox.classList.remove("open");
  };

  // Стан перемикачів
  const getState = () => ({
    necessary: true,
    preferences: Boolean(inputs.preferences?.checked),
    statistics: Boolean(inputs.statistics?.checked),
    marketing: Boolean(inputs.marketing?.checked)
  });

  const setState = (state) => {
    log("setState()", state);

    if (inputs.necessary) {
      inputs.necessary.checked = true;
    }

    ["preferences", "statistics", "marketing"].forEach((key) => {
      if (inputs[key]) {
        inputs[key].checked = Boolean(state[key]);
      }
    });
  };

  // Google Consent Mode
  const updateGoogleConsent = (state) => {
    log("updateGoogleConsent() called", state);

    if (typeof window.gtag !== "function") {
      error("window.gtag is NOT available!");
      return;
    }

    const consent = {
      functionality_storage: state.preferences ? "granted" : "denied",
      personalization_storage: state.preferences ? "granted" : "denied",
      analytics_storage: state.statistics ? "granted" : "denied",
      ad_storage: state.marketing ? "granted" : "denied",
      ad_user_data: state.marketing ? "granted" : "denied",
      ad_personalization: state.marketing ? "granted" : "denied"
    };

    log("Sending Google consent update:", consent);

    try {
      window.gtag("consent", "update", consent);
      log("Google consent update queued successfully");
    } catch (err) {
      error("Google consent update failed:", err);
    }
  };

  // Збереження
  const saveState = (state) => {
    log("saveState() called", state);

    const normalizedState = {
      necessary: true,
      preferences: Boolean(state.preferences),
      statistics: Boolean(state.statistics),
      marketing: Boolean(state.marketing)
    };

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(normalizedState)
      );

      log("localStorage saved:", localStorage.getItem(STORAGE_KEY));
    } catch (err) {
      error("localStorage save failed:", err);
    }

    setState(normalizedState);
    updateGoogleConsent(normalizedState);
    hideAll();

    log("Consent process completed");
  };

  // Завантаження
  const loadState = () => {
    log("Reading localStorage:", STORAGE_KEY);

    try {
      const raw = localStorage.getItem(STORAGE_KEY);

      log("Raw localStorage value:", raw);

      const saved = JSON.parse(raw || "null");

      if (
        saved &&
        typeof saved === "object" &&
        !Array.isArray(saved)
      ) {
        const state = {
          necessary: true,
          preferences: saved.preferences === true,
          statistics: saved.statistics === true,
          marketing: saved.marketing === true
        };

        log("Valid saved state:", state);
        return state;
      }

      log("No valid saved consent found");
    } catch (err) {
      error("localStorage read failed:", err);
    }

    return null;
  };

  // Ініціалізація
  log("Initializing cookie consent");

  const savedState = loadState();

  if (savedState) {
    log("Restoring saved consent");
    setState(savedState);
    updateGoogleConsent(savedState);
    hideAll();
  } else {
    log("First visit: showing consent dialog");

    setState({
      necessary: true,
      preferences: false,
      statistics: false,
      marketing: false
    });

    if (askBox) {
      askBox.classList.add("open");
      log("Ask dialog opened");
    } else {
      error("Ask dialog element is missing");
    }
  }

  // Кнопка відкриття
  if (entryBtn) {
    entryBtn.addEventListener("click", () => {
      log("Entry button clicked");

      const isOpen =
        (askBox && askBox.classList.contains("open")) ||
        (customBox && customBox.classList.contains("open"));

      hideAll();

      if (!isOpen && askBox) {
        askBox.classList.add("open");
        log("Ask dialog opened from entry button");
      }
    });
  }

  // Прийняти все
  if (acceptBtn) {
    acceptBtn.addEventListener("click", () => {
      log("ACCEPT ALL clicked");

      saveState({
        preferences: true,
        statistics: true,
        marketing: true
      });
    });
  }

  // Відхилити все
  if (rejectBtn) {
    rejectBtn.addEventListener("click", () => {
      log("REJECT ALL clicked");

      saveState({
        preferences: false,
        statistics: false,
        marketing: false
      });
    });
  }

  // Налаштувати
  if (customizeBtn) {
    customizeBtn.addEventListener("click", () => {
      log("CUSTOMIZE clicked");

      if (askBox) askBox.classList.remove("open");

      if (customBox) {
        customBox.classList.add("open");
        log("Customize dialog opened");
      } else {
        error("Customize dialog is missing");
      }
    });
  }

  // Застосувати
  if (applyBtn) {
    applyBtn.addEventListener("click", () => {
      log("APPLY clicked");

      const state = getState();

      log("Selected settings:", state);

      saveState(state);
    });
  }

  log("Initialization completed");
});
