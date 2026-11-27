import { escapeHtml, notify } from './utils.js';
import { projectToSurface } from './surface-projection.js';
import { paletteCreatives, aggregateCategoryPalettes } from './data/palette-fan-data.js';

const stackedQuery = '(max-width: 1100px), (max-aspect-ratio: 4/3)';
const scenes = {
  desktop: { width: 1672, screen: [[724, 455], [1570, 455], [1570, 812], [724, 812]] },
  mobile: { width: 887, screen: [[49, 596], [837, 596], [837, 1530], [49, 1530]] },
};
const percent = new Intl.NumberFormat('ru-RU', { style: 'percent', maximumFractionDigits: 1 });

function colorButton(hex, label) {
  return `<button type="button" class="palette-fan-color" data-copy-color="${hex}" title="Скопировать ${hex}" aria-label="${label}: ${hex}. Скопировать"><span class="palette-fan-swatch" style="background:${hex}" aria-hidden="true"></span><span>${hex}</span></button>`;
}

function categoryRows(weighted) {
  return aggregateCategoryPalettes(weighted).map((category) => `<tr data-category-row="${category.id}"><th scope="row"><button type="button" data-palette-select="${category.id}" aria-pressed="false">${category.category}</button></th><td><div class="palette-fan-strip" role="img" aria-label="${category.colors.map(({ hex, share }) => `${hex}: ${percent.format(share)}`).join('; ')}">${category.colors.map(({ hex, share }) => `<span style="background:${hex};flex-grow:${share}" title="${hex} · ${percent.format(share)}"></span>`).join('')}</div></td></tr>`).join('');
}

export function renderPaletteFan(project) {
  return `<section class="chapter case-slot palette-fan" id="${project.slug}" style="--scene:8" aria-labelledby="title-${project.slug}">
    <div class="palette-fan-copy">
      <h3 id="title-${project.slug}">${escapeHtml(project.title)}</h3>
      <p>Выделяю цвета из рекламных баннеров и сравниваю палитры брендов и категорий.</p>
      <button class="button button-scene" type="button" data-case="${project.id}">Разобрать кейс <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    </div>
    <div class="palette-fan-world">
      <picture class="palette-fan-scenery" aria-hidden="true"><source media="${stackedQuery}" srcset="/images/palette-fan-mobile-640.webp 640w, /images/palette-fan-mobile.webp 887w" sizes="(max-width:650px) 100vw, 650px" width="887" height="1774" /><img src="/images/palette-fan-desktop.webp" srcset="/images/palette-fan-desktop-1200.webp 1200w, /images/palette-fan-desktop.webp 1672w" sizes="100vw" width="1672" height="941" alt="" loading="lazy" decoding="async" /></picture>
      <div class="palette-fan-console" role="region" aria-labelledby="palette-fan-console-title" data-lenis-prevent>
        <div class="palette-fan-console-head"><h4 id="palette-fan-console-title">Палитры баннеров</h4><label class="palette-fan-weight"><input type="checkbox" checked /><span>Учитывать повторные размещения</span></label></div>
        <div class="palette-fan-tabs" role="tablist" aria-label="Представление цветов" hidden><button type="button" id="palette-fan-tab-banners" role="tab" aria-controls="palette-fan-banners" aria-selected="true" data-palette-view="banners">Баннеры</button><button type="button" id="palette-fan-tab-categories" role="tab" aria-controls="palette-fan-categories" aria-selected="false" tabindex="-1" data-palette-view="categories">Категории</button></div>
        <div class="palette-fan-panels">
          <section id="palette-fan-banners" class="palette-fan-gallery" aria-label="Цвета рекламных баннеров">
            <table><caption class="visually-hidden">Основной и вспомогательный цвета каждого баннера</caption><colgroup><col class="palette-fan-thumb-column" /><col /><col /></colgroup>
              <thead><tr><th scope="col"><span class="visually-hidden">Баннер</span></th><th scope="col">Основной цвет</th><th scope="col" aria-label="Вспомогательный цвет"><span class="palette-fan-long-label">Вспомогательный</span><span class="palette-fan-short-label">Вспомог.</span></th></tr></thead>
              <tbody>${paletteCreatives.map((creative) => `<tr data-creative-row="${creative.id}"><th scope="row"><button type="button" class="palette-fan-banner" data-palette-select="${creative.id}" aria-label="Выбрать баннер: ${creative.title}" aria-pressed="false"><span class="palette-fan-thumb"><img src="/images/palette-fan-banners.webp" width="1254" height="1254" style="top:${-creative.row * 100}%" loading="lazy" decoding="async" alt="" /></span></button></th><td>${colorButton(creative.primary, 'Основной цвет')}</td><td>${colorButton(creative.supporting, 'Вспомогательный цвет')}</td></tr>`).join('')}</tbody>
            </table>
          </section>
          <section id="palette-fan-categories" class="palette-fan-comparison" aria-label="Сравнение палитр категорий">
            <table><caption class="visually-hidden">Цветовые палитры категорий</caption><colgroup><col class="palette-fan-category-column" /><col /></colgroup><thead><tr><th scope="col">Категория</th><th scope="col">Палитра</th></tr></thead><tbody>${categoryRows(true)}</tbody></table>
          </section>
        </div>
      </div>
    </div>
    <p class="visually-hidden" role="status" aria-live="polite" data-palette-status></p>
  </section>`;
}

