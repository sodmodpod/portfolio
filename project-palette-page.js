(() => {
  const root = document.documentElement;
  const list = document.querySelector('.project-list');
  const sections = [...(list?.querySelectorAll('.project') ?? [])];
  if (!sections.length) return;

  const tokens = ['bg', 'title', 'text'];
  const palettes = sections.map(section => {
    const style = getComputedStyle(section);
    return tokens.map(token => style.getPropertyValue(`--project-${token}`).trim());
  });
  let active = null;
  let queued = false;

  function updatePalette() {
    queued = false;
    let next = -1;
    // Change as soon as the first half of the incoming section enters view.
    const viewport = window.visualViewport;
    const bottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight;
    for (let i = 0; i < sections.length; i++) {
      const {top, height} = sections[i].getBoundingClientRect();
      if (top + height * 0.5 > bottom) break;
      next = i;
    }
    // Return to the neutral page after it has reclaimed half the viewport.
    const viewportHeight = viewport?.height ?? window.innerHeight;
    if (list.getBoundingClientRect().bottom + viewportHeight * 0.5 <= bottom) next = -1;
    if (active === next) return;
    active = next;
    for (const [i, token] of tokens.entries()) {
      if (next === -1) root.style.removeProperty(`--scroll-${token}`);
      else root.style.setProperty(`--scroll-${token}`, palettes[next][i]);
    }
    root.dataset.scrollPalette = sections[next]?.id ?? 'intro';
  }

  function queueUpdate() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(updatePalette);
  }

  window.addEventListener('scroll', queueUpdate, {passive: true});
  window.addEventListener('resize', queueUpdate);
  window.visualViewport?.addEventListener('resize', queueUpdate);
  window.addEventListener('pageshow', queueUpdate);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(queueUpdate);
    for (const section of sections) observer.observe(section);
  }
  updatePalette();
})();
