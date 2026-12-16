(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;
  const settings = document.querySelector(".motion-settings");
  const mode = document.querySelector("#motion-mode");
  const replay = document.querySelector(".replay-postmark");
  let choice = "system";
  try {
    choice = localStorage.getItem("site-motion") || "system";
  } catch (e) {}
  if (!["system", "on", "off"].includes(choice)) choice = "system";
  const motionOff = () => choice === "off" || (choice === "system" && reduce.matches);
  function applyMotion() {
    root.dataset.motion = motionOff() ? "off" : "on";
    if (replay) replay.hidden = motionOff();
  }
  if (settings && mode && replay) {
    settings.hidden = false;
    const toggle = settings.querySelector(".motion-toggle");
    const preferences = settings.querySelector("#preferences");
    function showPreferences(open) {
      toggle.setAttribute("aria-expanded", String(open));
      preferences.hidden = !open;
    }
    toggle.addEventListener("click", () => showPreferences(preferences.hidden));
    settings.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !preferences.hidden) {
        showPreferences(false);
        toggle.focus();
      }
    });
    function dismiss(event) {
      if (!settings.contains(event.target)) showPreferences(false);
    }
    document.addEventListener("click", dismiss);
    document.addEventListener("focusin", dismiss);
    mode.value = choice;
    mode.addEventListener("change", () => {
      choice = mode.value;
      try {
        localStorage.setItem("site-motion", choice);
      } catch (e) {}
      applyMotion();
    });
    replay.addEventListener("click", () => {
      if (motionOff()) return;
      showPreferences(false);
      const link = document.querySelector(".postmark");
      link.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
      if (location.hash) history.replaceState(history.state, "", "#about");
      const postmark = link.querySelector("img");
      postmark.classList.remove("postmarked");
      void postmark.offsetHeight;
      postmark.classList.add("postmarked");
    });
  }
  applyMotion();
  if (reduce.addEventListener) reduce.addEventListener("change", applyMotion);
  else if (reduce.addListener) reduce.addListener(applyMotion);
  if (navigator.clipboard && window.isSecureContext)
    document.querySelectorAll("[data-copy]").forEach((button) => {
      button.hidden = false;
      let timer;
      button.addEventListener("click", async () => {
        const label = button.querySelector(".copy-label");
        clearTimeout(timer);
        try {
          const url = new URL(location.href);
          url.hash = button.dataset.copy;
          await navigator.clipboard.writeText(url.href);
          label.textContent = "Copied";
          button.dataset.copied = "true";
        } catch {
          label.textContent = "Copy failed";
          delete button.dataset.copied;
        }
        timer = setTimeout(() => {
          label.textContent = "Copy link";
          delete button.dataset.copied;
        }, 1800);
      });
    });
})();