export function initPaletteFan() {
  const root = document.querySelector('.palette-fan');
  if (!root) return;
  const world = root.querySelector('.palette-fan-world');
  const panel = root.querySelector('.palette-fan-console');
  const weighted = root.querySelector('.palette-fan-weight input');
  const status = root.querySelector('[data-palette-status]');
  const stacked = matchMedia(stackedQuery);
  const phone = matchMedia('(max-width: 640px)');
  const tabs = [...root.querySelectorAll('[data-palette-view]')];
  let selected = '';
  let view = 'banners';

  function syncSelection() {
    root.dataset.selectedCategory = selected;
    root.querySelectorAll('[data-palette-select]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.paletteSelect === selected)));
  }

  function applyView(focus = false) {
    root.querySelector('.palette-fan-tabs').hidden = !phone.matches;
    tabs.forEach((tab) => {
      const active = tab.dataset.paletteView === view;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      const content = root.querySelector(`#${tab.getAttribute('aria-controls')}`);
      content.hidden = phone.matches && !active;
      content.setAttribute('role', phone.matches ? 'tabpanel' : 'region');
      if (phone.matches) content.setAttribute('aria-labelledby', tab.id);
      else content.removeAttribute('aria-labelledby');
      if (focus && active) tab.focus({ preventScroll: true });
    });
    panel.scrollTop = 0;
  }

  function alignSurface() {
    const scene = scenes[stacked.matches ? 'mobile' : 'desktop'];
    const scale = world.getBoundingClientRect().width / scene.width;
    const width = stacked.matches ? (scene.screen[1][0] - scene.screen[0][0]) * scale : 846;
    const height = stacked.matches ? (scene.screen[3][1] - scene.screen[0][1]) * scale : 357;
    projectToSurface(panel, scene.screen, width, height, scale);
    panel.tabIndex = stacked.matches ? 0 : -1;
  }

  weighted.addEventListener('change', () => {
    root.querySelector('.palette-fan-comparison tbody').innerHTML = categoryRows(weighted.checked);
    syncSelection();
    status.textContent = weighted.checked ? 'Повторные размещения учитываются.' : 'Каждый баннер учитывается один раз.';
  });
  root.addEventListener('click', async (event) => {
    const color = event.target.closest('[data-copy-color]');
    if (color) {
      const hex = color.dataset.copyColor;
      try {
        await navigator.clipboard.writeText(hex);
        status.textContent = `Цвет ${hex} скопирован.`;
      } catch {
        notify(`Не удалось скопировать цвет. Код: ${hex}`);
      }
      return;
    }
    const choice = event.target.closest('[data-palette-select]');
    if (choice) {
      selected = selected === choice.dataset.paletteSelect ? '' : choice.dataset.paletteSelect;
      syncSelection();
      status.textContent = selected ? `Выбран баннер: ${paletteCreatives.find(({ id }) => id === selected).title}.` : 'Выделение снято.';
    }
    const tab = event.target.closest('[data-palette-view]');
    if (tab) { view = tab.dataset.paletteView; applyView(); }
  });
  root.querySelector('.palette-fan-tabs').addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    view = event.key === 'Home' ? 'banners' : event.key === 'End' ? 'categories' : view === 'banners' ? 'categories' : 'banners';
    applyView(true);
  });
  const resize = new ResizeObserver(alignSurface);
  resize.observe(world);
  stacked.addEventListener('change', alignSurface);
  phone.addEventListener('change', () => applyView());
  alignSurface();
  applyView();
}
