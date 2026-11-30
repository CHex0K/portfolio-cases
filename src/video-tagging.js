import { escapeHtml } from './utils.js';
import { taggingCategories, taggingClasses, taggingCues, taggingSegments, taggingCueAtTime, taggingCategoryIds, taggingVideo } from './data/video-tagging.js';

const timestamp = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
const interval = (start, end) => `${timestamp(start)}–${timestamp(end)}`;
const categoryById = new Map(taggingCategories.map(category => [category.id, category]));
const segmentById = new Map(taggingSegments.map(segment => [segment.id, segment]));
const classById = new Map(taggingClasses.map(item => [item.id, item]));
const classPlural = new Intl.PluralRules('ru');
const classCount = count => `${count} ${{ one: 'класс', few: 'класса', many: 'классов', other: 'класса' }[classPlural.select(count)]}`;
const categoryCues = id => taggingCues.filter(cue => taggingCategoryIds(cue).includes(id));
const sceneRegions = [
  { points: '0,0 387,0 248,941 0,941', x: 0, width: 387 },
  { points: '387,0 714,0 604,941 248,941', x: 248, width: 466 },
  { points: '714,0 1054,0 936,941 604,941', x: 604, width: 450 },
  { points: '1054,0 1394,0 1265,941 936,941', x: 936, width: 458 },
  { points: '1394,0 1672,0 1672,941 1265,941', x: 1265, width: 407 },
];

function renderBackdrop() {
  return `<svg class="tagging-scene" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>${sceneRegions.map((region, index) => `<clipPath id="tagging-region-${index}"><polygon points="${region.points}" /></clipPath>`).join('')}</defs>${taggingCategories.map((category, index) => `<image href="/media/video-tagging/mrbeast/${category.background}.webp" x="${sceneRegions[index].x}" y="0" width="${sceneRegions[index].width}" height="941" preserveAspectRatio="xMidYMid slice" clip-path="url(#tagging-region-${index})" />`).join('')}</svg>`;
}

function renderEvidence(segment) {
  const category = categoryById.get(segment.category);
  const thumbnail = category
    ? `<img src="${segment.image}" alt="" width="640" height="360" decoding="async" />`
    : '<span class="tagging-unclassified-frame" aria-hidden="true">—</span>';
  const classes = segment.classes.map(id => classById.get(id));
  return `${thumbnail}<div class="tagging-evidence-copy"><div class="tagging-evidence-heading"><span>${interval(segment.start, segment.end)}</span><strong>${escapeHtml(segment.title)}</strong></div><p>${escapeHtml(segment.evidence)}</p>${classes.length ? `<ul class="tagging-evidence-classes" aria-label="Классы фрагмента">${classes.map(item => `<li data-tagging-evidence-class="${item.id}" style="--category-color:${item.color}">${item.label}</li>`).join('')}</ul>` : ''}</div><span class="tagging-evidence-category" style="--category-color:${category?.color ?? '#a3adba'}">${category?.label ?? 'Без класса'}</span>`;
}

function renderTimeline() {
  const ticks = [0, 300, 600, 900, 1200, taggingVideo.duration];
  return `<div class="tagging-timeline" aria-label="Сегменты на временной шкале"><div class="tagging-timeline-heading"><h4>Сегменты видео</h4><div class="tagging-zoom-controls" role="group" aria-label="Масштаб временной шкалы"><button type="button" data-tagging-zoom="-1" aria-label="Уменьшить масштаб" disabled>−</button><output data-tagging-zoom-level aria-label="Текущий масштаб">1×</output><button type="button" data-tagging-zoom="1" aria-label="Увеличить масштаб">+</button></div><output data-tagging-time>00:00 / ${timestamp(taggingVideo.duration)}</output></div><div class="tagging-timeline-scroll" data-tagging-scroll data-lenis-prevent><div class="tagging-timeline-content" data-tagging-timeline-content><div class="tagging-ruler" aria-hidden="true">${ticks.map((time, index) => `<span style="left:${time / taggingVideo.duration * 100}%;${index === 0 ? 'transform:none' : index === ticks.length - 1 ? 'transform:translateX(-100%)' : ''}">${timestamp(time)}</span>`).join('')}</div><input class="tagging-scrubber" data-tagging-scrubber type="range" min="0" max="${taggingVideo.duration}" step="0.1" value="0" aria-label="Позиция в видео" aria-valuetext="00:00 из ${timestamp(taggingVideo.duration)}" /><div class="tagging-track-plot" data-tagging-plot style="--playhead:0%"><div class="tagging-track">${taggingSegments.map(segment => {
    const category = categoryById.get(segment.category);
    return `<button type="button" class="tagging-cue${category ? '' : ' tagging-unclassified'}" data-tagging-cue="${segment.id}" aria-pressed="${segment.id === taggingSegments[0].id}" aria-label="${interval(segment.start, segment.end)}: ${escapeHtml(segment.title)}, ${category?.label ?? 'без класса'}" title="${interval(segment.start, segment.end)}: ${category?.label ?? 'Без класса'} — ${escapeHtml(segment.title)}" style="--category-color:${category?.color ?? '#56616f'};left:${segment.start / taggingVideo.duration * 100}%;width:${(segment.end - segment.start) / taggingVideo.duration * 100}%"><span>${segment.label}</span></button>`;
  }).join('')}</div><span class="tagging-playhead" aria-hidden="true"></span></div></div></div><div class="tagging-timeline-key"><i aria-hidden="true"></i>Без класса</div></div>`;
}

