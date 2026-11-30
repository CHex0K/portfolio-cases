import { escapeHtml } from './utils.js';
import { renderVideoEntities } from './video-entities.js';
import { renderSemanticVideoSearch } from './semantic-video-search.js';
import { renderVideoTagging } from './video-tagging.js';
import { renderUnauthorizedTrade } from './unauthorized-trade.js';
import { renderTenderPricing } from './tender-pricing.js';

const caseRenderers = { 'case-11': renderVideoEntities, 'case-19': renderSemanticVideoSearch, 'case-20': renderUnauthorizedTrade, 'case-23': renderTenderPricing, 'case-33': renderVideoTagging };

export function renderAdditionalCase(project) {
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
