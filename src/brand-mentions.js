import { escapeHtml } from './utils.js';
import { brandMentions, mentionText } from './data/brand-mentions.js';
import layouts from './data/mentions-layouts.json';

const telegram = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.3 4.3 18 20c-.2 1-1 1.2-1.8.7l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9.3-8.4c.4-.4-.1-.6-.6-.3L5.4 13.3.6 11.8c-1-.3-1-1 .2-1.5L20 2.9c.9-.3 1.6.2 1.3 1.4Z"/></svg>';
const heart = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 16S2 11.2 2 6.7C2 2.8 7 1.5 10 5c3-3.5 8-2.2 8 1.7 0 4.5-8 9.3-8 9.3Z" stroke="currentColor" stroke-width="1.3"/></svg>';
const bubble = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 3h14v10H8l-5 4V3Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>';
const eye = '<svg viewBox="0 0 20 14" fill="none" aria-hidden="true"><path d="M1 7s3-5 9-5 9 5 9 5-3 5-9 5-9-5-9-5Z" stroke="currentColor" stroke-width="1.4"/><circle cx="10" cy="7" r="2.5" fill="currentColor"/></svg>';
const repost = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m11 3 7 6-7 6v-4C6 11 4 13 2 17c0-7 2-11 9-11V3Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>';
const search = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="5" stroke="currentColor" stroke-width="1.5"/><path d="m12 12 5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

const feedMedia = {
  m1: { src: '/images/feedback-review-hotel.webp', title: '📍 Планы на выходные', tag: '#Путешествия' },
  m3: { src: '/images/feedback-review-bank-card.webp', title: '💳 Выписка и история операций', tag: '#ЛичныеФинансы' },
  m5: { title: '🛍 Список покупок', tag: '#Покупки' },
};

function marked(record) {
  return `${escapeHtml(record.before)}<mark>${escapeHtml(record.match)}</mark>${escapeHtml(record.after)}`;
}

function feedPost(record) {
  const isComment = record.kind === 'comment';
  const isTelegram = record.platform === 'Telegram';
  const media = isTelegram ? feedMedia[record.id] : record.id === 'm2' ? { src: '/images/feedback-review-parcel.webp' } : null;
  return `<article class="mentions-social-post" data-feed-record="${record.id}">
    ${isTelegram ? `<span class="mentions-telegram-origin">${escapeHtml(record.source)}</span>` : `<header><span class="mentions-social-avatar">${record.initials}</span><div><strong>${escapeHtml(record.source)} <span class="mentions-vk-verified">✓</span></strong><span>Сегодня в ${record.time}</span></div><span class="mentions-vk-subscribe">Подписаться</span><span class="mentions-social-menu" aria-hidden="true">···</span></header>`}
    ${media?.src ? `<img class="mentions-social-photo" src="${media.src}" width="240" height="84" alt="" loading="lazy" />` : ''}
    ${isTelegram && media?.title ? `<strong class="mentions-telegram-title">${media.title}</strong>` : ''}
    <p>${isComment ? escapeHtml(record.parent) : marked(record)}</p>
    ${isTelegram ? `<div class="mentions-telegram-links"><span>${media?.tag || '#Обсуждение'}</span><span>Telegram | VK</span></div><div class="mentions-social-reactions"><span>👍 <b>24</b></span><span>❤️ <b>12</b></span><span>🔥 <b>6</b></span><span>🤔 <b>4</b></span><span>👏 <b>3</b></span></div><div class="mentions-telegram-meta">${eye}<span>${record.views}</span><time>${record.time}</time><span>✓✓</span></div>` : `<div class="mentions-social-reactions"><span>${heart} 38</span><span>${bubble} ${isComment ? '24' : '16'}</span><span>${repost} 7</span><span class="mentions-vk-reaction">👏</span><span class="mentions-social-views">Сегодня</span></div>`}
    ${isComment ? `<div class="mentions-social-comment"><span class="mentions-comment-avatar">${record.author[0]}</span><div><strong>${escapeHtml(record.author)}</strong><p>${marked(record)}</p><span>${record.time} · Ответить · ♡ 9</span></div></div>` : ''}
    ${!isComment ? `<div class="mentions-social-reply">${isTelegram ? bubble : '<span class="mentions-comment-avatar">А</span>'}<span>${isTelegram ? '18 комментариев' : 'Написать комментарий…'}</span>${isTelegram ? '<span class="mentions-reply-chevron">›</span>' : '<span class="mentions-vk-attach">⌕</span>'}</div>` : ''}
  </article>`;
}

