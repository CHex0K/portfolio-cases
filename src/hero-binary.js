const INTRO_KEY = 'portfolio-binary-intro-v1';
const INTRO_DURATION = 2900;
const TAU = Math.PI * 2;
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const smooth = (start, end, value) => { const x = clamp((value - start) / (end - start)); return x * x * (3 - 2 * x); };
const noise = value => { const n = Math.sin(value * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };

/** A bounded Canvas 2D renderer, sampling the actual photograph rather than a generic mask. */
export function initBinaryPortrait(hero) {
  const canvas = hero.querySelector('.hero-binary-canvas');
  const portrait = hero.querySelector('.hero-person-image');
  const replay = hero.querySelector('[data-replay-intro]');
  const ctx = canvas?.getContext('2d');
  if (!ctx || !portrait) {
    delete document.documentElement.dataset.heroBoot;
    hero.dataset.binaryState = 'fallback';
    return { setExit() {}, setReducedMotion() {}, destroy() {} };
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: -1000, y: -1000, active: false };
  const controller = new AbortController();
  const { signal } = controller;
  let width = 0, height = 0, ratio = 1, frame = 0, lastFrame = 0;
  const sampleWidth = 160, sampleHeight = 240;
  let imageData, points = [];
  let ready = false, destroyed = false, visible = true, intro = false, introStart = 0, interrupted = false;
  let exit = 0, ground = [17, 25, 26], ink = [234, 241, 236], dark = true;
  const atlasColumns = 24, cellWidth = 24, cellHeight = 30;
  let atlas;

  function finishIntro() {
    intro = false;
    hero.style.setProperty('--binary-photo', '1');
    hero.style.setProperty('--binary-copy', '1');
    hero.dataset.binaryState = reduce.matches ? 'reduced' : 'ready';
    delete document.documentElement.dataset.heroBoot;
  }

  function interruptIntro() {
    interrupted = true;
    if (intro) finishIntro();
  }

  function updateReplay() {
    if (!replay) return;
    replay.hidden = !ready;
    replay.disabled = reduce.matches;
    replay.title = reduce.matches ? 'Вступление отключено настройкой уменьшения движения' : 'Посмотреть сборку портрета из нулей и единиц ещё раз';
  }

  function startIntro() {
    if (!active()) return;
    intro = true;
    interrupted = false;
    pointer.active = false;
    points.forEach(point => { point.ox = 0; point.oy = 0; });
    introStart = performance.now();
    performance.mark('portfolio:binary-intro');
    hero.dataset.binaryState = 'intro';
    hero.style.setProperty('--binary-photo', '0');
    hero.style.setProperty('--binary-copy', '0');
    ctx.clearRect(0, 0, width, height);
    renderIntro(0, photoBounds());
    delete document.documentElement.dataset.heroBoot;
    wake();
  }

  function updateColors() {
    const style = getComputedStyle(hero);
    ground = style.getPropertyValue('--binary-rgb').split(',').map(Number);
    dark = ground[0] < 100;
    ink = dark ? [234, 241, 236] : [24, 48, 45];
  }

  function makeAtlas() {
    atlas = document.createElement('canvas');
    atlas.width = atlasColumns * cellWidth;
    atlas.height = Math.ceil(434 / atlasColumns) * cellHeight;
    const brush = atlas.getContext('2d');
    brush.font = '500 22px ui-monospace, SFMono-Regular, Consolas, monospace';
    brush.textAlign = 'center';
    brush.textBaseline = 'middle';
    for (let color = 0; color < 217; color++) {
      const rgb = color === 216 ? ink : [Math.floor(color / 36) * 51, Math.floor(color / 6) % 6 * 51, color % 6 * 51];
      brush.fillStyle = `rgb(${rgb.join(',')})`;
      for (let digit = 0; digit < 2; digit++) {
        const index = color * 2 + digit;
        brush.fillText(String(digit), (index % atlasColumns + .5) * cellWidth, (Math.floor(index / atlasColumns) + .5) * cellHeight);
      }
    }
  }

  function drawGlyph(x, y, size, digit, color = 216) {
    const index = color * 2 + digit;
    ctx.drawImage(atlas, index % atlasColumns * cellWidth, Math.floor(index / atlasColumns) * cellHeight, cellWidth, cellHeight, x - size * .4, y - size * .5, size * .8, size);
  }

  function measure() {
    const bounds = hero.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    // Cap backing-store size on high-density screens; the photograph remains a native high-res image.
    ratio = Math.min(devicePixelRatio || 1, 1.5, 2300 / Math.max(width, height));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    updateColors();
    makeAtlas();
    wake();
  }

  function photoBounds() {
    const image = portrait.getBoundingClientRect(), bounds = hero.getBoundingClientRect();
    const scale = Math.min(image.width / portrait.naturalWidth, image.height / portrait.naturalHeight);
    const w = portrait.naturalWidth * scale, h = portrait.naturalHeight * scale;
    return { x: image.left - bounds.left + (image.width - w) / 2, y: image.bottom - bounds.top - h, width: w, height: h };
  }

  function pixelAt(x, y, photo) {
    const u = (x - photo.x) / photo.width, v = (y - photo.y) / photo.height;
    if (u < 0 || u >= 1 || v < 0 || v >= 1) return null;
    const i = (Math.floor(v * sampleHeight) * sampleWidth + Math.floor(u * sampleWidth)) * 4;
    if (imageData[i + 3] < 100) return null;
    return [imageData[i], imageData[i + 1], imageData[i + 2]];
  }

  function renderIntro(progress, photo) {
    const camera = smooth(0, .62, progress);
    const zoom = Math.exp(Math.log(30) * (1 - camera));
    const focusX = photo.x + photo.width * .54, focusY = photo.y + photo.height * .25;
    const centerX = width * .5 + (focusX - width * .5) * camera;
    const centerY = height * .5 + (focusY - height * .5) * camera;
    const gridX = width < 701 ? 8 : 10, gridY = gridX * 1.42;
    // Both the cover and native photo contribute opacity. Compensate their product
    // so the visible photograph follows one smooth curve instead of arriving late.
    const fade = Math.sqrt(smooth(.76, 1, progress));
    const density = smooth(.18, .68, progress);
    ctx.globalAlpha = 1 - fade;
    ctx.fillStyle = `rgb(${ground.join(',')})`;
    ctx.fillRect(0, 0, width, height);

    const minX = Math.floor((focusX - centerX / zoom) / gridX) - 1;
    const maxX = Math.ceil((focusX + (width - centerX) / zoom) / gridX) + 1;
    const minY = Math.floor((focusY - centerY / zoom) / gridY) - 1;
    const maxY = Math.ceil((focusY + (height - centerY) / zoom) / gridY) + 1;
    const colorAmount = smooth(.38, .75, progress);
    const mosaic = smooth(.38, .6, progress) * (1 - smooth(.68, .84, progress));
    for (let row = minY; row < maxY; row++) {
      for (let col = minX; col < maxX; col++) {
        const x = (col + .5) * gridX, y = (row + .5) * gridY;
        const sx = (x - focusX) * zoom + centerX, sy = (y - focusY) * zoom + centerY;
        const rgb = pixelAt(x, y, photo), seed = noise(col * 7 + row * 13);
        const brightness = rgb ? (rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722) / 255 : 0;
        ctx.globalAlpha = (rgb ? .48 + brightness * .5 : (.18 + seed * .17) * (1 - density * .92)) * (1 - fade);
        let color = 216;
        if (rgb && colorAmount > 0) {
          const mixed = rgb.map((channel, i) => Math.round(clamp((ink[i] * (1 - colorAmount) + Math.max(channel, dark ? 70 : 20) * colorAmount) / 255) * 5));
          color = mixed[0] * 36 + mixed[1] * 6 + mixed[2];
        }
        if (rgb && mosaic > .01) {
          ctx.fillStyle = `rgb(${rgb.join(',')})`;
          ctx.globalAlpha = mosaic * .6;
          ctx.fillRect(sx - gridX * zoom * .4, sy - gridY * zoom * .4, gridX * zoom * .8, gridY * zoom * .8);
          ctx.globalAlpha = (1 - fade) * .9;
        }
        const digit = seed > .5 ? 1 : 0;
        if (zoom > 5) {
          ctx.fillStyle = `rgb(${ink.join(',')})`;
          ctx.font = `500 ${gridY * zoom * .8}px ui-monospace, SFMono-Regular, Consolas, monospace`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(String(digit), sx, sy);
        } else drawGlyph(sx, sy, gridY * zoom * .83, digit, color);
      }
    }
    const photoReveal = fade, copyReveal = Math.sqrt(smooth(.68, 1, progress));
    hero.style.setProperty('--binary-photo', photoReveal.toFixed(3));
    hero.style.setProperty('--binary-copy', copyReveal.toFixed(3));
  }

  function renderParticles(time, photo, delta, blend = 1) {
    if (blend <= 0) { ctx.globalAlpha = 1; return; }
    const toRows = smooth(.05, .68, exit), vanish = 1 - smooth(.55, .94, exit);
    const radius = width < 701 ? 85 : 145;
    const gridX = width < 701 ? 8 : 10, gridY = gridX * 1.42;
    for (let i = 0; i < points.length; i++) {
      const point = points[i];
      const sourceX = photo.x + point.u * photo.width, sourceY = photo.y + point.v * photo.height;
      const col = Math.floor(sourceX / gridX), row = Math.floor(sourceY / gridY);
      const gridPointX = (col + .5) * gridX, gridPointY = (row + .5) * gridY;
      // Persistent symbols emerge from the intro's exact lattice, then gain drift.
      let x = gridPointX + (sourceX - gridPointX + Math.sin(time * .35 + point.seed * TAU) * point.drift) * blend;
      let y = gridPointY + (sourceY - gridPointY + Math.cos(time * .28 + point.seed * 12) * point.drift) * blend;
      const rowY = height * .6 + (i % 9) * 20 + Math.sin(x / width * 6 + time * .3) * 18;
      y += (rowY - y) * toRows;
      x += Math.sin(point.seed * 23) * 55 * toRows;
      const dx = x - pointer.x, dy = y - pointer.y, distance = Math.hypot(dx, dy);
      const force = pointer.active ? Math.pow(1 - clamp(distance / radius), 2) : 0;
      const amount = 45 + point.seed * 30;
      const targetX = dx / Math.max(distance, 1) * force * amount;
      const targetY = dy / Math.max(distance, 1) * force * amount;
      point.ox += (targetX - point.ox) * Math.min(1, delta * 6);
      point.oy += (targetY - point.oy) * Math.min(1, delta * 6);
      // Keep the face readable; more of the persistent skin lives on the shirt and silhouette.
      const opacity = point.ambient ? .12 + point.seed * .23 : point.face ? .025 : .075 + point.seed * .085;
      ctx.globalAlpha = clamp(opacity + force * .65 + toRows * .16) * vanish * blend;
      ctx.fillStyle = exit > .2 ? '#dba177' : dark ? '#a9d7bd' : '#365f54';
      const digit = blend < point.seed ? Number(noise(col * 7 + row * 13) > .5) : (Math.floor(time / 2.8 + point.seed * 20) + i) % 2;
      const size = gridY * .83 + (point.size - gridY * .83) * blend + force * 3;
      ctx.font = `500 ${size}px ui-monospace, SFMono-Regular, Consolas, monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(digit), x + point.ox, y + point.oy);
    }
    ctx.globalAlpha = 1;
  }

  function active() { return ready && !destroyed && !reduce.matches && visible && !document.hidden && !document.querySelector('dialog[open]'); }
  function draw(now) {
    frame = 0;
    if (!active()) { hero.dataset.binaryActive = 'false'; return; }
    frame = requestAnimationFrame(draw);
    const interval = intro || pointer.active ? 1000 / 45 : 1000 / 24;
    if (now - lastFrame < interval) return;
    const delta = Math.min((now - lastFrame) / 1000 || .033, .08);
    lastFrame = now;
    ctx.clearRect(0, 0, width, height);
    const photo = photoBounds();
    if (intro) {
      const progress = clamp((now - introStart) / INTRO_DURATION);
      renderIntro(progress, photo);
      renderParticles(now / 1000, photo, delta, smooth(.74, .995, progress));
      if (progress >= 1) finishIntro();
    } else renderParticles(now / 1000, photo, delta);
  }

  function wake() {
    if (!active()) { cancelAnimationFrame(frame); frame = 0; hero.dataset.binaryActive = 'false'; return; }
    if (!frame) { lastFrame = performance.now(); hero.dataset.binaryActive = 'true'; frame = requestAnimationFrame(draw); }
  }

  function setMotion(reduced = reduce.matches) {
    if (reduced) {
      finishIntro();
      hero.dataset.binaryState = 'reduced';
      ctx.clearRect(0, 0, width, height);
    }
    else if (ready && !intro) hero.dataset.binaryState = 'ready';
    updateReplay();
    wake();
  }

  const observer = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (!visible && intro) finishIntro();
    wake();
  }, { threshold: .01 });
  observer.observe(hero);
  const resize = new ResizeObserver(measure);
  resize.observe(hero);
  const themes = new MutationObserver(() => { updateColors(); makeAtlas(); wake(); });
  themes.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const dialogs = new MutationObserver(wake);
  document.querySelectorAll('dialog').forEach(dialog => dialogs.observe(dialog, { attributes: true, attributeFilter: ['open'] }));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { updateColors(); makeAtlas(); }, { signal });
  reduce.addEventListener('change', () => setMotion(), { signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden && intro) finishIntro(); wake(); }, { signal });
  window.addEventListener('pagehide', () => { if (intro) finishIntro(); cancelAnimationFrame(frame); frame = 0; }, { signal });
  window.addEventListener('pageshow', wake, { signal });
  hero.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || intro) return;
    const bounds = hero.getBoundingClientRect();
    pointer.x = event.clientX - bounds.left; pointer.y = event.clientY - bounds.top; pointer.active = true;
    wake();
  }, { passive: true, signal });
  hero.addEventListener('pointerleave', () => { pointer.active = false; }, { signal });
  window.addEventListener('scroll', () => { if (scrollY > 8) interruptIntro(); }, { passive: true, signal });
  window.addEventListener('wheel', interruptIntro, { passive: true, signal });
  window.addEventListener('touchstart', interruptIntro, { passive: true, signal });
  document.addEventListener('focusin', interruptIntro, { signal });
  document.addEventListener('keydown', event => { if (['Escape', 'Tab', 'PageDown', 'ArrowDown', ' '].includes(event.key)) interruptIntro(); }, { signal });
  document.addEventListener('click', event => { if (event.target.closest('a, button')) interruptIntro(); }, { capture: true, signal });
  replay?.addEventListener('click', startIntro, { signal });

  portrait.decode().then(() => {
    if (destroyed) return;
    const sample = document.createElement('canvas');
    sample.width = sampleWidth; sample.height = sampleHeight;
    const brush = sample.getContext('2d', { willReadFrequently: true });
    brush.drawImage(portrait, 0, 0, sampleWidth, sampleHeight);
    imageData = brush.getImageData(0, 0, sampleWidth, sampleHeight).data;
    const candidates = [];
    for (let y = 5; y < sampleHeight; y += 4) for (let x = 2; x < sampleWidth; x += 4) {
      if (imageData[(y * sampleWidth + x) * 4 + 3] > 190) {
        const seed = noise(x * 3 + y * 17);
        candidates.push({ u: x / sampleWidth, v: y / sampleHeight, seed, face: y / sampleHeight < .33, ambient: false, drift: 1.8 + seed * 4, size: 8 + seed * 3, ox: 0, oy: 0 });
      }
    }
    points = candidates.filter((_, i) => i % (innerWidth < 701 ? 3 : 1) === 0);
    for (let i = 0; i < (innerWidth < 701 ? 65 : 130); i++) {
      const seed = noise(i * 13 + 4);
      points.push({ u: noise(i * 3) * 1.6 - .3, v: noise(i * 7), seed, ambient: true, face: false, drift: 10 + seed * 17, size: 10 + seed * 4, ox: 0, oy: 0 });
    }
    ready = true;
    measure();
    let seen = false;
    try { seen = Boolean(sessionStorage.getItem(INTRO_KEY)); } catch { /* Each load may play when storage is unavailable. */ }
    intro = !reduce.matches && !seen && !interrupted && (!location.hash || location.hash === '#home') && scrollY < 8 && !document.hidden;
    try { sessionStorage.setItem(INTRO_KEY, '1'); } catch { /* Storage never gates navigation. */ }
    hero.dataset.binaryState = intro ? 'intro' : reduce.matches ? 'reduced' : 'ready';
    if (intro) startIntro();
    updateReplay();
    delete document.documentElement.dataset.heroBoot;
    wake();
  }).catch(error => {
    console.warn('Portrait materialization unavailable; keeping the photographic introduction.', error);
    finishIntro(); hero.dataset.binaryState = 'fallback';
  });

  return {
    setExit(progress) { exit = clamp(progress); },
    setReducedMotion: setMotion,
    destroy() {
      destroyed = true; finishIntro(); controller.abort(); cancelAnimationFrame(frame);
      observer.disconnect(); resize.disconnect(); themes.disconnect(); dialogs.disconnect();
      ctx.clearRect(0, 0, width, height); points = [];
    },
  };
}
