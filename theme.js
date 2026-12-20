(() => {
  const key = "portfolio-theme";
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  const allowMotion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  const root = document.documentElement;
  let toggle;

  function applyTheme(preference) {
    const dark = preference === "dark" || (!preference && systemDark.matches);
    root.dataset.theme = dark ? "dark" : "light";
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      meta.content = dark ? "#000000" : "#ffffff";
    }
    if (toggle) {
      if (!toggle.hidden && allowMotion.matches && toggle.getAttribute("aria-checked") !== String(dark)) {
        toggle.classList.add("turn-icons");
      }
      toggle.setAttribute("aria-checked", String(dark));
      toggle.title = dark ? "Switch to light mode" : "Switch to dark mode";
    }
  }

  function validTheme(value) {
    return value === "light" || value === "dark" ? value : null;
  }

  // Resolve the saved theme before the first paint.
  let preference = null;
  try {
    preference = validTheme(localStorage.getItem(key));
  } catch {
    // Storage may be unavailable in a private or embedded browser.
  }
  applyTheme(preference);

  document.addEventListener("DOMContentLoaded", () => {
    toggle = document.querySelector(".theme-toggle");
    applyTheme(preference);
    toggle.hidden = false;
    const resetIcons = () => toggle.classList.remove("turn-icons");
    toggle.addEventListener("animationend", resetIcons);
    allowMotion.addEventListener("change", resetIcons);
    toggle.addEventListener("click", () => {
      // A second click can arrive before the previous transition paints.
      preference = (preference ?? root.dataset.theme) === "dark" ? "light" : "dark";
      if (allowMotion.matches && document.startViewTransition) {
        const transition = document.startViewTransition(() => applyTheme(preference));
        // A new switch cancels the previous animation before it is ready.
        transition.ready.catch(error => {
          if (error.name !== "AbortError") throw error;
        });
      } else {
        applyTheme(preference);
      }
      try {
        localStorage.setItem(key, preference);
      } catch {
        // Keep the selection for this page when saving is blocked.
      }
    });
  });

  systemDark.addEventListener("change", () => {
    if (!preference) applyTheme(null);
  });
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) {
      preference = validTheme(event.newValue);
      applyTheme(preference);
    }
  });
})();