function renderClassTree() {
  const initialClasses = new Set(taggingSegments[0].classes);
  const initialCategories = new Set(taggingCategoryIds(taggingSegments[0]));
  return `<aside class="tagging-tree" data-lenis-prevent aria-labelledby="tagging-tree-title"><div class="tagging-tree-heading"><h4 id="tagging-tree-title">Дерево классов</h4><span>${classCount(taggingClasses.length)}</span></div><div class="tagging-tree-root"><span aria-hidden="true"></span>Видеоконтент</div><ul class="tagging-branches">${taggingCategories.map(category => `<li class="tagging-branch" data-tagging-branch="${category.id}" data-active="${initialCategories.has(category.id)}" style="--category-color:${category.color}"><button class="tagging-category-node" data-tagging-category="${category.id}" type="button" aria-pressed="${initialCategories.has(category.id)}"><span aria-hidden="true"></span>${category.label}<small>${categoryCues(category.id).length} фрагм.</small></button><ul><li class="tagging-parent-node">${category.parent}<ul class="tagging-leaf-grid">${category.classes.map(item => {
    const count = taggingCues.filter(cue => cue.classes.includes(item.id)).length;
    return `<li><button class="tagging-leaf-node" data-tagging-class="${item.id}" type="button" aria-pressed="${initialClasses.has(item.id)}" aria-label="${item.label}: ${count} фрагм., перейти к первому" title="${item.label}: ${count} фрагм."><span class="tagging-leaf-label">${item.label}</span><small>${count}</small><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 8 3 3 5-6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button></li>`;
  }).join('')}</ul></li></ul></li>`).join('')}</ul></aside>`;
}

export function renderVideoTagging(project) {
  const firstCategory = categoryById.get(taggingSegments[0].category);
  return `<section class="chapter case-slot video-tagging" id="${project.slug}" data-case-slot="${project.id}" aria-labelledby="title-${project.slug}" data-active-category="${firstCategory.id}">
    ${renderBackdrop()}
    <div class="tagging-mobile-scenes" aria-hidden="true">${taggingCategories.map(category => `<div style="--category-color:${category.color}"><img src="/media/video-tagging/mrbeast/${category.background}.webp" alt="" width="640" height="360" loading="lazy" decoding="async" /></div>`).join('')}</div>
    <svg class="tagging-color-zones" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${taggingCategories.map((category, index) => `<polygon data-tagging-zone="${category.id}" points="${sceneRegions[index].points}" fill="${category.color}" />`).join('')}</svg>
    <div class="tagging-world page-width">
      <div class="tagging-case-copy"><span class="tagging-eyebrow">Классификация / Rutube</span><h3 id="title-${project.slug}">Категории<br />видео.</h3><p>Разметка по содержанию ролика с временными привязками и иерархией тегов.</p><button class="button button-scene" type="button" data-case="${project.id}">Разобрать кейс <span aria-hidden="true">+</span></button></div>
      <div class="tagging-app" aria-label="Тематическая разметка видеоконтента">
        <header class="tagging-app-header"><img src="/images/rutube-wordmark.svg" alt="RUTUBE" width="148" height="28" /><span>Тегирование видео</span></header>
        <div class="tagging-workspace"><div class="tagging-player-column"><div class="tagging-video-stage"><video data-tagging-video controls playsinline preload="metadata" poster="${taggingVideo.poster}" aria-label="${taggingVideo.title}"><source src="${taggingVideo.src}" type="video/mp4" /></video><span class="tagging-current-class" data-tagging-current-class style="--category-color:${firstCategory.color}">${firstCategory.label} / ${classCount(taggingSegments[0].classes.length)}</span></div>
          ${renderTimeline()}
          <div class="tagging-evidence" data-tagging-evidence>${renderEvidence(taggingSegments[0])}</div>
          <p class="tagging-video-error" data-tagging-error hidden>Видео не загрузилось. Обновите страницу и попробуйте ещё раз.</p>
        </div>${renderClassTree()}</div>
      </div>
    </div>
    <p class="tagging-final-class">Итоговый класс ролика: <strong>${taggingVideo.overallClass}</strong></p>
    <p class="visually-hidden" role="status" aria-live="polite" data-tagging-status></p>
  </section>`;
}

