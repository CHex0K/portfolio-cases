import { additionalCaseGroups, additionalCaseCount } from './data/additional-cases.js';
import { escapeHtml } from './utils.js';
import { renderVideoEntities } from './video-entities.js';
import { renderSemanticVideoSearch } from './semantic-video-search.js';
import { renderVideoTagging } from './video-tagging.js';
import { renderUnauthorizedTrade } from './unauthorized-trade.js';
import { renderTenderPricing } from './tender-pricing.js';

const caseRenderers = { 'case-11': renderVideoEntities, 'case-19': renderSemanticVideoSearch, 'case-20': renderUnauthorizedTrade, 'case-23': renderTenderPricing, 'case-33': renderVideoTagging };

function renderCaseSlot(project) {
  if (caseRenderers[project.id]) return caseRenderers[project.id](project);
  return `<section class="case-slot case-slot-pending tone-${project.tone}" id="${project.slug}" data-case-slot="${project.id}" aria-labelledby="title-${project.slug}">
    <div class="case-slot-inner page-width">
      <div class="case-slot-copy">
        <span class="case-slot-eyebrow">${escapeHtml(project.domain)}</span>
        <h3 id="title-${project.slug}">${escapeHtml(project.title)}</h3>
      </div>
      <div class="case-slot-task">
        <span class="case-slot-eyebrow">Задача</span>
        <p>${escapeHtml(project.challenge[0])}</p>
        <button class="button button-scene" type="button" data-case="${project.id}">Разобрать кейс <span aria-hidden="true">+</span></button>
      </div>
    </div>
  </section>`;
}

function renderGroup(group) {
  return `<div class="additional-case-group">
    <header class="case-slots-header page-width" id="${group.id}" aria-labelledby="title-${group.id}">
      <h2 id="title-${group.id}">${escapeHtml(group.title)}</h2>
      <p>${escapeHtml(group.description)}</p>
      <nav aria-label="${escapeHtml(group.title)}"><ul class="case-slots-index">${group.cases.map(project => `<li><a href="#${project.slug}"><span>${escapeHtml(project.title)}</span></a></li>`).join('')}</ul></nav>
    </header>
    ${group.cases.map(renderCaseSlot).join('')}
  </div>`;
}

export function renderAdditionalCases() {
  return `<section class="case-slots additional-case-slots" id="additional-cases" aria-labelledby="additional-cases-title">
    <header class="case-slots-header page-width">
      <h2 id="additional-cases-title">Другие проекты.</h2>
      <p>${additionalCaseCount} кейса: помощники, распознавание, аналитика и автоматизация.</p>
      <nav aria-label="Направления других проектов"><ul class="case-slots-index">${additionalCaseGroups.map(group => `<li><a href="#${group.id}"><span>${escapeHtml(group.title.replace(/\.$/, ''))}</span><small>${group.cases.length}</small></a></li>`).join('')}</ul></nav>
    </header>
    ${additionalCaseGroups.map(renderGroup).join('')}
  </section>`;
}
