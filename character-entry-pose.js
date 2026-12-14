(() => {
  const top = document.querySelector('.character-top');
  if (!top) return;
  const rail = top.closest('.character-rail');
  const heading = document.querySelector('.hero h1');
  const header = document.querySelector('body > header.top');
  if (rail && heading && header) {
    // All pose artwork stays below the navigation, even before the atlas is ready.
    const alignCharacter = () => {
      const title = heading.getBoundingClientRect();
      const pageTop = document.body.getBoundingClientRect().top;
      const menuBottom = header.getBoundingClientRect().bottom;
      const faceOffset = top.getBoundingClientRect().height * (85 / 547);
      const preferredStart = title.top + title.height / 2 - faceOffset;
      const start = Math.ceil(Math.max(menuBottom + 4, preferredStart) - pageTop);
      rail.style.setProperty('--character-start', `${start}px`);
    };
    alignCharacter();
    window.addEventListener('resize', alignCharacter, { passive: true });
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(alignCharacter);
      observer.observe(top);
      observer.observe(heading);
      observer.observe(header);
    }
    document.fonts?.ready.then(alignCharacter);
  }

  const count = 8; // Shoulder angles 0°, 10°, …, 70° below horizontal.
  const key = 'portfolio-entry-pose-v1';
  const position = index => `${100 * index / (count - 1)}%`;
  let current = '';

  function choosePose() {
    let previous = current;
    try { previous = sessionStorage.getItem(key) || previous; } catch {}
    const bytes = crypto.getRandomValues(new Uint8Array(3));
    const left = bytes[0] % count;
    let right = bytes[1] % count;
    // A repeat visit must look different, even if both random picks repeat.
    if (`${left},${right}` === previous) right = (right + 1 + bytes[2] % (count - 1)) % count;
    current = `${left},${right}`;
    try { sessionStorage.setItem(key, current); } catch {}
    top.style.setProperty('--left-pose', position(left));
    top.style.setProperty('--right-pose', position(right));
    top.dataset.pose = current;
  }

  choosePose();
  const atlas = new Image();
  atlas.onload = () => top.classList.add('has-entry-pose');
  atlas.src = 'entry-poses.webp';
  window.addEventListener('pageshow', event => { if (event.persisted) choosePose(); });
})();
