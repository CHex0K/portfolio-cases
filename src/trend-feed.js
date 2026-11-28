import { escapeHtml } from './utils.js';
import { creativeTrends } from './data/creative-trends.js';
import { trendFeed } from './data/trend-feed.js';

const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z"/></svg>';
const comment = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a9 9 0 0 1-9 9 10 10 0 0 1-3.5-.6L3 22l1.3-5A9 9 0 1 1 21 11.5Z"/></svg>';
const share = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 3 9 8-9 8v-5C7 14 4 17 2 21 2 12 5 8 14 8Z"/></svg>';
const compact = new Intl.NumberFormat('ru-RU', { notation: 'compact', maximumFractionDigits: 1 });

function renderCard(record, index) {
  return `<article class="trend-feed-card${index % 4 === 1 ? ' is-liked' : ''}" data-feed-user="${escapeHtml(record.username)}">
    <img src="${record.image}" width="288" height="480" alt="" loading="lazy" decoding="async" />
    <span class="trend-feed-for-you">Для вас</span>
    <div class="trend-feed-reactions"><span class="trend-feed-avatar">${escapeHtml(record.author[0])}<i>+</i></span><span class="trend-feed-like">${heart}<small>${compact.format(record.likes)}</small></span><span>${comment}</span><span>${share}</span><span class="trend-feed-disc">♫</span></div>
    <div class="trend-feed-caption"><strong>@${escapeHtml(record.username)}</strong><span>♫ оригинальный звук</span></div>
    <span class="trend-feed-heart-burst">${heart}</span><span class="trend-feed-like-increment">+1</span>
  </article>`;
}

export function renderTrendFeed() {
  return `<div class="trend-feed-backdrop" aria-hidden="true" inert><div class="trend-feed-columns">${Array.from({ length: 10 }, (_, index) => `<div class="trend-feed-column" data-feed-column="${index}" style="--feed-duration:${74 + index * 11 % 43}s;--feed-delay:-${index * 17 + 12}s"><div class="trend-feed-track"></div></div>`).join('')}</div></div>`;
}

