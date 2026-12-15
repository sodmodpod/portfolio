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
  let currentHead = 4;
  const headCount = 9;
  const pitchFor = index => Math.floor(index / 3);
  const armAtlas = new Image();
  const headAtlas = new Image();
  const artwork = document.createElement('canvas');
  // Use the same dimensions and arm frames as the existing entry-pose artwork.
  artwork.className = 'character-entry-artwork';
  artwork.width = 894;
  artwork.height = 547;
  const ctx = artwork.getContext('2d');

  function drawEntryArtwork(left, right) {
    if (!ctx || !armAtlas.naturalWidth || !headAtlas.naturalWidth) return;
    ctx.clearRect(0, 0, 894, 547);
    ctx.drawImage(armAtlas, 0, right * 547, 447, 547, 0, 0, 447, 547);
    ctx.drawImage(armAtlas, 447, left * 547, 447, 547, 447, 0, 447, 547);
    if (currentHead !== 4) {
      ctx.save();
      // Confine the patch to hair, face and neck; retain the independently posed arms.
      ctx.beginPath();
      ctx.moveTo(350, 0); ctx.lineTo(547, 0); ctx.lineTo(547, 135);
      ctx.lineTo(485, 186); ctx.lineTo(410, 186); ctx.lineTo(350, 135);
      ctx.closePath(); ctx.clip();
      ctx.clearRect(315, 0, 265, 216);
      ctx.drawImage(headAtlas, 0, currentHead * 216, 265, 216, 315, 0, 265, 216);
      ctx.restore();
    }
    if (!artwork.isConnected) top.append(artwork);
    top.classList.add('has-head-pose');
    top.dataset.headPose = String(currentHead);
    top.dataset.headPitch = String(pitchFor(currentHead));
  }
  function syncArtwork() {
    const [left, right] = current.split(':').map(Number);
    if (current) drawEntryArtwork(left, right);
  }

  function choosePose() {
    let previous = current;
    try { previous = sessionStorage.getItem(key) || previous; } catch {}
    const bytes = crypto.getRandomValues(new Uint8Array(4));
    const [previousLeft, previousRight, previousHead] = previous.split(/[:,]/).map(Number);
    currentHead = bytes[3] % headCount;
    if (pitchFor(currentHead) === pitchFor(previousHead)) currentHead = (currentHead + 3 + 3 * (bytes[2] % 2)) % headCount;
    const left = bytes[0] % count;
    let right = bytes[1] % count;
    // A repeat visit must look different, even if both random picks repeat.
    if (left === previousLeft && right === previousRight) right = (right + 1 + bytes[2] % (count - 1)) % count;
    current = `${left}:${right}:${currentHead}`;
    try { sessionStorage.setItem(key, current); } catch {}
    top.style.setProperty('--left-pose', position(left));
    top.style.setProperty('--right-pose', position(right));
    top.dataset.pose = current;
    drawEntryArtwork(left, right);
  }

  choosePose();
  armAtlas.onload = () => { top.classList.add('has-entry-pose'); syncArtwork(); };
  headAtlas.onload = syncArtwork;
  armAtlas.src = 'entry-poses.webp';
  headAtlas.src = 'head-poses-xy.webp';
  window.addEventListener('pageshow', event => { if (event.persisted) choosePose(); });
})();
