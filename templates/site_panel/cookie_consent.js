(() => {
  const DEBUG = true;
  const STORAGE_KEY = "pt_cookie_consent_v2";
  const OPEN_CLASS = "is-open";

  const log = (...args) => {
    if (DEBUG) console.log("[COOKIE CONSENT]", ...args);
  };

  log("script evaluated, readyState:", document.readyState);

  const init = () => {
    log("init started");

    const backdrop = document.getElementById("cc-backdrop");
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

    log("elements:", {
      backdrop: !!backdrop,
      askBox: !!askBox,
      customBox: !!customBox,
      entryBtn: !!entryBtn,
      acceptBtn: !!acceptBtn,
      rejectBtn: !!rejectBtn,
      customizeBtn: !!customizeBtn,
      applyBtn: !!applyBtn
    });

    [backdrop, askBox, customBox].forEach((el) => {
      if (el && el.parentElement !== document.body) {
        document.body.appendChild(el);
      }
    });

    const hideAll = () => {
      askBox?.classList.remove(OPEN_CLASS);
      customBox?.classList.remove(OPEN_CLASS);
      if (backdrop) {
        backdrop.classList.remove(OPEN_CLASS);
        backdrop.hidden = true;
      }
    };

    const openBox = (box) => {
      if (!box) return;
      hideAll();
      if (backdrop) {
        backdrop.hidden = false;
        backdrop.classList.add(OPEN_CLASS);
      }
      box.classList.add(OPEN_CLASS);
    };

    const getState = () => ({
      necessary: true,
      preferences: Boolean(inputs.preferences?.checked),
      statistics: Boolean(inputs.statistics?.checked),
      marketing: Boolean(inputs.marketing?.checked)
    });

    const setState = (state) => {
      if (inputs.necessary) inputs.necessary.checked = true;
      ["preferences", "statistics", "marketing"].forEach((key) => {
        if (inputs[key]) inputs[key].checked = Boolean(state[key]);
      });
    };

    const updateGoogleConsent = (state) => {
      if (typeof window.gtag !== "function") {
        log("window.gtag is not available");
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

      log("gtag consent update:", consent);
      window.gtag("consent", "update", consent);
    };

    const saveState = (state) => {
      const normalized = {
        necessary: true,
        preferences: Boolean(state.preferences),
        statistics: Boolean(state.statistics),
        marketing: Boolean(state.marketing)
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      } catch (err) {
        console.error("[COOKIE CONSENT] localStorage save failed:", err);
      }

      setState(normalized);
      updateGoogleConsent(normalized);
      hideAll();
    };

    const loadState = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const saved = JSON.parse(raw);
        if (!saved || typeof saved !== "object" || Array.isArray(saved)) return null;

        return {
          necessary: true,
          preferences: saved.preferences === true,
          statistics: saved.statistics === true,
          marketing: saved.marketing === true
        };
      } catch (err) {
        console.error("[COOKIE CONSENT] localStorage read failed:", err);
        return null;
      }
    };

    const savedState = loadState();
    if (savedState) {
      log("restored state:", savedState);
      setState(savedState);
      updateGoogleConsent(savedState);
      hideAll();
    } else {
      log("no saved state, opening askBox");
      setState({ necessary: true, preferences: false, statistics: false, marketing: false });
      openBox(askBox);
    }

    entryBtn?.addEventListener("click", () => {
      const isOpen = askBox?.classList.contains(OPEN_CLASS) || customBox?.classList.contains(OPEN_CLASS);
      isOpen ? hideAll() : openBox(askBox);
    });

    backdrop?.addEventListener("click", hideAll);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") hideAll();
    });

    acceptBtn?.addEventListener("click", () => saveState({ preferences: true, statistics: true, marketing: true }));
    rejectBtn?.addEventListener("click", () => saveState({ preferences: false, statistics: false, marketing: false }));
    customizeBtn?.addEventListener("click", () => openBox(customBox));
    applyBtn?.addEventListener("click", () => saveState(getState()));
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();

