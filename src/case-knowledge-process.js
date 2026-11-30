import documents from './data/knowledge-documents.json';
import { escapeHtml } from './utils.js';
import { renderProcessConnector as connector, renderProcessIcon, renderProcessHeading } from './case-process-shared.js';

const symbols = {
  document: '<path d="M14 3H5v18h14V8Zm0 0v5h5M8 12h8m-8 4h8"/>',
  scan: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M7 9h10M7 13h10m-10 4h6"/>',
  structure: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="18" height="7" rx="1"/>',
  index: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v7c0 4 16 4 16 0V5M4 12v7c0 4 16 4 16 0v-7"/>',
  question: '<path d="M5 3h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-6 4v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M9 8a3 3 0 0 1 6 0c0 2-3 2-3 4m0 2h.01"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
};
const icon = name => renderProcessIcon(symbols[name]);
const sources = ['ttech', 'sber'].map(id => documents.find(document => document.id === id));

export function renderKnowledgeCaseProcess() {
  const preparation = [
    { icon: 'document', title: 'Извлечение текста', detail: 'Содержимое PDF и PPTX' },
    { icon: 'scan', title: 'Распознавание', detail: 'Текст на изображениях' },
    { icon: 'structure', title: 'Восстановление структуры', detail: 'Логические блоки документа' },
  ];
  return `<aside class="case-process" aria-labelledby="knowledge-process-title"><figure class="knowledge-case-flow case-process-flow">
    ${renderProcessHeading('knowledge-process-title')}
    <div class="knowledge-flow-input"><div class="knowledge-flow-covers" aria-hidden="true">${sources.map(source => `<img src="${source.cover}" width="80" height="105" alt="" />`).join('')}</div><div><span class="process-flow-label">Входные данные</span><h4>Корпоративные документы</h4><p>Презентации и PDF, текст и изображения</p></div><div class="knowledge-flow-formats" aria-label="Форматы файлов"><span>PPTX</span><span>PDF</span></div></div>
    ${connector()}
    <div class="knowledge-flow-preparation"><ul>${preparation.map(item => `<li>${icon(item.icon)}<h4>${item.title}</h4><p>${item.detail}</p></li>`).join('')}</ul><div class="knowledge-flow-index">${icon('index')}<div><h4>Поисковый индекс</h4><p>Фрагменты с указанием файла и страницы</p></div></div></div>
    ${connector('query')}
    <div class="knowledge-flow-retrieval"><div class="knowledge-flow-question"><div class="knowledge-flow-node-heading">${icon('question')}<span class="process-flow-label">Вопрос сотрудника</span></div><blockquote>Как изменилось розничное кредитование?</blockquote><p>Формулировка в свободной форме</p><svg class="knowledge-flow-question-connector" viewBox="0 0 26 12" fill="none" aria-hidden="true"><path d="M0 6h24m-5-4 5 4-5 4"/></svg></div><div class="knowledge-flow-search"><div class="knowledge-flow-node-heading">${icon('search')}<h4>Поиск и ранжирование</h4></div><p>Отбор подходящих фрагментов</p><ul aria-label="Ограничения поиска"><li>Права доступа</li><li>Язык</li><li>Год</li><li>Актуальность</li></ul></div></div>
    ${connector('answer')}
    <div class="knowledge-flow-answer"><header><span class="process-flow-label">Результат</span><h4>Ответ по найденным фрагментам</h4></header><div class="knowledge-flow-answer-text">${sources.map((source, index) => `<p>${escapeHtml(source.summary)} <sup>[${index + 1}]</sup></p>`).join('')}</div><ol class="knowledge-flow-sources" aria-label="Источники ответа">${sources.map((source, index) => `<li><span>[${index + 1}]</span><img src="${source.thumb}" width="78" height="44" alt="${escapeHtml(source.slideTitle)}" /><div><strong>${escapeHtml(source.publisher)}</strong><span>${escapeHtml(source.slideTitle)}, ${escapeHtml(source.page)}</span></div></li>`).join('')}</ol></div>
  </figure></aside>`;
}
