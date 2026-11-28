import { projects } from './data/projects.js';
import { escapeHtml } from './utils.js';
import { renderBannerCity } from './banner-city.js';
import { renderPaletteFan } from './palette-fan.js';
import { renderLlmEditor } from './llm-editor.js';
import { renderMarketplace } from './marketplace-gallery.js';
import { renderYoutubeMonitor } from './youtube-monitor.js';
import { renderBrandMentions } from './brand-mentions.js';
import { renderCreativeTrends } from './creative-trends.js';
import { renderOutdoorLocations } from './outdoor-locations.js';

const slots = [
  {
    id: 'case-03', slug: 'banner-ab-tests', tone: 'blue',
    description: 'Извлекаю признаки рекламных баннеров, связываю их с показателями эффективности и проверяю значимость различий в A/B-тестах.',
    materials: 'Баннеры, извлечённые признаки и сравнение результатов A/B-тестов.',
  },
  {
    id: 'case-04', slug: 'banner-colors', tone: 'peach',
    description: 'Выделяю цвета из рекламных баннеров и сравниваю палитры брендов и категорий с учётом повторяемости размещений.',
    materials: 'Рекламные материалы, цветовые палитры и сравнение категорий.',
  },
  {
    id: 'case-07', slug: 'marketing-llm', tone: 'sage',
    description: 'Сравниваю качество ответов языковых моделей на прикладных маркетинговых задачах, чтобы выбирать инструменты под рабочие сценарии.',
    materials: 'Задачи, ответы моделей и результаты их оценки.',
  },
  {
    id: 'case-12', slug: 'marketplace-analytics', tone: 'ice',
    description: 'В составе команды разработал прототип сервиса для аналитики товаров, генерации текстов и изменения фона товарных изображений.',
    materials: 'Товарные карточки, аналитика характеристик и примеры обработки изображений.',
  },
  {
    id: 'case-24', slug: 'youtube-brand-ads', tone: 'peach',
    description: 'Собираю YouTube-ролики брендов и анализирую их для обнаружения рекламы и упоминаний компаний.',
    materials: 'Видеоролики и найденные рекламные фрагменты.',
  },
  {
    id: 'case-25', slug: 'brand-mentions', tone: 'blue',
    description: 'Выделяю упоминания компаний в постах и комментариях для анализа информационного поля и обсуждений вокруг брендов.',
    materials: 'Публикации, комментарии и найденные упоминания.',
  },
  {
    id: 'case-26', slug: 'creative-trends', tone: 'sage',
    description: 'Собираю трендовые видеоролики и референсы, которые маркетинговая команда использует при разработке рекламных креативов.',
    materials: 'Подборки роликов и референсов для рекламных креативов.',
  },
  {
    id: 'case-29', slug: 'outdoor-locations', tone: 'ice',
    description: 'Прогнозирую охват адресных программ и подбираю сочетания рекламных поверхностей при заданном количестве размещений.',
    materials: 'Карта рекламных поверхностей и сравнение вариантов размещения.',
  },
].map((slot) => {
  const project = projects.find(({ id }) => id === slot.id);
  if (!project) throw new Error(`Missing source project for slot: ${slot.id}`);
  return { ...slot, title: project.title };
});

const arrow = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const caseRenderers = {
  'case-03': renderBannerCity,
  'case-04': renderPaletteFan,
  'case-07': renderLlmEditor,
  'case-12': renderMarketplace,
  'case-24': renderYoutubeMonitor,
  'case-25': renderBrandMentions,
  'case-26': renderCreativeTrends,
  'case-29': renderOutdoorLocations,
};

export function renderCaseSlots() {
  return `<section class="case-slots" id="marketing-slots" aria-labelledby="marketing-slots-title">
    <header class="case-slots-header page-width">
      <h2 id="marketing-slots-title">Реклама и маркетинг.</h2>
      <p>8 кейсов: анализ рекламы, контент и медиапланирование.</p>
      <nav aria-label="Кейсы рекламы и маркетинга"><ul class="case-slots-index">${slots.map((slot) => `<li><a href="#${slot.slug}"><span>${escapeHtml(slot.title)}</span>${arrow}</a></li>`).join('')}</ul></nav>
    </header>
    ${slots.map((slot) => caseRenderers[slot.id]?.(slot) ?? `<section class="case-slot tone-${slot.tone}" id="${slot.slug}" aria-labelledby="title-${slot.slug}">
      <div class="case-slot-inner page-width">
        <div class="case-slot-copy">
          <h3 id="title-${slot.slug}">${escapeHtml(slot.title)}</h3>
          <p>${escapeHtml(slot.description)}</p>
          <button class="button button-scene" type="button" data-case="${slot.id}">Разобрать кейс <span aria-hidden="true">+</span></button>
        </div>
        <div class="case-slot-preview">
          <h4>Место для демо</h4>
          <p>${escapeHtml(slot.materials)}</p>
        </div>
      </div>
    </section>`).join('')}
  </section>`;
}
