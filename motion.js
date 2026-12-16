(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;
  const settings = document.querySelector(".motion-settings");
  const mode = document.querySelector("#motion-mode");
  const replay = document.querySelector(".replay-intro");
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
      toggle.focus({ preventScroll: true });
      if (location.hash) history.replaceState(history.state, "", "#about");
      window.scrollTo({ top: 0, behavior: "instant" });
      const portrait = document.querySelector(".portrait");
      portrait.classList.remove("postmarked");
      void portrait.offsetHeight;
      portrait.classList.add("postmarked");
    });
  }
  applyMotion();
  document.querySelector(".portrait").classList.add("postmarked");
  if (reduce.addEventListener) reduce.addEventListener("change", applyMotion);
  else if (reduce.addListener) reduce.addListener(applyMotion);
  const nav = document.querySelector(".section-nav");
  const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
  const sections = links.map((a) => document.querySelector(a.getAttribute("href")));
  let frame = 0;
  let active = null;
  function highlight(link) {
    if (!link) return;
    if (active !== link) {
      links.forEach((a) =>
        a === link ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"),
      );
      active = link;
    }
  }
  function update() {
    frame = 0;
    const max = root.scrollHeight - innerHeight;
    const top = document.querySelector(".masthead").getBoundingClientRect().bottom + 65;
    let index = 0;
    sections.forEach((section, i) => {
      if (section && section.getBoundingClientRect().top <= top) index = i;
    });
    if (max > 0 && max - scrollY < 8) index = sections.length - 1;
    highlight(links[index]);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule, { passive: true });
  document.querySelectorAll("details").forEach((d) => d.addEventListener("toggle", schedule));
  update();
  document.fonts.ready.then(schedule);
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