function feedWindow(platform, duplicate = false) {
  const items = brandMentions.filter(record => record.platform === platform);
  const feed = `<div class="mentions-social-feed-clip"><div class="mentions-social-feed">${items.map(feedPost).join('')}${items.slice(0, 2).map(feedPost).join('')}</div></div>`;
  if (platform === 'Telegram') {
    return `<div class="mentions-social-window mentions-telegram"><div class="mentions-telegram-date">Сегодня</div>${feed}</div>`;
  }
  return `<div class="mentions-social-window mentions-vk${duplicate ? ' is-distant' : ''}">
    <div class="mentions-social-window-bar"><span class="mentions-platform-logo">vk</span><strong>ВКОНТАКТЕ</strong><span class="mentions-social-search">${search}Поиск</span><span class="mentions-vk-bell"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5l-2 3Zm5 3h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><i>3</i></span><span class="mentions-vk-music">♫</span></div>
    <div class="mentions-vk-layout"><div class="mentions-vk-navigation"><span>Моя страница</span><strong>Новости</strong><span>Мессенджер</span><span>Друзья</span><span>Сообщества</span><span>Фотографии</span><span>Музыка</span><small>Блог · Разработчикам<br />Для бизнеса · Авторам<br />Ещё</small></div><div class="mentions-vk-main">${feed}</div><div class="mentions-vk-sidebar"><div><strong>Лента <span>☷</span></strong><span>Фотографии</span><span>Друзья</span><hr /><b>Поиск</b><hr /><span>Реакции</span></div><div class="mentions-vk-sidebar-community"><span class="mentions-social-avatar">ТК</span><strong>Технокруг</strong><p>Технологии и повседневные привычки</p><span>Читать сообщество</span></div></div></div>
  </div>`;
}

function screenPicture(state) {
  const desktop = layouts.desktop[state];
  return `<picture><source media="(max-width:640px)" srcset="/images/mentions-${state}-mobile.webp" /><source media="(max-width:1100px), (max-aspect-ratio:4/3), (max-height:650px)" srcset="/images/mentions-${state}-tablet.webp" /><img src="/images/mentions-${state}-desktop.webp" width="${desktop.width}" height="${desktop.height}" alt="" decoding="async" loading="lazy" /></picture>`;
}

export function renderBrandMentions(project) {
  return `<section class="chapter case-slot brand-mentions" id="${project.slug}" style="--scene:12" aria-labelledby="title-${project.slug}">
    <div class="mentions-streams" aria-hidden="true" inert>${feedWindow('Telegram')}${feedWindow('VK')}${feedWindow('VK', true)}</div>
    <div class="mentions-scene-inner">
      <div class="mentions-copy"><span class="mentions-copy-label">Посты и комментарии</span><h3 id="title-${project.slug}">Упоминания компаний.</h3><p>Нахожу упоминания брендов в публикациях и обсуждениях. Сохраняю текст, источник и контекст сообщения.</p><button class="button button-scene" type="button" data-case="${project.id}">Разобрать кейс <span aria-hidden="true">+</span></button></div>
      <div class="mentions-gallery" aria-label="Интерфейс мониторинга упоминаний">
        <div class="mentions-screen-viewport" data-lenis-prevent tabindex="0" aria-label="Снимок таблицы упоминаний; строки и вкладки доступны для выбора"><div class="mentions-screen-canvas"><div class="mentions-screen-picture">${screenPicture('all')}</div><div class="mentions-screen-controls"></div></div></div>
        <div class="mentions-gallery-caption"><span class="mentions-caption-platform">${telegram}</span><p data-mention-caption>Telegram · Город в телефоне · Пост</p><span class="mentions-caption-hint">Выберите строку в таблице</span></div>
      </div>
    </div>
    <p class="visually-hidden" role="status" aria-live="polite" data-mentions-status></p>
  </section>`;
}

