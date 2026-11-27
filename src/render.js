import { featured } from './data/projects.js';
import { renderDemo } from './demos.js';
import { renderVideoDemo, videoDemoDisclosure } from './video-demo.js';
import { renderPaymentGallery } from './payment-gallery.js';
import { renderFeedbackRain } from './feedback-rain.js';

function renderVisual(project) {
  const artwork = project.image && !['wildlife', 'knowledge', 'agro'].includes(project.slug) ? `<img class="case-scene-art" src="${project.image}" srcset="${project.image.replace('.webp', '-640.webp')} 640w, ${project.image.replace('.webp', '-1024.webp')} 1024w, ${project.image} 1536w" sizes="(max-width: 640px) 100vw, 65vw" alt="" aria-hidden="true" width="1536" height="1024" loading="lazy" decoding="async" />` : '';
  if (project.slug === 'video') return renderVideoDemo();
  if (project.slug === 'payments') return `<div class="case-demo-stage case-demo-payments">${renderPaymentGallery()}<details class="payment-simulator"><summary>Попробовать маршрутизацию</summary>${renderDemo('payments')}</details></div>`;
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
      ${project.slug === 'payments' ? '<picture class="payments-scene" aria-hidden="true"><source media="(max-width:640px)" srcset="/images/payments-scene-mobile.webp" /><img src="/images/payments-scene.webp" width="1659" height="948" alt="" loading="lazy" decoding="async" /></picture>' : ''}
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
        ${isArchive || project.slug === 'feedback' ? '' : proof}
      </div>
      ${isArchive ? proof : ''}
    </section>
  `;
}

export function renderChapters() {
  document.querySelector('#showcase').innerHTML = featured.map(renderChapter).join('');
  document.querySelector('.scene-nav').innerHTML = featured.map((project) =>
    `<a href="#${project.slug}" data-scene="${project.slug}">${project.name}</a>`
  ).join('');
}