export function initTrendFeed(root) {
  const backdrop = root.querySelector('.trend-feed-backdrop');
  const control = root.querySelector('[data-trend-feed-toggle]');
  if (!backdrop || !control) return;
  const columns = [...backdrop.querySelectorAll('[data-feed-column]')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clips = new Map(creativeTrends.map(record => [record.username, record.video]));
  const previews = new Map();
  let visible = false;
  let chapterActive = true;
  let pageActive = true;
  let preference = null;
  let timer = null;
  let signature = '';
  let reaction = 0;
  const enabled = () => preference ?? !motion.matches;
  const running = () => enabled() && visible && chapterActive && pageActive && !document.hidden;

  function clearPreview(card, video) {
    if (previews.get(card) !== video) return;
    previews.delete(card);
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.remove();
  }

  function exposedCards() {
    const bounds = root.getBoundingClientRect();
    const board = root.querySelector('.creative-trends-board').getBoundingClientRect();
    return [...backdrop.querySelectorAll('.trend-feed-card')].filter(card => {
      const rect = card.getBoundingClientRect();
      return rect.bottom > Math.max(80, bounds.top) && rect.top < Math.min(innerHeight, bounds.bottom)
        && rect.right > 0 && rect.left < innerWidth
        && (rect.right < board.left + 35 || rect.left > board.right - 35
          || rect.bottom < board.top || rect.top > board.bottom);
    });
  }

  function updatePreviews(cards) {
    const maximum = innerWidth <= 700 ? 1 : 2;
    const candidates = cards.filter(card => clips.has(card.dataset.feedUser));
    const retained = [...previews.keys()].filter(card => candidates.includes(card));
    const targets = [...retained, ...candidates.filter(card => !previews.has(card))].slice(0, maximum);
    for (const [card, video] of previews) {
      if (!targets.includes(card)) clearPreview(card, video);
    }
    for (const card of targets) {
      if (previews.has(card)) continue;
      const video = document.createElement('video');
      video.muted = true;
      video.defaultMuted = true;
      video.volume = 0;
      video.loop = true;
      video.playsInline = true;
      video.tabIndex = -1;
      video.preload = 'none';
      video.src = clips.get(card.dataset.feedUser);
      video.addEventListener('error', () => clearPreview(card, video), { once: true });
      card.prepend(video);
      previews.set(card, video);
      video.play().catch(() => clearPreview(card, video));
    }
  }

  function tick() {
    if (!running()) return;
    const cards = exposedCards();
    updatePreviews(cards);
    if (!cards.length) return;
    const card = cards[(reaction * 7 + 2) % cards.length];
    reaction += 1;
    card.classList.add('is-liked');
    card.querySelector('.trend-feed-like svg').animate([
      { transform: 'scale(1)' }, { transform: 'scale(1.4)', offset: .4 }, { transform: 'scale(1)' },
    ], { duration: 440, easing: 'ease-out' });
    card.querySelector('.trend-feed-heart-burst').animate([
      { opacity: 0, transform: 'translate(-50%, -30%) scale(.35) rotate(-15deg)' },
      { opacity: .95, transform: 'translate(-50%, -55%) scale(1.1) rotate(7deg)', offset: .35 },
      { opacity: 0, transform: 'translate(-50%, -90%) scale(1.25) rotate(0)' },
    ], { duration: 1250, easing: 'ease-out' });
    card.querySelector('.trend-feed-like-increment').animate([
      { opacity: 0, transform: 'translateY(5px)' },
      { opacity: 1, transform: 'translateY(-7px)', offset: .35 },
      { opacity: 0, transform: 'translateY(-25px)' },
    ], { duration: 1250, easing: 'ease-out' });
    root.dataset.trendFeedReactions = String(reaction);
  }

  function reconcile() {
    const active = running();
    root.classList.toggle('is-trend-feed-running', active);
    root.dataset.trendFeedActive = String(active);
    control.setAttribute('aria-pressed', String(enabled()));
    control.textContent = enabled() ? 'Пауза фона' : 'Включить фон';
    if (timer !== null) clearInterval(timer);
    timer = null;
    if (active) {
      timer = setInterval(tick, 1700);
      tick();
    } else {
      for (const [card, video] of previews) clearPreview(card, video);
    }
    backdrop.getAnimations({ subtree: true }).forEach(animation => active ? animation.play() : animation.pause());
  }

  function fill() {
    const count = Number(getComputedStyle(backdrop).getPropertyValue('--feed-columns'));
    const cardWidth = backdrop.querySelector('.trend-feed-column').clientWidth;
    const cardHeight = cardWidth * 5 / 3;
    const rows = Math.max(4, Math.ceil(root.clientHeight / (cardHeight + 18)) + 1);
    const nextSignature = `${count}/${rows}`;
    if (signature === nextSignature) return;
    signature = nextSignature;
    for (const [card, video] of previews) clearPreview(card, video);
    columns.forEach((column, index) => {
      const track = column.firstElementChild;
      if (index >= count) { track.replaceChildren(); return; }
      const cards = Array.from({ length: rows }, (_, row) => renderCard(trendFeed[(index * 5 + row * 7) % trendFeed.length], index + row)).join('');
      // Equal groups make the transform loop seamless without changing layout.
      track.innerHTML = `<div class="trend-feed-group">${cards}</div><div class="trend-feed-group">${cards}</div>`;
    });
    reconcile();
  }

  new ResizeObserver(fill).observe(root);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; reconcile(); }).observe(root);
  control.addEventListener('click', () => { preference = !enabled(); reconcile(); });
  motion.addEventListener('change', reconcile);
  document.addEventListener('visibilitychange', reconcile);
  document.addEventListener('portfolio:chapterchange', event => { chapterActive = event.detail.id === root.id; reconcile(); });
  document.querySelector('#case-dialog')?.addEventListener('toggle', event => {
    if (event.newState === 'open') { chapterActive = false; reconcile(); }
    else { chapterActive = true; reconcile(); }
  });
  window.addEventListener('pagehide', () => { pageActive = false; reconcile(); });
  window.addEventListener('pageshow', () => { pageActive = true; reconcile(); });
  control.disabled = false;
  root.dataset.trendFeedReactions = '0';
  fill();
}
