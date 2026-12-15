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
  const arms = [new Image(), new Image()];
  const heads = new Image();
  const W = 1788, H = 1094, headW = 530, headH = 432, headX = 630;
  const artwork = document.createElement('canvas');
  artwork.className = 'character-entry-artwork';
  artwork.width = W;
  artwork.height = H;
  const ctx = artwork.getContext('2d');

  function half(index, x) {
    const frame = index % 4;
    ctx.drawImage(arms[Math.floor(index / 4)], (frame % 2) * W + x,
      Math.floor(frame / 2) * H, W / 2, H, x, 0, W / 2, H);
  }
  function drawEntryArtwork(left, right) {
    if (!ctx || !arms[Math.floor(left / 4)].naturalWidth || !arms[Math.floor(right / 4)].naturalWidth) return;
    ctx.clearRect(0, 0, W, H);
    half(right, 0);
    half(left, W / 2);
    if (currentHead !== 4 && heads.naturalWidth) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(700, 0); ctx.lineTo(1094, 0); ctx.lineTo(1094, 270);
      ctx.lineTo(970, 372); ctx.lineTo(820, 372); ctx.lineTo(700, 270);
      ctx.closePath(); ctx.clip();
      ctx.clearRect(headX, 0, headW, headH);
      ctx.drawImage(heads, (currentHead % 3) * headW, Math.floor(currentHead / 3) * headH,
        headW, headH, headX, 0, headW, headH);
      ctx.restore();
    }
    if (!artwork.isConnected) top.append(artwork);
    top.classList.add('has-head-pose');
    const displayedHead = heads.naturalWidth ? currentHead : 4;
    top.dataset.headPose = String(displayedHead);
    top.dataset.headPitch = String(pitchFor(displayedHead));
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
  arms.forEach((image, i) => { image.onload = syncArtwork; image.src = `character-arms-hd-${i}.webp`; });
  heads.onload = syncArtwork;
  heads.src = 'character-heads-hd.webp';
  window.addEventListener('pageshow', event => { if (event.persisted) choosePose(); });
})();
