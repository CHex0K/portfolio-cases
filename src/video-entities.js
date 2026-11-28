import { escapeHtml } from './utils.js';
import { videoEntityRecords, entityTypes, entityBioTokens } from './data/video-entities.js';

const typeName = type => entityTypes.find(item => item.id === type).singular;
const plural = new Intl.PluralRules('ru-RU');
const entityCount = count => `${count} ${{ one: 'сущность', few: 'сущности', many: 'сущностей', other: 'сущности' }[plural.select(count)]}`;

function annotatedText(record, field) {
  let cursor = 0;
  let html = '';
  for (const span of record.spans[field]) {
    html += escapeHtml(record[field].slice(cursor, span.start));
    html += `<button type="button" class="entity-mention" data-entity-mention="${span.entityId}" data-entity-type="${span.type}" aria-pressed="false" aria-label="${escapeHtml(span.text)}, ${typeName(span.type)}">${escapeHtml(span.text)}</button>`;
    cursor = span.end;
  }
  return html + escapeHtml(record[field].slice(cursor));
}

function renderSource(record) {
  return `<div class="entities-source-field"><span class="entities-field-label">Название видео</span><h4>${annotatedText(record, 'title')}</h4></div>
    <div class="entities-source-field"><span class="entities-field-label">Описание</span><p>${annotatedText(record, 'description')}</p></div>
    <div class="entities-legend" aria-label="Типы сущностей">${entityTypes.map(type => `<span data-entity-type="${type.id}"><i aria-hidden="true"></i>${type.label}</span>`).join('')}</div>`;
}

function renderEntityList(record, filter) {
  const entities = record.entities.filter(entity => filter === 'all' || entity.type === filter);
  return `<div class="entities-filters" role="group" aria-label="Тип сущности">${[{ id: 'all', label: 'Все' }, ...entityTypes].map(type => `<button type="button" data-entity-filter="${type.id}" aria-pressed="${type.id === filter}">${type.label}</button>`).join('')}</div>
    <div class="entities-list-heading" aria-hidden="true"><span>Сущность</span><span>Тип</span><span>Уп.</span></div>
    <ul class="entities-list">${entities.map(entity => `<li><button type="button" class="entities-row" data-entity-row="${entity.id}" data-entity-type="${entity.type}" aria-pressed="false" aria-label="${escapeHtml(entity.name)}, ${typeName(entity.type)}, упоминаний: ${entity.count}"><strong>${escapeHtml(entity.name)}</strong><span class="entities-row-type">${typeName(entity.type)}</span><span class="entities-row-count">${entity.count}</span></button></li>`).join('')}</ul>`;
}

function renderBio(record) {
  return `<p class="entities-bio-help">B — начало сущности, I — продолжение, O — остальной текст.</p>
    <div class="entities-bio-table" tabindex="0" role="region" aria-label="Токены и BIO-разметка"><table><thead><tr><th>Токен</th><th>Метка</th><th>Поле</th></tr></thead><tbody>${entityBioTokens(record).map(token => `<tr data-entity-type="${token.type ?? 'none'}"><td>${escapeHtml(token.text)}</td><td><code>${token.tag}</code></td><td>${token.field === 'title' ? 'Название' : 'Описание'}</td></tr>`).join('')}</tbody></table></div>`;
}

export function renderVideoEntities(project) {
  const record = videoEntityRecords[0];
  return `<section class="chapter case-slot entity-extraction" id="${project.slug}" data-case-slot="${project.id}" aria-labelledby="title-${project.slug}">
    <div class="entities-world page-width">
      <div class="entities-case-copy"><span class="entities-eyebrow">NLP / Rutube</span><h3 id="title-${project.slug}">Сущности <br />в описаниях видео.</h3><p>Люди, организации и места из названий и описаний роликов — в структурированном виде для поиска и рекомендаций.</p><button type="button" class="button button-scene" data-case="${project.id}">Разобрать кейс <span aria-hidden="true">+</span></button></div>
      <div class="entities-desk"><div class="entities-app">
        <header class="entities-app-header"><span class="entities-platform">RUTUBE</span><span>Метаданные видео</span></header>
        <div class="entities-video-picker" role="group" aria-label="Выберите видео">${videoEntityRecords.map(item => `<button type="button" data-entity-record="${item.id}" aria-label="${item.label}" aria-pressed="${item.id === record.id}"><strong><span class="entities-record-full">${item.label}</span><span class="entities-record-short">${item.compactLabel}</span></strong><span>${entityCount(item.entities.length)}</span></button>`).join('')}</div>
        <div class="entities-workspace">
          <div class="entities-source" data-entities-source data-lenis-prevent>${renderSource(record)}</div>
          <div class="entities-results">
            <div class="entities-result-tabs" role="tablist" aria-label="Результат извлечения"><button type="button" id="entities-tab-list" role="tab" aria-controls="entities-result-panel" aria-selected="true" tabindex="0" data-entity-view="list">Сущности <span data-entities-count>${record.entities.length}</span></button><button type="button" id="entities-tab-bio" role="tab" aria-controls="entities-result-panel" aria-selected="false" tabindex="-1" data-entity-view="bio">BIO-разметка</button></div>
            <div class="entities-result-panel" id="entities-result-panel" role="tabpanel" aria-labelledby="entities-tab-list" data-entities-result data-lenis-prevent>${renderEntityList(record, 'all')}</div>
          </div>
        </div>
        <footer class="entities-app-footer"><span data-entities-summary>${entityCount(record.entities.length)} / ${record.mentionCount} упоминаний</span><span>Название и описание</span></footer>
      </div></div>
    </div>
    <p class="visually-hidden" role="status" aria-live="polite" data-entities-status></p>
  </section>`;
}

