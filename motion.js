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
    const run = document.querySelector(".bench-demo .replay");
    if (run && typeof Element.prototype.animate === "function") run.hidden = motionOff();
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
      const elements = document.querySelectorAll(".intro-copy > *, .portrait");
      elements.forEach((el) => {
        el.style.animation = "none";
      });
      void document.querySelector(".intro").offsetHeight;
      elements.forEach((el) => {
        el.style.removeProperty("animation");
      });
    });
  }
  applyMotion();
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
    nav.style.setProperty("--nav-width", link.offsetWidth + "px");
    nav.style.setProperty("--nav-x", link.offsetLeft + "px");
    nav.classList.add("is-ready");
  }
  function update() {
    frame = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    document.documentElement.style.setProperty(
      "--scroll-progress",
      max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0,
    );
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
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          if (!motionOff()) entry.target.classList.add("is-entering");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12 },
    );
    document.querySelectorAll(".reveal").forEach((el) => {
      if (el.getBoundingClientRect().top >= innerHeight - 80 && !el.querySelector(".reveal"))
        observer.observe(el);
    });
  }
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
  const demo = document.querySelector(".bench-demo");
  if (demo && typeof Element.prototype.animate === "function") {
    const button = demo.querySelector(".replay");
    let running = [];
    button.hidden = motionOff();
    button.addEventListener("click", () => {
      running.forEach((a) => a.cancel());
      running = [];
      if (motionOff()) return;
      demo.querySelectorAll(".demo-track i").forEach((bar, i) => {
        running.push(
          bar.animate(
            [
              { transform: "scaleX(0)" },
              { transform: "scaleX(" + bar.style.getPropertyValue("--value") + ")" },
            ],
            { duration: 480, delay: i * 100, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" },
          ),
        );
      });
      const result = demo.querySelector(".demo-result");
      running.push(
        result.animate(
          [
            { opacity: 0.1, transform: "translateY(4px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          { duration: 260, delay: 650, fill: "both", easing: "ease-out" },
        ),
      );
    });
    const stopIfOff = () => {
      if (motionOff()) running.forEach((a) => a.cancel());
    };
    reduce.addEventListener?.("change", stopIfOff);
    mode?.addEventListener("change", stopIfOff);
  }
})();
