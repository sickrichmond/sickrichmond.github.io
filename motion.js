// Progressive enhancement: never hide text while waiting for scripts.
(() => {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (!preference.matches) entry.target.classList.add('is-entering');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  // Only animate sections that start offscreen; avoid replaying visible content.
  document.querySelectorAll('.reveal').forEach((el) => {
    if (el.getBoundingClientRect().top >= window.innerHeight) observer.observe(el);
  });
})();