export function initBrandMentions() {
  const root = document.querySelector('.brand-mentions');
  if (!root) return;
  const picture = root.querySelector('.mentions-screen-picture');
  const controls = root.querySelector('.mentions-screen-controls');
  const viewport = root.querySelector('.mentions-screen-viewport');
  const caption = root.querySelector('[data-mention-caption]');
  const captionIcon = root.querySelector('.mentions-caption-platform');
  const status = root.querySelector('[data-mentions-status]');
  const mobile = matchMedia('(max-width:640px)');
  const stacked = matchMedia('(max-width:1100px), (max-aspect-ratio:4/3), (max-height:650px)');
  let view = 'all';
  let selected = 'm1';
  let state = 'all';
  let imageRevision = 0;
  const profile = () => mobile.matches ? 'mobile' : stacked.matches ? 'tablet' : 'desktop';

  function styleRect(rect, layout) {
    return `left:${rect.x / layout.width * 100}%;top:${rect.y / layout.height * 100}%;width:${rect.width / layout.width * 100}%;height:${rect.height / layout.height * 100}%;`;
  }

  function paintControls(focusKey = null) {
    const layout = layouts[profile()][state];
    controls.innerHTML = `${layout.tabs.map(tab => `<button class="mentions-screenshot-tab" type="button" data-mentions-view="${tab.view}" aria-pressed="${tab.view === view}" style="${styleRect(tab, layout)}" aria-label="${tab.view === 'all' ? 'Все упоминания' : 'Упоминания из комментариев'}"></button>`).join('')}${layout.rows.map(rect => {
      const record = brandMentions.find(item => item.id === rect.id);
      return `<button class="mentions-screenshot-row" type="button" data-mentions-record="${rect.id}" aria-pressed="${selected === rect.id}" style="${styleRect(rect, layout)}" aria-label="${escapeHtml(`${record.platform}, ${record.source}, ${record.kind === 'comment' ? 'комментарий' : 'пост'}. ${mentionText(record)}`)}"></button>`;
    }).join('')}`;
    if (focusKey) controls.querySelector(focusKey)?.focus({ preventScroll: true });
  }

  function paintSource() {
    const record = brandMentions.find(item => item.id === selected);
    root.dataset.mentionsPlatform = record.platform === 'Telegram' ? 'tg' : 'vk';
    root.dataset.mentionsKind = record.kind;
    root.querySelectorAll('[data-feed-record]').forEach(post => post.classList.toggle('is-selected', post.dataset.feedRecord === record.id));
    root.querySelectorAll('.mentions-social-feed').forEach(feed => {
      const post = feed.querySelector(`[data-feed-record="${record.id}"]`);
      const offset = post ? post.offsetTop - feed.firstElementChild.offsetTop : 0;
      feed.style.transform = `translateY(${-offset}px)`;
    });
    caption.textContent = `${record.platform} · ${record.source} · ${record.kind === 'comment' ? `Комментарий ${record.author}` : 'Пост'}`;
    captionIcon.innerHTML = record.platform === 'Telegram' ? telegram : '<b>vk</b>';
    status.textContent = `${record.brand}. ${mentionText(record)}${record.parent ? ` Исходный пост: ${record.parent}` : ''}`;
  }

  async function displayState(nextState, nextView, nextSelected, focusKey = null) {
    const revision = ++imageRevision;
    if (state !== nextState) {
      // Decode before swapping so a row selection never flashes a blank screen.
      const preload = new Image();
      preload.src = `/images/mentions-${nextState}-${profile()}.webp`;
      try { await preload.decode(); }
      catch { status.textContent = 'Не удалось загрузить снимок интерфейса. Попробуйте выбрать вкладку ещё раз.'; return; }
      if (revision !== imageRevision) return;
      state = nextState;
      picture.innerHTML = screenPicture(state);
      viewport.scrollTop = 0;
    }
    view = nextView;
    selected = nextSelected;
    paintControls(focusKey);
    paintSource();
  }

  async function switchView(nextView, focus = false) {
    const nextSelected = nextView === 'comments' && brandMentions.find(record => record.id === selected).kind !== 'comment' ? 'm4' : selected;
    await displayState(nextView === 'all' ? 'all' : `comments-${nextSelected}`, nextView, nextSelected, focus ? `[data-mentions-view="${nextView}"]` : null);
  }

  controls.addEventListener('click', event => {
    const tab = event.target.closest('[data-mentions-view]');
    const row = event.target.closest('[data-mentions-record]');
    if (tab) switchView(tab.dataset.mentionsView, event.detail === 0);
    else if (row) {
      const nextSelected = row.dataset.mentionsRecord;
      displayState(view === 'comments' ? `comments-${nextSelected}` : 'all', view, nextSelected, `[data-mentions-record="${nextSelected}"]`);
    }
  });

  controls.addEventListener('keydown', event => {
    const tab = event.target.closest('[data-mentions-view]');
    const row = event.target.closest('[data-mentions-record]');
    if (tab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      switchView(['ArrowRight', 'End'].includes(event.key) ? 'comments' : 'all', true);
    } else if (row && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
      const rows = [...controls.querySelectorAll('[data-mentions-record]')];
      const index = Math.max(0, Math.min(rows.length - 1, rows.indexOf(row) + (event.key === 'ArrowDown' ? 1 : -1)));
      rows[index].focus({ preventScroll: true });
      const target = rows[index].getBoundingClientRect();
      const frame = viewport.getBoundingClientRect();
      if (target.top < frame.top) viewport.scrollTop -= frame.top - target.top + 8;
      else if (target.bottom > frame.bottom) viewport.scrollTop += target.bottom - frame.bottom + 8;
    }
  });

  function updateProfile() {
    paintControls();
  }
  new ResizeObserver(updateProfile).observe(viewport);
  mobile.addEventListener('change', updateProfile);
  stacked.addEventListener('change', updateProfile);
  updateProfile();
  paintSource();
}
