import { escapeHtml } from './utils.js';
import { projectToSurface } from './surface-projection.js';

const variants = [
  { id: 'A', headline: 'Квартиры в современном квартале', offer: 'Старт продаж от 8,9 млн ₽', cta: 'Выбрать квартиру', impressions: 12000, clicks: 240 },
  { id: 'B', headline: 'Квартиры в современном квартале', offer: 'От 8,9 млн ₽', cta: 'Выбрать квартиру', impressions: 12000, clicks: 300 },
];
const features = [
  { id: 'headline', label: 'Заголовок' },
  { id: 'offer', label: 'Предложение' },
  { id: 'cta', label: 'CTA' },
];
const number = new Intl.NumberFormat('ru-RU');
const percent = new Intl.NumberFormat('ru-RU', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const stackedLayout = '(max-width: 1100px), (max-aspect-ratio: 4/3)';

// Corner coordinates belong to the generated plates, not to a particular viewport.
const scenes = {
  desktop: {
    width: 1671,
    screen: { width: 840, height: 230, corners: [[654, 611], [1491, 612], [1476, 840], [612, 823]] },
    posters: [
      [[729, 144], [1052, 117], [1052, 535], [730, 535]],
      [[1163, 134], [1470, 115], [1470, 534], [1163, 534]],
    ],
  },
  mobile: {
    width: 887,
    screen: { width: 340, height: 340, corners: [[78, 747], [807, 747], [807, 1491], [78, 1491]] },
    posters: [
      [[86, 204], [403, 186], [403, 642], [86, 642]],
      [[489, 204], [797, 185], [797, 642], [489, 642]],
    ],
  },
};

export function renderBannerCity(project) {
  return `<section class="chapter case-slot banner-city" id="${project.slug}" style="--scene:7" aria-labelledby="title-${project.slug}">
    <div class="banner-city-copy">
      <h3 id="title-${project.slug}">${escapeHtml(project.title)}</h3>
      <p>Извлекаю признаки баннеров, сравниваю варианты и проверяю значимость различий.</p>
      <button class="button button-scene" type="button" data-case="${project.id}">Разобрать кейс <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    </div>
    <div class="banner-city-world">
      <picture class="banner-city-scenery" aria-hidden="true"><source media="${stackedLayout}" srcset="/images/banner-city-mobile-640.webp 640w, /images/banner-city-mobile.webp 887w" sizes="(max-width:720px) 100vw, 720px" width="887" height="1774" /><img src="/images/banner-city-desktop.webp" srcset="/images/banner-city-desktop-1200.webp 1200w, /images/banner-city-desktop.webp 1671w" sizes="100vw" width="1671" height="941" alt="" loading="lazy" decoding="async" /></picture>
      <div class="banner-city-posters" role="group" aria-label="Варианты рекламного баннера">${variants.map((variant) => `<button type="button" class="banner-city-poster banner-city-poster--${variant.id}" data-banner-variant="${variant.id}" aria-label="Выделить баннер ${variant.id}" aria-pressed="false">${features.map((feature) => `<span class="banner-city-feature-box" data-feature-box="${feature.id}" aria-hidden="true"></span>`).join('')}</button>`).join('')}</div>
      <div class="banner-city-console" role="region" aria-labelledby="banner-city-console-title" data-lenis-prevent>
        <h4 id="banner-city-console-title">Сравнение вариантов</h4>
        <div class="banner-city-tables">
          <table class="banner-city-features"><caption class="visually-hidden">Извлечённые признаки рекламных баннеров</caption>
            <colgroup><col class="banner-city-label-column" /><col /><col /></colgroup>
            <thead><tr><th scope="col">Признак</th>${variants.map(({ id }) => `<th scope="col" data-variant-column="${id}">${id}</th>`).join('')}</tr></thead>
            <tbody>${features.map((feature) => `<tr data-feature-row="${feature.id}"><th scope="row"><button type="button" data-banner-feature="${feature.id}" aria-label="Показать на баннерах: ${feature.label}" aria-pressed="false">${feature.label}</button><span class="banner-city-feature-label">${feature.label}</span></th>${variants.map((variant) => `<td data-variant-column="${variant.id}">${escapeHtml(variant[feature.id])}</td>`).join('')}</tr>`).join('')}</tbody>
          </table>
          <table class="banner-city-results"><caption class="visually-hidden">Результаты A/B-теста</caption>
            <thead><tr><th scope="col">Вариант</th><th scope="col">Показы</th><th scope="col">Клики</th><th scope="col">CTR</th></tr></thead>
            <tbody>${variants.map((variant) => `<tr data-variant-row="${variant.id}"><th scope="row"><button type="button" data-banner-variant="${variant.id}" aria-label="Выделить вариант ${variant.id}" aria-pressed="false">${variant.id}</button></th><td>${number.format(variant.impressions)}</td><td>${number.format(variant.clicks)}</td><td>${percent.format(variant.clicks / variant.impressions)}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      </div>
    </div>
    <p class="visually-hidden" data-banner-status role="status" aria-live="polite"></p>
  </section>`;
}

export function initBannerCity() {
  const root = document.querySelector('.banner-city');
  if (!root) return;
  const world = root.querySelector('.banner-city-world');
  const consolePanel = root.querySelector('.banner-city-console');
  const posters = [...root.querySelectorAll('.banner-city-poster')];
  const media = matchMedia(stackedLayout);
  const status = root.querySelector('[data-banner-status]');

  function alignSurfaces() {
    const scene = scenes[media.matches ? 'mobile' : 'desktop'];
    const scale = world.getBoundingClientRect().width / scene.width;
    const { screen } = scene;
    // Phone text keeps its actual CSS size; the taller plate supports stacked tables.
    const width = media.matches ? (screen.corners[1][0] - screen.corners[0][0]) * scale : screen.width;
    const height = media.matches ? (screen.corners[3][1] - screen.corners[0][1]) * scale : screen.height;
    projectToSurface(consolePanel, screen.corners, width, height, scale);
    consolePanel.tabIndex = media.matches ? 0 : -1;
    ['headline', 'cta'].forEach((feature) => {
      const cells = root.querySelectorAll(`[data-feature-row="${feature}"] td`);
      cells[0].colSpan = media.matches ? 2 : 1;
      cells[1].hidden = media.matches;
    });
    posters.forEach((poster, index) => projectToSurface(poster, scene.posters[index], 340, 450, scale));
  }

  root.addEventListener('click', (event) => {
    const variantButton = event.target.closest('[data-banner-variant]');
    if (variantButton) {
      const variant = variantButton.dataset.bannerVariant;
      const next = root.dataset.selectedVariant === variant ? '' : variant;
      root.dataset.selectedVariant = next;
      root.querySelectorAll('[data-banner-variant]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.bannerVariant === next)));
      status.textContent = next ? `Выделен вариант ${next}.` : 'Показаны оба варианта.';
    }
    const featureButton = event.target.closest('[data-banner-feature]');
    if (featureButton) {
      const feature = featureButton.dataset.bannerFeature;
      const next = root.dataset.selectedFeature === feature ? '' : feature;
      root.dataset.selectedFeature = next;
      root.querySelectorAll('[data-banner-feature]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.bannerFeature === next)));
      status.textContent = next ? `На баннерах выделен признак: ${features.find(({ id }) => id === next).label}.` : 'Выделение признака снято.';
    }
  });

  const resize = new ResizeObserver(alignSurfaces);
  resize.observe(world);
  media.addEventListener('change', alignSurfaces);
  alignSurfaces();
}
