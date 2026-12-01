import videos from './data/drive-videos.json';
import { escapeHtml } from './utils.js';
import './drive-player.css';

export function driveVideoUrl(key, preview = true) {
  const id = videos[key];
  if (!id || !/^[\w-]+$/.test(id)) throw new RangeError(`Unknown Drive video: ${key}`);
  return `https://drive.google.com/file/d/${id}/${preview ? 'preview' : 'view'}`;
}

export function renderDrivePlayer(key, { title, poster = '', id = '' } = {}) {
  driveVideoUrl(key);
  return `<div class="drive-player" data-drive-player="${key}" data-loaded="false" aria-busy="false"${id ? ` id="${escapeHtml(id)}"` : ''}>
    ${poster ? `<img class="drive-player-poster" src="${poster}" alt="" loading="lazy" decoding="async" />` : ''}
    <iframe src="about:blank" title="${escapeHtml(title || 'Видео')}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" data-drive-frame></iframe>
  </div>`;
}

export function initDrivePlayer(host) {
  if (!host) throw new Error('Drive player container is missing.');
  const frame = host.querySelector('[data-drive-frame]');
  const poster = host.querySelector('.drive-player-poster');
  const chapter = host.closest('.chapter');
  const dialog = document.querySelector('#case-dialog');
  const events = new AbortController();
  let key = host.dataset.drivePlayer;
  let visible = false;
  let pageActive = true;

  function unload() {
    // Release child-document focus before navigation can move the parent viewport.
    if (document.activeElement === frame) frame.blur();
    host.dataset.loaded = 'false';
    host.setAttribute('aria-busy', 'false');
    if (frame.getAttribute('src') !== 'about:blank') frame.src = 'about:blank';
  }

  function update() {
    const bounds = host.getBoundingClientRect();
    const inViewport = bounds.bottom > 0 && bounds.top < innerHeight;
    if (!visible || !inViewport || !pageActive || document.hidden || dialog?.open) {
      unload();
      return;
    }
    const url = driveVideoUrl(key);
    if (frame.getAttribute('src') !== url) {
      host.dataset.loaded = 'false';
      host.setAttribute('aria-busy', 'true');
      frame.src = url;
    }
  }

  frame.addEventListener('load', () => {
    if (frame.getAttribute('src') !== 'about:blank') {
      host.dataset.loaded = 'true';
      host.setAttribute('aria-busy', 'false');
    }
  }, { signal: events.signal });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }, { threshold: .01 });
  observer.observe(host);
  document.addEventListener('visibilitychange', update, { signal: events.signal });
  document.addEventListener('portfolio:chapterchange', event => {
    if (chapter && event.detail.id !== chapter.id) unload();
    else update();
  }, { signal: events.signal });
  dialog?.addEventListener('toggle', update, { signal: events.signal });
  window.addEventListener('pagehide', () => { pageActive = false; unload(); }, { signal: events.signal });
  window.addEventListener('pageshow', () => { pageActive = true; update(); }, { signal: events.signal });

  return {
    setSource(nextKey, title, image) {
      driveVideoUrl(nextKey);
      unload();
      key = nextKey;
      host.dataset.drivePlayer = key;
      frame.title = title;
      if (poster) poster.src = image;
      update();
    },
    dispose() {
      observer.disconnect();
      events.abort();
      unload();
    },
  };
}
