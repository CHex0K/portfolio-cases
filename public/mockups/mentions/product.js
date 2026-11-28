import { brandMentions, mentionText, mentionsForView } from './data.js';

const escape = text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const root = document.querySelector('#workspace');
const isCommentView = location.hash.startsWith('#comments');
let view = isCommentView ? 'comments' : 'all';
let selected = new URLSearchParams(location.hash.split('?')[1]).get('id') || (isCommentView ? 'm4' : null);

window.addEventListener('hashchange', () => {
  view = location.hash.startsWith('#comments') ? 'comments' : 'all';
  selected = new URLSearchParams(location.hash.split('?')[1]).get('id') || (view === 'comments' ? 'm4' : null);
  render();
});

function marked(record) {
  return `${escape(record.before)}<mark>${escape(record.match)}</mark>${escape(record.after)}`;
}

function platformIcon(platform) {
  return `<span class="platform-icon ${platform === 'Telegram' ? 'is-tg' : 'is-vk'}">${platform === 'Telegram' ? 'tg' : 'vk'}</span>`;
}

function render() {
  const records = mentionsForView(view);
  const context = brandMentions.find(record => record.id === selected && record.kind === 'comment') || brandMentions[3];
  root.innerHTML = `<header class="app-header"><span class="app-logo" aria-hidden="true">м<span></span></span><strong>Мониторинг</strong><span class="app-breadcrumb">/</span><span>Упоминания</span><div class="workspace-user"><span>Команда аналитики</span><b>АЗ</b></div></header>
    <main class="app-main">
      <div class="workspace-heading"><div><h1>Упоминания компаний</h1><p>Публикации и обсуждения из социальных сетей</p></div></div>
      <div class="table-toolbar"><div class="view-switch" aria-label="Тип источника"><button type="button" data-view="all" aria-pressed="${view === 'all'}">Все упоминания <span>${brandMentions.length}</span></button><button type="button" data-view="comments" aria-pressed="${view === 'comments'}">Из комментариев <span>${brandMentions.filter(record => record.kind === 'comment').length}</span></button></div><span class="source-summary"><i></i> Telegram <i></i> VK</span></div>
      <table class="mentions-table"><caption class="sr-only">Источник и текст найденного упоминания</caption><colgroup><col class="source-column" /><col /><col class="brand-column" /><col class="type-column" /></colgroup><thead><tr><th>Источник</th><th>Упоминание</th><th>Компания</th><th>Где найдено</th></tr></thead><tbody>${records.map(record => `<tr data-record="${record.id}"${selected === record.id ? ' class="is-selected"' : ''}><td><button type="button" class="source-button" data-select="${record.id}" aria-label="${escape(record.source)}, ${record.kind === 'comment' ? 'комментарий' : 'пост'}">${platformIcon(record.platform)}<span><strong>${escape(record.source)}</strong><small>${record.platform} · ${record.time}</small></span></button></td><td class="mention-cell"><span class="mobile-kind">${record.kind === 'comment' ? 'Комментарий' : 'Публикация'}</span><p>${marked(record)}</p>${record.kind === 'comment' ? `<small class="comment-author">${escape(record.author)}</small>` : ''}</td><td class="brand-cell"><span class="brand-tag">${escape(record.brand)}</span></td><td class="type-cell"><span class="kind-label ${record.kind === 'comment' ? 'is-comment' : ''}">${record.kind === 'comment' ? 'Комментарий' : 'Пост'}</span></td></tr>`).join('')}</tbody></table>
      ${view === 'comments' ? `<section class="comment-context" data-comment-context="${context.id}" aria-label="Контекст найденного комментария"><div><span class="context-label">Исходный пост · ${escape(context.source)}</span><p>${escape(context.parent)}</p><span class="context-note">Название компании в посте не встречается</span></div><div class="context-detected"><span class="context-label">Комментарий · ${escape(context.author)}</span><p>${marked(context)}</p><span class="context-note">Найдена компания: <strong>${escape(context.brand)}</strong></span></div></section>` : ''}
      <footer class="table-footer"><span>${records.length} ${view === 'comments' ? 'комментария' : 'упоминаний'} · ${new Set(records.map(record => record.brand)).size} компании</span><span>Источник и контекст сохранены</span></footer>
    </main>`;
  document.title = `Мониторинг · ${view === 'comments' ? 'Комментарии' : 'Упоминания компаний'}`;
}

root.addEventListener('click', event => {
  const tab = event.target.closest('[data-view]');
  const row = event.target.closest('[data-select]');
  if (tab) view = tab.dataset.view;
  else if (row && brandMentions.some(record => record.id === row.dataset.select)) {
    selected = row.dataset.select;
    if (brandMentions.find(record => record.id === selected).kind === 'comment') view = 'comments';
  } else return;
  const top = scrollY;
  history.replaceState(null, '', view === 'comments' ? `#comments?id=${selected}` : '#all');
  render();
  window.scrollTo({ top, behavior: 'instant' });
});
render();
