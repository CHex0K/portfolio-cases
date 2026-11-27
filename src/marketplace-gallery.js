import { escapeHtml } from './utils.js';

const stackedQuery = '(max-width:1100px), (max-aspect-ratio:4/3), (max-height:650px)';
const screens = [
  { id: 'product', label: 'Товар', title: 'Карточка и аналитика товара', alt: 'Рюкзак Nord 20: карточка с фото и характеристиками, 312 заказов, 286 выкупов, график за месяц, отличия от рынка и три конкретных улучшения.' },
  { id: 'market', label: 'Рынок', title: 'Рыночное окружение', alt: 'Аналитика 12 рюкзаков: цена и заказы на графике, медианная цена 3490 рублей и таблица шести ближайших по цене товаров.' },
  { id: 'content', label: 'Контент', title: 'Подготовка контента карточки', alt: 'Исходное и улучшенное название и описание, фотографии того же рюкзака в студии и с городским фоном, рекомендации по дополнительным ракурсам.' },
];

function screenshot(screen, eager = false) {
  const base = `/images/marketplace-screen-${screen.id}`;
  return `<picture><source media="(max-width:360px)" srcset="${base}-compact.webp" /><source media="(max-width:640px)" srcset="${base}-mobile.webp" /><source media="${stackedQuery}" srcset="${base}-tablet.webp" /><img src="${base}.webp" srcset="${base}-1280.webp 1280w, ${base}.webp 2160w" sizes="(max-width:1100px) 95vw, 65vw" width="1080" height="686" alt="${screen.alt}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" /></picture>`;
}

export function renderMarketplace(project) {
  return `<section class="chapter case-slot marketplace" id="${project.slug}" style="--scene:10" aria-labelledby="title-${project.slug}">
    <div class="marketplace-copy"><h3 id="title-${project.slug}">${escapeHtml(project.title)}</h3><p>В составе команды разработал прототип сервиса для анализа товаров, сравнения с рынком и подготовки контента.</p><button class="button button-scene" type="button" data-case="${project.id}">Разобрать кейс <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
    <div class="marketplace-world"><picture class="marketplace-scenery" aria-hidden="true"><source media="${stackedQuery}" srcset="/images/marketplace-mobile-tabs-640.webp 640w, /images/marketplace-mobile-tabs.webp 887w" sizes="(max-width:820px) 100vw, 820px" width="887" height="1774" /><img src="/images/marketplace-desktop-tabs.webp" srcset="/images/marketplace-desktop-tabs-1200.webp 1200w, /images/marketplace-desktop-tabs.webp 1671w" sizes="100vw" width="1671" height="941" alt="" loading="lazy" decoding="async" /></picture>
      <div class="marketplace-screen" id="marketplace-screen" role="tabpanel" aria-labelledby="marketplace-tab-product" tabindex="0" data-lenis-prevent><button class="marketplace-enlarge" type="button" aria-label="Увеличить экран: ${screens[0].title}">${screenshot(screens[0])}</button></div>
      <div class="marketplace-tabs" role="tablist" aria-label="Экраны аналитики товаров">${screens.map((screen, index) => `<button type="button" id="marketplace-tab-${screen.id}" role="tab" aria-controls="marketplace-screen" aria-selected="${!index}" tabindex="${index ? -1 : 0}" data-marketplace-view="${index}"><span>${screen.label}</span></button>`).join('')}</div>
    </div>
    <p class="visually-hidden" role="status" aria-live="polite" data-marketplace-status></p>
    <dialog class="marketplace-lightbox" aria-labelledby="marketplace-lightbox-title"><header><h4 id="marketplace-lightbox-title">${screens[0].title}</h4><button type="button" data-marketplace-close>Закрыть</button></header><div class="marketplace-lightbox-body" data-lenis-prevent></div></dialog>
  </section>`;
}

export function initMarketplace(motion) {
  const root = document.querySelector('.marketplace');
  if (!root) return;
  const panel = root.querySelector('.marketplace-screen');
  const tabs = [...root.querySelectorAll('[data-marketplace-view]')];
  const dialog = root.querySelector('.marketplace-lightbox');
  let selected = 0;
  let returnFocus = null;
  function update(next, focus = false) {
    selected = (next + screens.length) % screens.length;
    const screen = screens[selected];
    tabs.forEach((tab, index) => { tab.setAttribute('aria-selected', String(index === selected)); tab.tabIndex = index === selected ? 0 : -1; });
    panel.setAttribute('aria-labelledby', tabs[selected].id);
    panel.innerHTML = `<button class="marketplace-enlarge" type="button" aria-label="Увеличить экран: ${screen.title}">${screenshot(screen, true)}</button>`;
    panel.scrollTop = 0;
    if (dialog.open) {
      dialog.querySelector('h4').textContent = screen.title;
      dialog.querySelector('.marketplace-lightbox-body').innerHTML = screenshot(screen, true);
    }
    root.querySelector('[data-marketplace-status]').textContent = screen.title;
    if (focus) tabs[selected].focus({ preventScroll: true });
  }
  root.querySelector('.marketplace-tabs').addEventListener('click', (event) => {
    const tab = event.target.closest('[data-marketplace-view]');
    if (tab) update(Number(tab.dataset.marketplaceView));
  });
  root.querySelector('.marketplace-tabs').addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    update(event.key === 'Home' ? 0 : event.key === 'End' ? screens.length - 1 : selected + (event.key === 'ArrowRight' ? 1 : -1), true);
  });
  panel.addEventListener('click', (event) => {
    if (!event.target.closest('.marketplace-enlarge')) return;
    returnFocus = event.target.closest('button');
    dialog.querySelector('h4').textContent = screens[selected].title;
    dialog.querySelector('.marketplace-lightbox-body').innerHTML = screenshot(screens[selected], true);
    motion?.stop();
    dialog.showModal();
  });
  dialog.addEventListener('click', (event) => {
    const rect = dialog.getBoundingClientRect();
    if (event.target.closest('[data-marketplace-close]') || (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom))) dialog.close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    update(selected + (event.key === 'ArrowRight' ? 1 : -1));
  });
  dialog.addEventListener('close', () => {
    motion?.start();
    (returnFocus?.isConnected ? returnFocus : tabs[selected]).focus({ preventScroll: true });
  });
}
