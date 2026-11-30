import { projects, categories } from './data/projects.js';
import { escapeHtml, notify } from './utils.js';
import { renderVideoCaseProcess } from './case-video-process.js';
import { renderKnowledgeCaseProcess } from './case-knowledge-process.js';
import { renderTelemetryCaseProcess } from './case-telemetry-process.js';
import { renderProjectCaseProcess } from './case-project-process.js';

const processRenderers = new Map([
  ['case-01', renderVideoCaseProcess],
  ['case-02', renderKnowledgeCaseProcess],
  ['case-15', renderTelemetryCaseProcess],
]);

export function initCaseDialog(motion) {
  const dialog = document.querySelector('#case-dialog');
  const content = document.querySelector('#case-content');
  let returnHash = '';
  let returnFocus = null;

  function openCase(id, updateHistory = true) {
    const project = projects.find((item) => item.id === id);
    if (!project) return;
    if (!dialog.open) {
      const section = document.querySelector(`[data-project-id="${id}"]`);
      returnHash = location.hash.startsWith('#case-') ? `#${section?.id || 'catalog'}` : location.hash;
      returnFocus = document.activeElement;
    }
    const category = categories.find((item) => item.id === project.category).label;
    const paragraphs = (items) => items.map((text) => `<p>${escapeHtml(text)}</p>`).join('');
    const renderProcess = processRenderers.get(id) || (() => renderProjectCaseProcess(id));
    dialog.classList.add('has-process');
    dialog.dataset.caseId = id;
    const narrative = `
      <p class="case-domain">${escapeHtml(project.domain)} / ${escapeHtml(category)}</p>
      <h2 id="case-title">${escapeHtml(project.title)}</h2>
      <section><h3>Задача</h3>${paragraphs(project.challenge)}</section>
      <section><h3>Что сделал</h3>${paragraphs(project.work)}</section>
      <section><h3>Результат</h3>${paragraphs(project.result)}</section>
      ${project.technologies.length ? `<div class="case-technologies"><h3>Технологии</h3><p>${project.technologies.map(escapeHtml).join(', ')}</p></div>` : ''}
      <div class="case-bottom"><button class="text-link" type="button" id="copy-case">Скопировать ссылку на кейс</button></div>
    `;
    content.innerHTML = `<div class="case-detail-layout"><div class="case-narrative">${narrative}</div>${renderProcess()}</div>`;
    if (!dialog.open) {
      motion.stop();
      dialog.showModal();
      document.documentElement.classList.add('dialog-open');
    }
    dialog.scrollTop = 0;
    if (updateHistory) history.pushState({ caseId: id }, '', `#${id}`);
  }

  function closeCase(updateHistory = true) {
    if (!dialog.open) return;
    dialog.close();
    if (updateHistory && location.hash.startsWith('#case-')) {
      history.replaceState(null, '', `${location.pathname}${location.search}${returnHash || '#catalog'}`);
    }
  }

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-case]');
    if (trigger) openCase(trigger.dataset.case);
  });
  document.querySelector('#close-case').addEventListener('click', () => closeCase());
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); closeCase(); });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeCase();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('dialog-open');
    motion.start();
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  });
  content.addEventListener('click', async (event) => {
    if (!event.target.closest('#copy-case')) return;
    try {
      const section = document.querySelector(`[data-project-id="${dialog.dataset.caseId}"]`);
      const link = new URL(location.href);
      if (section) link.hash = section.id;
      await navigator.clipboard.writeText(link.href);
      event.target.textContent = 'Ссылка скопирована';
    }
    catch { notify('Скопируйте ссылку из адресной строки браузера'); }
  });
  window.addEventListener('popstate', () => {
    if (location.hash.startsWith('#case-')) openCase(location.hash.slice(1), false);
    else closeCase(false);
  });
  if (location.hash.startsWith('#case-')) openCase(location.hash.slice(1), false);
}
