import { featured, projects } from './data/projects.js';
import { projectTopics } from './data/project-topics.js';
import { additionalCases } from './data/additional-cases.js';
import { escapeHtml } from './utils.js';
import { renderDemo } from './demos.js';
import { renderVideoDemo, videoDemoDisclosure } from './video-demo.js';
import { renderPaymentGallery } from './payment-gallery.js';
import { renderFeedbackRain } from './feedback-rain.js';
import { marketingSlots, renderMarketingCase } from './case-slots.js';
import { renderAdditionalCase } from './additional-cases.js';
import { prepareCaseMarkup } from './case-loading.js';

function renderVisual(project) {
  const artwork = project.image && !['wildlife', 'knowledge', 'agro'].includes(project.slug) ? `<img class="case-scene-art" src="${project.image}" srcset="${project.image.replace('.webp', '-640.webp')} 640w, ${project.image.replace('.webp', '-1024.webp')} 1024w, ${project.image} 1536w" sizes="(max-width: 640px) 100vw, 65vw" alt="" aria-hidden="true" width="1536" height="1024" loading="lazy" decoding="async" />` : '';
  if (project.slug === 'video') return renderVideoDemo();
  if (project.slug === 'payments') return `<div class="case-demo-stage case-demo-payments">${renderPaymentGallery()}</div>`;
  return `<div class="case-demo-stage case-demo-${project.slug}">${artwork}${renderDemo(project.slug)}${project.slug === 'agro' ? '<img class="agro-grounding" src="/images/agro-grounding.webp" alt="" aria-hidden="true" width="2172" height="120" loading="lazy" />' : ''}</div>`;
}

function renderChapter(project, index) {
  const isArchive = project.slug === 'knowledge';
  const contribution = isArchive ? project.contribution.replace(' и оценки', '<br />и оценки') : project.contribution;
  const proof = `<div class="chapter-proof ${isArchive ? 'archive-story-proof page-width' : ''}"><div><strong>${project.insight}</strong><span>${project.insightLabel}</span></div>${project.slug === 'video' ? `<p class="video-disclosure">${videoDemoDisclosure}</p>` : ''}<p>${contribution}</p></div>`;
  return `
    <section class="chapter chapter-${project.slug} ${project.slug !== 'video' ? 'demo-chapter' : ''} tone-${project.tone}" id="${project.slug}" style="--scene: ${index + 1}" aria-labelledby="title-${project.slug}">
      ${project.slug === 'agro' ? '<picture class="agro-landscape" aria-hidden="true"><source media="(max-width: 640px)" srcset="/images/agro-landscape-mobile.webp" /><source media="(max-width: 1200px)" srcset="/images/agro-landscape-1200.webp" /><img src="/images/agro-landscape.webp" width="1792" height="878" alt="" loading="lazy" decoding="async" /></picture>' : ''}
      ${project.slug === 'feedback' ? renderFeedbackRain() : ''}
      ${project.slug === 'payments' ? '<picture class="payments-scene" aria-hidden="true"><img src="/images/payment-server-interior.webp" width="1628" height="966" alt="" loading="lazy" decoding="async" /></picture>' : ''}
      <div class="chapter-inner page-width">
        <div class="chapter-copy${project.slug === 'feedback' ? ' feedback-case-card' : ''}">
          ${project.slug === 'feedback' ? '<div class="feedback-case-author"><span class="feedback-case-avatar" aria-hidden="true">АЗ</span><div><strong>Александр Зеленцов</strong><span>Автор кейса</span></div></div>' : ''}
          <h2 id="title-${project.slug}">${project.title}</h2>
          <p class="chapter-description">${project.description}</p>
          <button class="button button-scene" type="button" data-case="${project.id}">Разобрать кейс <span aria-hidden="true">+</span></button>
          ${project.slug === 'feedback' ? '<div class="feedback-case-meta"><span>Анализ текста</span><span>NLP</span></div>' : ''}
        </div>
        <div class="chapter-visual ${project.image ? 'has-image' : ''}">
          ${renderVisual(project)}
        </div>
        ${isArchive || ['feedback', 'payments'].includes(project.slug) ? '' : proof}
      </div>
      ${isArchive ? proof : ''}
    </section>
  `;
}

export function renderChapters() {
  const displays = [
    ...featured.map(project => ({ project, render: index => renderChapter(project, index) })),
    ...marketingSlots.map(project => ({ project, render: () => renderMarketingCase(project) })),
    ...additionalCases.map(project => ({ project, render: () => renderAdditionalCase(project) })),
  ];
  const byId = new Map(displays.map(display => [display.project.id, display]));
  const sourceById = new Map(projects.map(project => [project.id, project]));
  if (byId.size !== projects.length || displays.length !== projects.length) throw new Error('Showcase must contain every project exactly once');
  const plural = new Intl.PluralRules('ru-RU');
  const countLabel = count => `${count} ${{ one: 'проект', few: 'проекта', many: 'проектов', other: 'проекта' }[plural.select(count)]}`;
  let sceneIndex = 0;

  function renderTopic(topic) {
    const entries = topic.cases.map(id => {
      const entry = byId.get(id);
      if (!entry) throw new Error(`Missing showcase renderer for ${id}`);
      return entry;
    });
    const titleId = `title-${topic.id}`;
    return `<section class="case-slots project-topic" id="${topic.id}" data-project-topic="${topic.id}" aria-labelledby="${titleId}">
      <header class="case-slots-header project-topic-header page-width" id="${topic.id}-heading">
        <h2 id="${titleId}">${escapeHtml(topic.title)}</h2>
        <p class="project-topic-count">${countLabel(entries.length)}</p>
        <nav aria-label="${escapeHtml(topic.title)}"><ul class="case-slots-index">${entries.map(({ project }) => `<li><a href="#${project.slug}"><span>${escapeHtml(sourceById.get(project.id).title)}</span></a></li>`).join('')}</ul></nav>
      </header>
      ${entries.map(entry => entry.render(sceneIndex++)).join('')}
    </section>`;
  }

  const showcase = document.querySelector('#showcase');
  showcase.replaceChildren(prepareCaseMarkup(renderTopic(projectTopics[0]) + `<div id="additional-cases">${projectTopics.slice(1).map(renderTopic).join('')}</div>`));
  for (const topic of projectTopics) {
    for (const id of topic.cases) {
      const element = document.getElementById(byId.get(id).project.slug);
      if (!element || !showcase.contains(element)) throw new Error(`Missing project surface: ${id}`);
      element.dataset.projectId = id;
      element.dataset.topicId = topic.id;
    }
  }
  const topicLinks = projectTopics.map(topic => `<a href="#${topic.id}" data-topic="${topic.id}">${escapeHtml(topic.title)}</a>`).join('');
  document.querySelector('.hero-topic-links').innerHTML = topicLinks;
  return projectTopics.map(topic => ({
    id: topic.id,
    title: topic.title,
    projects: topic.cases.map(id => ({ id, slug: byId.get(id).project.slug, title: sourceById.get(id).title })),
  }));
}