export function initVideoTagging() {
  const root = document.querySelector('.video-tagging');
  if (!root) return;
  const video = root.querySelector('[data-tagging-video]');
  const scrubber = root.querySelector('[data-tagging-scrubber]');
  const evidence = root.querySelector('[data-tagging-evidence]');
  const plot = root.querySelector('[data-tagging-plot]');
  const scroll = root.querySelector('[data-tagging-scroll]');
  const content = root.querySelector('[data-tagging-timeline-content]');
  const currentClass = root.querySelector('[data-tagging-current-class]');
  const zoomLevels = [1, 2, 4, 8];
  let zoomIndex = 0;
  let currentSegment = null;
  let pendingSeek = null;

  function keepPlayheadVisible(time) {
    if (!zoomIndex) return;
    const x = time / taggingVideo.duration * plot.clientWidth;
    if (x < scroll.scrollLeft + 12 || x > scroll.scrollLeft + scroll.clientWidth - 12) {
      scroll.scrollLeft = Math.max(0, x - scroll.clientWidth * .35);
    }
  }

  function update(time, announce = false) {
    const clamped = Math.max(0, Math.min(Number.isFinite(time) ? time : 0, taggingVideo.duration));
    const segment = taggingCueAtTime(clamped);
    const category = categoryById.get(segment.category);
    const activeClasses = new Set(segment.classes);
    const activeCategories = new Set(taggingCategoryIds(segment));
    scrubber.value = clamped;
    scrubber.setAttribute('aria-valuetext', `${timestamp(clamped)} из ${timestamp(taggingVideo.duration)}`);
    plot.style.setProperty('--playhead', `${clamped / taggingVideo.duration * 100}%`);
    root.querySelector('[data-tagging-time]').textContent = `${timestamp(clamped)} / ${timestamp(taggingVideo.duration)}`;
    if (currentSegment !== segment.id) {
      currentSegment = segment.id;
      evidence.innerHTML = renderEvidence(segment);
      root.dataset.activeCategory = category?.id ?? 'unclassified';
      root.dataset.activeCategories = [...activeCategories].join(' ');
      currentClass.style.setProperty('--category-color', category?.color ?? '#a3adba');
      currentClass.textContent = category ? `${category.label} / ${classCount(activeClasses.size)}` : 'Без класса';
      root.querySelectorAll('[data-tagging-cue]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.taggingCue === segment.id)));
      root.querySelectorAll('[data-tagging-category]').forEach(button => button.setAttribute('aria-pressed', String(activeCategories.has(button.dataset.taggingCategory))));
      root.querySelectorAll('[data-tagging-class]').forEach(button => button.setAttribute('aria-pressed', String(activeClasses.has(button.dataset.taggingClass))));
      root.querySelectorAll('[data-tagging-branch]').forEach(branch => { branch.dataset.active = String(activeCategories.has(branch.dataset.taggingBranch)); });
      root.querySelectorAll('[data-tagging-zone]').forEach(zone => { zone.dataset.active = String(activeCategories.has(zone.dataset.taggingZone)); });
    }
    keepPlayheadVisible(clamped);
    if (announce) root.querySelector('[data-tagging-status]').textContent = `${interval(segment.start, segment.end)}. ${segment.title}. ${category ? segment.classes.map(id => classById.get(id).label).join(', ') : 'Класс не назначен'}.`;
  }

  function seek(time) {
    const target = Math.max(0, Math.min(time, taggingVideo.duration));
    if (video.readyState >= 1) video.currentTime = target;
    else { pendingSeek = target; video.load(); }
    update(target, true);
  }

  root.addEventListener('click', event => {
    const cueButton = event.target.closest('[data-tagging-cue]');
    if (cueButton) seek(segmentById.get(cueButton.dataset.taggingCue).start + 0.05);
    const categoryButton = event.target.closest('[data-tagging-category]');
    if (categoryButton) seek(categoryCues(categoryButton.dataset.taggingCategory)[0].start + 0.05);
    const classButton = event.target.closest('[data-tagging-class]');
    if (classButton) seek(taggingCues.find(cue => cue.classes.includes(classButton.dataset.taggingClass)).start + 0.05);
    const zoomButton = event.target.closest('[data-tagging-zoom]');
    if (zoomButton) {
      zoomIndex = Math.max(0, Math.min(zoomLevels.length - 1, zoomIndex + Number(zoomButton.dataset.taggingZoom)));
      content.style.width = `${zoomLevels[zoomIndex] * 100}%`;
      root.querySelector('[data-tagging-zoom-level]').textContent = `${zoomLevels[zoomIndex]}×`;
      root.querySelector('[data-tagging-zoom="-1"]').disabled = zoomIndex === 0;
      root.querySelector('[data-tagging-zoom="1"]').disabled = zoomIndex === zoomLevels.length - 1;
      keepPlayheadVisible(video.currentTime);
    }
  });
  scrubber.addEventListener('input', () => seek(Number(scrubber.value)));
  video.addEventListener('loadedmetadata', () => {
    if (pendingSeek !== null) { video.currentTime = pendingSeek; pendingSeek = null; }
    update(video.currentTime);
  });
  video.addEventListener('timeupdate', () => update(video.currentTime));
  video.addEventListener('seeked', () => update(video.currentTime));
  video.addEventListener('error', () => { root.querySelector('[data-tagging-error]').hidden = false; });
  video.volume = 0.05;
  new ResizeObserver(() => keepPlayheadVisible(video.currentTime)).observe(plot);
  new IntersectionObserver(entries => { if (!entries[0].isIntersecting) video.pause(); }, { threshold: 0.05 }).observe(root);
  document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); });
  update(0);
}
