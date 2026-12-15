(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const nav = document.querySelector('.section-nav');
  const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
  const sections = links.map(a => document.querySelector(a.getAttribute('href')));
  let frame = 0;
  let active = null;
  function highlight(link) {
    if (!link) return;
    if (active !== link) {
      links.forEach(a => a === link ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
      active = link;
    }
    nav.style.setProperty('--nav-width', link.offsetWidth + 'px');
    nav.style.setProperty('--nav-height', link.offsetHeight + 'px');
    nav.style.setProperty('--nav-x', link.offsetLeft + 'px');
    nav.style.setProperty('--nav-y', link.offsetTop + 'px');
    nav.classList.add('is-ready');
  }
  function update() {
    frame = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    document.documentElement.style.setProperty('--scroll-progress', max > 0 ? Math.min(1,Math.max(0,scrollY/max)) : 0);
    const top = document.querySelector('.masthead').getBoundingClientRect().bottom + 65;
    let index = 0;
    sections.forEach((section,i) => { if (section && section.getBoundingClientRect().top <= top) index = i; });
    if (max > 0 && max-scrollY < 8) index = sections.length-1;
    highlight(links[index]);
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  document.querySelectorAll('details').forEach(d => d.addEventListener('toggle',schedule));
  update();
  if (!reduce.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        if (!reduce.matches) entry.target.classList.add('is-entering');
        observer.unobserve(entry.target);
      });
    },{threshold:.12});
    document.querySelectorAll('.reveal').forEach(el => {
      if (el.getBoundingClientRect().top >= innerHeight) observer.observe(el);
    });
  }
  if (navigator.clipboard && window.isSecureContext) document.querySelectorAll('[data-copy]').forEach(button => {
    button.hidden = false;
    let timer;
    button.addEventListener('click',async () => {
      const label = button.querySelector('.copy-label');
      clearTimeout(timer);
      try {
        const url = new URL(location.href);
        url.hash = button.dataset.copy;
        await navigator.clipboard.writeText(url.href);
        label.textContent = 'Copied';
        button.dataset.copied = 'true';
      } catch {
        label.textContent = 'Copy failed';
        delete button.dataset.copied;
      }
      timer = setTimeout(() => { label.textContent = 'Copy link'; delete button.dataset.copied; },1800);
    });
  });
  const demo = document.querySelector('.bench-demo');
  if (demo && typeof Element.prototype.animate === 'function') {
    const button = demo.querySelector('.replay');
    let running = [];
    button.hidden = reduce.matches;
    button.addEventListener('click',() => {
      running.forEach(a => a.cancel());
      running = [];
      if (reduce.matches) return;
      demo.querySelectorAll('.demo-track i').forEach((bar,i) => {
        running.push(bar.animate([{transform:'scaleX(0)'},{transform:'scaleX('+bar.style.getPropertyValue('--value')+')'}],{duration:480,delay:i*100,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'}));
      });
      const result = demo.querySelector('.demo-result');
      running.push(result.animate([{opacity:.1,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,delay:650,fill:'both',easing:'ease-out'}));
    });
    reduce.addEventListener?.('change',() => {button.hidden=reduce.matches;if(reduce.matches)running.forEach(a=>a.cancel());});
  }
})();