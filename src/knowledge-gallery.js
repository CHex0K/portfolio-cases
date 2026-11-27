import './knowledge-gallery.css';
import knowledgeDocuments from './data/knowledge-documents.json';
import { escapeHtml } from './utils.js';

const screens = [
  {
    id: 'library', image: '/images/knowledge-product-library.webp', label: 'Архив', detail: 'Материалы команды', title: 'Библиотека документов', description: 'Документы с фильтрами по коллекции и году.',
    note: { title: 'Материалы компании', text: 'В компании накоплены сотни документов и презентаций. Исследования, отчёты и инструкции хранятся в разных файлах и коллекциях.', highlight: 'сотни документов и презентаций', detail: 'Документы · презентации · отчёты' },
  },
  {
    id: 'document', image: '/images/knowledge-product-document.webp', label: 'Фрагмент', detail: 'Найденный источник', title: 'Просмотр документа', description: 'Документ, извлечённый фрагмент и сведения об источнике.',
    note: { title: 'Сложные слайды', text: 'Слайды могут содержать сложные схемы, таблицы и графики. Система распознаёт их и переводит содержимое в простой текст.', highlight: 'переводит содержимое в простой текст', detail: 'Схемы · таблицы · графики' },
  },
  {
    id: 'search', image: '/images/knowledge-product-search.webp', label: 'Ответ', detail: 'С цитатами', title: 'Результаты поиска', description: 'Ответ на вопрос со ссылками на найденные документы.',
    note: { title: 'Ответ на вопрос', text: 'Вопрос можно задать в свободной форме. Система сформулирует ответ по материалам компании и покажет источники.', highlight: 'в свободной форме', sources: ['ttech', 'sber'] },
  },
];
const source = (screen, size = '') => size ? screen.image.replace('.webp', `-${size}.webp`) : screen.image;
const sourceSet = screen => `${source(screen, 640)} 640w, ${source(screen, 1440)} 1440w, ${source(screen)} 2560w`;

function renderExplanation(screen, index) {
  const { note } = screen;
  const text = escapeHtml(note.text).replace(escapeHtml(note.highlight), `<mark>${escapeHtml(note.highlight)}</mark>`);
  const references = note.sources?.map((id, position) => {
    const document = knowledgeDocuments.find(item => item.id === id);
    return `<li><span>[${position + 1}]</span><span>${escapeHtml(document.publisher)}<small>${escapeHtml(document.page)} · ${escapeHtml(document.slideTitle)}</small></span></li>`;
  }).join('');
  return `<div class="archive-paper-note" data-knowledge-note="${index}" data-active="${index === 0}" aria-hidden="${index !== 0}">
    <div class="archive-paper-source"><h3>${escapeHtml(note.title)}</h3><span>0${index + 1} / 03</span></div>
    <p>${text}</p>
    ${references ? `<div class="archive-paper-citation archive-paper-references"><span>Источники в демо</span><ul>${references}</ul></div>` : `<div class="archive-paper-citation"><span>${escapeHtml(note.detail)}</span></div>`}
  </div>`;
}