export function initVideoEntities() {
  const root = document.querySelector('.entity-extraction');
  if (!root) return;
  const source = root.querySelector('[data-entities-source]');
  const result = root.querySelector('[data-entities-result]');
  const status = root.querySelector('[data-entities-status]');
  let record = videoEntityRecords[0];
  let filter = 'all';
  let view = 'list';
  let selected = null;

  function paintSelection() {
    root.querySelectorAll('[data-entity-mention], [data-entity-row]').forEach(button => {
      const id = button.dataset.entityMention ?? button.dataset.entityRow;
      button.setAttribute('aria-pressed', String(id === selected));
    });
  }

  function showResults(focusKey = null) {
    result.innerHTML = view === 'list' ? renderEntityList(record, filter) : renderBio(record);
    result.scrollTop = 0;
    result.setAttribute('aria-labelledby', view === 'list' ? 'entities-tab-list' : 'entities-tab-bio');
    root.querySelectorAll('[data-entity-view]').forEach(button => {
      const active = button.dataset.entityView === view;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    });
    paintSelection();
    if (focusKey) root.querySelector(focusKey)?.focus({ preventScroll: true });
  }

  function chooseEntity(id) {
    const entity = record.entities.find(item => item.id === id);
    if (!entity) return;
    selected = selected === id ? null : id;
    if (selected && view === 'list' && filter !== 'all' && filter !== entity.type) {
      filter = 'all';
      showResults();
    }
    paintSelection();
    status.textContent = selected ? `${entity.name}. ${typeName(entity.type)}. Упоминаний: ${entity.count}. Фрагменты выделены в названии и описании.` : 'Выделение снято.';
  }

  function chooseRecord(id) {
    const next = videoEntityRecords.find(item => item.id === id);
    if (!next) return;
    record = next;
    selected = null;
    source.innerHTML = renderSource(record);
    source.scrollTop = 0;
    root.querySelectorAll('[data-entity-record]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.entityRecord === id)));
    root.querySelector('[data-entities-count]').textContent = record.entities.length;
    root.querySelector('[data-entities-summary]').textContent = `${entityCount(record.entities.length)} / ${record.mentionCount} упоминаний`;
    showResults();
    status.textContent = `${record.label}. ${entityCount(record.entities.length)}, ${record.mentionCount} упоминаний.`;
  }

  root.addEventListener('click', event => {
    const video = event.target.closest('[data-entity-record]');
    if (video) chooseRecord(video.dataset.entityRecord);
    const tab = event.target.closest('[data-entity-view]');
    if (tab) { view = tab.dataset.entityView; showResults(); }
    const category = event.target.closest('[data-entity-filter]');
    if (category) {
      filter = category.dataset.entityFilter;
      selected = null;
      showResults(`[data-entity-filter="${filter}"]`);
      status.textContent = `Показано сущностей: ${record.entities.filter(item => filter === 'all' || item.type === filter).length}.`;
    }
    const entity = event.target.closest('[data-entity-row], [data-entity-mention]');
    if (entity) chooseEntity(entity.dataset.entityRow ?? entity.dataset.entityMention);
  });

  root.addEventListener('keydown', event => {
    const tab = event.target.closest('[data-entity-view]');
    if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    view = ['ArrowRight', 'End'].includes(event.key) ? 'bio' : 'list';
    showResults(`[data-entity-view="${view}"]`);
  });
}