export function renderKnowledgeGallery() {
  const first = screens[0];
  return `<section class="knowledge-gallery" id="demo-knowledge" data-archive-phase="0" aria-label="Живой архив: от документов к ответу">
    <h3 class="visually-hidden" id="knowledge-screen-title">${first.title}</h3>
    <div class="archive-scene knowledge-screen-panel" id="knowledge-screen-panel" role="tabpanel" aria-labelledby="knowledge-screen-tab-0">
      <img class="archive-folio" src="/images/knowledge-folio.webp" alt="" aria-hidden="true" width="1614" height="975" loading="lazy" />
      <img class="archive-folio-clip" src="/images/knowledge-clip.webp" alt="" aria-hidden="true" width="1821" height="864" loading="lazy" />
      <div class="knowledge-screen-viewport">
        <button type="button" class="knowledge-screenshot" data-enlarge-knowledge aria-label="Увеличить: ${first.title}"><picture><source id="knowledge-mobile-source" media="(max-width: 900px)" srcset="/images/knowledge-product-${first.id}-mobile.webp" /><img id="knowledge-main-screen" src="${source(first, 1440)}" srcset="${sourceSet(first)}" sizes="(max-width:1100px) 90vw, 65vw" alt="Макет продукта «Контекст»: ${first.description}" width="1280" height="760" loading="eager" decoding="sync" /></picture></button>
      </div>
      <article class="archive-evidence-sheet" aria-label="Архив: пояснение работы системы">
        <img class="archive-paper-material" src="/images/knowledge-source-paper.webp" alt="" aria-hidden="true" width="1134" height="1387" loading="lazy" />
        <div class="archive-paper-content">${screens.map(renderExplanation).join('')}</div>
      </article>
    </div>
    <div class="knowledge-gallery-footer">
      <div class="knowledge-gallery-tabs" role="tablist" aria-label="Путь от архива к ответу">${screens.map((screen, index) => `<button type="button" id="knowledge-screen-tab-${index}" role="tab" aria-controls="knowledge-screen-panel" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}" data-knowledge-screen="${index}"><span>${screen.label}</span><small>${screen.detail}</small></button>`).join('')}</div>
      <div class="knowledge-gallery-actions"><button class="knowledge-zoom-action" type="button" data-enlarge-knowledge>Увеличить экран</button><a href="/mockups/knowledge/index.html#search" target="_blank" rel="noopener noreferrer">Открыть макет</a></div>
      <p class="knowledge-gallery-note">Концепт интерфейса · демонстрационные материалы</p>
    </div>
    <dialog class="knowledge-zoom-dialog" id="knowledge-zoom-dialog" aria-labelledby="knowledge-zoom-title" data-lenis-prevent>
      <div class="knowledge-zoom-header"><h3 id="knowledge-zoom-title">${first.title}</h3><button type="button" id="knowledge-zoom-close">Закрыть</button></div>
      <div class="knowledge-zoom-viewport" tabindex="0" aria-label="Увеличенный скриншот: можно прокручивать изображение"><img id="knowledge-zoom-image" src="${source(first, 640)}" loading="lazy" width="2560" height="1520" alt="${first.description}" /></div>
      <div class="knowledge-zoom-navigation"><button type="button" data-knowledge-step="-1">Предыдущий экран</button><span id="knowledge-zoom-count" aria-live="polite">1 из 3</span><button type="button" data-knowledge-step="1">Следующий экран</button></div>
    </dialog>
  </section>`;
}
export function initKnowledgeGallery(motion) {
  const gallery = document.querySelector('#demo-knowledge');
  if (!gallery) return;
  const dialog = gallery.querySelector('#knowledge-zoom-dialog');
  const mainImage = gallery.querySelector('#knowledge-main-screen');
  const zoomImage = gallery.querySelector('#knowledge-zoom-image');
  const chapter = gallery.closest('.chapter');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 0;
  let returnFocus = null;
  let manualScrollPosition = null;
  let scrollFrame = 0;
  let inView = false;

  function positionScreenshot() {
    const scroller = gallery.querySelector('.knowledge-screenshot');
    // Small screens start the answer below the mock product's navigation.
    scroller.scrollTop = innerWidth <= 900 && selected === 2 ? Math.round(scroller.clientWidth * .52) : 0;
  }

  function activate(index, focus = false, fromScroll = false) {
    const next = (index + screens.length) % screens.length;
    if (!fromScroll) manualScrollPosition = window.scrollY;
    const changed = next !== selected;
    selected = next;
    const screen = screens[selected];
    gallery.dataset.archivePhase = selected;
    gallery.querySelector('#knowledge-mobile-source').srcset = `/images/knowledge-product-${screen.id}-mobile.webp`;
    mainImage.srcset = sourceSet(screen);
    mainImage.src = source(screen, 1440);
    requestAnimationFrame(positionScreenshot);
    mainImage.alt = `Макет продукта «Контекст»: ${screen.description}`;
    gallery.querySelector('#knowledge-screen-title').textContent = screen.title;
    gallery.querySelector('.archive-evidence-sheet').setAttribute('aria-label', `${screen.label}: пояснение работы системы`);
    gallery.querySelectorAll('[data-knowledge-note]').forEach(note => {
      const active = Number(note.dataset.knowledgeNote) === selected;
      note.dataset.active = String(active);
      note.setAttribute('aria-hidden', String(!active));
    });
    gallery.querySelector('.knowledge-screenshot').setAttribute('aria-label', `Увеличить: ${screen.title}`);
    gallery.querySelector('#knowledge-screen-panel').setAttribute('aria-labelledby', `knowledge-screen-tab-${selected}`);
    gallery.querySelectorAll('[data-knowledge-screen]').forEach((button, index) => {
      button.setAttribute('aria-selected', index === selected);
      button.tabIndex = index === selected ? 0 : -1;
      if (focus && index === selected) button.focus({ preventScroll: true });
    });
    if (changed && !reducedMotion.matches) {
      mainImage.getAnimations().forEach(animation => animation.cancel());
      mainImage.animate([{ opacity: .45 }, { opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    }
    if (dialog.open) {
      zoomImage.src = source(screen);
      zoomImage.alt = screen.description;
      gallery.querySelector('#knowledge-zoom-title').textContent = screen.title;
      gallery.querySelector('#knowledge-zoom-count').textContent = `${selected + 1} из ${screens.length}`;
      gallery.querySelector('.knowledge-zoom-viewport').scrollTo(0, 0);
    }
  }
  function open() {
    if (dialog.open) return;
    returnFocus = document.activeElement;
    const screen = screens[selected];
    zoomImage.src = source(screen);
    zoomImage.alt = screen.description;
    gallery.querySelector('#knowledge-zoom-title').textContent = screen.title;
    gallery.querySelector('#knowledge-zoom-count').textContent = `${selected + 1} из ${screens.length}`;
    motion?.stop();
    dialog.showModal();
    document.documentElement.classList.add('dialog-open');
    gallery.querySelector('.knowledge-zoom-viewport').scrollTo(0, 0);
  }
  gallery.addEventListener('click', event => {
    const tab = event.target.closest('[data-knowledge-screen]');
    if (tab) activate(Number(tab.dataset.knowledgeScreen));
    if (event.target.closest('[data-enlarge-knowledge]')) open();
    const step = event.target.closest('[data-knowledge-step]');
    if (step) activate(selected + Number(step.dataset.knowledgeStep));
  });
  gallery.querySelector('.knowledge-gallery-tabs').addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    activate(event.key === 'Home' ? 0 : event.key === 'End' ? screens.length - 1 : selected + (event.key === 'ArrowRight' ? 1 : -1), true);
  });
  gallery.querySelector('#knowledge-zoom-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (!document.querySelector('dialog[open]')) { document.documentElement.classList.remove('dialog-open'); motion?.start(); }
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  });

  function updateScroll() {
    scrollFrame = 0;
    if (!inView || !chapter.classList.contains('archive-scroll') || document.querySelector('dialog[open]')) return;
    const bounds = chapter.getBoundingClientRect();
    const travel = Math.max(1, bounds.height - innerHeight);
    const progress = Math.max(0, Math.min(1, -bounds.top / travel));
    gallery.style.setProperty('--archive-drift', `${(progress - .5) * 24}px`);
    // A manual choice survives focus/layout movement until the visitor scrolls again.
    if (manualScrollPosition !== null && Math.abs(window.scrollY - manualScrollPosition) < 36) return;
    manualScrollPosition = null;
    const phase = Math.min(2, Math.floor(progress * 3));
    if (phase !== selected) activate(phase, false, true);
  }
  function scheduleScroll() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }
  function configureScroll() {
    const sheet = gallery.querySelector('.archive-evidence-sheet');
    if (innerWidth >= 1101) {
      const sceneTop = gallery.querySelector('.archive-scene').getBoundingClientRect().top;
      const copyBottom = chapter.querySelector('.chapter-copy').getBoundingClientRect().bottom;
      gallery.style.setProperty('--archive-sheet-clearance', `${Math.max(0, copyBottom - sceneTop + 24)}px`);
      const baseHeight = gallery.offsetHeight - (parseFloat(getComputedStyle(gallery).paddingBottom) || 0);
      gallery.style.setProperty('--archive-overhang', `${Math.max(0, sheet.offsetTop + sheet.offsetHeight - baseHeight + 42)}px`);
    } else {
      gallery.style.removeProperty('--archive-sheet-clearance');
      gallery.style.removeProperty('--archive-overhang');
    }
    const visualHeight = Math.max(gallery.offsetHeight, sheet.offsetTop + sheet.offsetHeight);
    const frameHeight = Math.max(visualHeight, chapter.querySelector('.chapter-copy').offsetHeight) + 48;
    const canFit = frameHeight <= innerHeight - 80;
    chapter.classList.toggle('archive-scroll', !document.documentElement.classList.contains('case-paging') && innerWidth >= 1101 && innerHeight >= 720 && !reducedMotion.matches && canFit);
    if (!chapter.classList.contains('archive-scroll')) gallery.style.removeProperty('--archive-drift');
    scheduleScroll();
  }
  new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
    if (inView) scheduleScroll();
  }, { rootMargin: '100px 0px' }).observe(chapter);
  window.addEventListener('scroll', scheduleScroll, { passive: true });
  window.addEventListener('resize', configureScroll, { passive: true });
  document.addEventListener('portfolio:pagingchange', configureScroll);
  reducedMotion.addEventListener('change', configureScroll);
  mainImage.addEventListener('load', () => { positionScreenshot(); configureScroll(); });
  document.fonts.ready.then(configureScroll);
  configureScroll();
}
