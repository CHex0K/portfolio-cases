import { escapeHtml } from './utils.js';
import { projectNavigationLabels } from './data/project-navigation.js';

export function initProjectNavigation(topics, motion) {
  const root = document.documentElement;
  const hoverNavigation = matchMedia('(hover: hover) and (pointer: fine)');
  const hoverEdge = 72;
  const controller = new AbortController();
  const { signal } = controller;
  const globalLinks = [['catalog', 'Все проекты'], ['about', 'Обо мне'], ['contact', 'Контакты']];
  const nav = document.createElement('nav');
  nav.id = 'project-navigation';
  nav.className = 'project-navigation';
  nav.setAttribute('aria-label', 'Разделы и кейсы');
  nav.setAttribute('data-lenis-prevent', '');
  nav.innerHTML = `<div class="project-navigation-top"><a href="#home" data-nav-global="home">Главная</a><button type="button" data-nav-close aria-label="Свернуть оглавление">Свернуть</button></div>
    <ul class="project-navigation-topics">${topics.map(topic => `<li data-nav-topic="${topic.id}">
      <div class="project-navigation-row"><a href="#${topic.id}" data-nav-section="${topic.id}">${escapeHtml(topic.title)}</a><button type="button" data-nav-toggle="${topic.id}" aria-label="Кейсы раздела ${escapeHtml(topic.title)}" aria-expanded="false" aria-controls="nav-cases-${topic.id}"><span aria-hidden="true">+</span></button></div>
      <ul class="project-navigation-cases" id="nav-cases-${topic.id}" hidden>${topic.projects.map(project => `<li><a href="#${project.slug}" data-nav-case="${project.id}" title="${escapeHtml(project.title)}">${escapeHtml(projectNavigationLabels[project.id] || project.title)}</a></li>`).join('')}</ul>
    </li>`).join('')}</ul>
    <div class="project-navigation-footer">${globalLinks.map(([id, label]) => `<a href="#${id}" data-nav-global="${id}">${label}</a>`).join('')}</div>`;
  const toggle = document.createElement('button');
  toggle.className = 'project-navigation-toggle';
  toggle.type = 'button';
  toggle.textContent = 'Разделы';
  toggle.setAttribute('aria-controls', nav.id);
  toggle.setAttribute('aria-expanded', 'false');
  const scrim = document.createElement('div');
  scrim.className = 'project-navigation-scrim';
  scrim.hidden = true;
  scrim.setAttribute('aria-hidden', 'true');
  const shell = document.createElement('div');
  shell.className = 'project-navigation-shell';
  shell.append(toggle, nav);
  document.body.append(scrim, shell);

  const panels = topics.map(topic => ({
    id: topic.id,
    row: nav.querySelector(`[data-nav-topic="${topic.id}"]`),
    button: nav.querySelector(`[data-nav-toggle="${topic.id}"]`),
    list: nav.querySelector(`#nav-cases-${topic.id}`),
  }));
  const links = [...nav.querySelectorAll('a')];
  const elements = [...document.querySelectorAll('#home, .project-topic-header, [data-project-id], #catalog, #about, #contact')];
  let stops = [], current = '', currentTopic = null, manualTopic;
  let frame = 0, needsMeasure = true, resizeTimer, closeTimer;
  let open = false, suspended = false, hoverSuppressed = false;

  function updateVisibility() {
    nav.hidden = !open;
    nav.inert = suspended || nav.hidden;
    toggle.hidden = suspended;
    scrim.hidden = hoverNavigation.matches || !open || suspended;
    nav.dataset.suspended = String(suspended);
    nav.dataset.activation = toggle.dataset.activation = hoverNavigation.matches ? 'hover' : 'button';
    toggle.setAttribute('aria-expanded', String(open));
  }

  function setOpen(value, returnFocus = false, focusNavigation = true) {
    clearTimeout(closeTimer);
    open = value;
    root.classList.toggle('project-navigation-open', open && !hoverNavigation.matches);
    updateVisibility();
    if (open) {
      const link = nav.querySelector('[aria-current]') || nav.querySelector('a');
      revealCurrent(link, true);
      if (focusNavigation) link.focus({ preventScroll: true });
    }
    else if (returnFocus) toggle.focus({ preventScroll: true });
  }

  function dismiss(returnFocus = false) {
    hoverSuppressed = hoverNavigation.matches;
    setOpen(false, returnFocus);
  }

  function scheduleHoverClose() {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      if (!nav.querySelector(':focus-visible')) setOpen(false);
    }, 180);
  }

  function followPointer(event) {
    if (!hoverNavigation.matches || event.pointerType === 'touch' || suspended) return;
    const atEdge = event.clientX >= innerWidth - hoverEdge;
    if (!atEdge) hoverSuppressed = false;
    const inside = open ? event.clientX >= nav.getBoundingClientRect().left - 18 : atEdge;
    if (inside) {
      clearTimeout(closeTimer);
      if (!open && !hoverSuppressed) setOpen(true, false, false);
    } else if (open) scheduleHoverClose();
  }

  function setExpanded() {
    const expanded = manualTopic === undefined ? currentTopic : manualTopic;
    for (const panel of panels) {
      const visible = panel.id === expanded;
      panel.list.hidden = !visible;
      panel.button.setAttribute('aria-expanded', String(visible));
      panel.button.querySelector('span').textContent = visible ? '−' : '+';
      panel.row.classList.toggle('is-current-topic', panel.id === currentTopic);
    }
  }

  function revealCurrent(link, force = false) {
    // Scroll only this rail. scrollIntoView would also move the portfolio page.
    const keyboardFocus = nav.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
    if (!link || nav.hidden || (!force && keyboardFocus)) return;
    const box = nav.getBoundingClientRect(), item = link.getBoundingClientRect();
    const top = item.top - box.top, bottom = item.bottom - box.top;
    if (top < 14) nav.scrollTop += top - 14;
    else if (bottom > nav.clientHeight - 14) nav.scrollTop += bottom - nav.clientHeight + 14;
  }

  function updatePalette(element) {
    const style = getComputedStyle(element);
    const ground = style.getPropertyValue('--scene-ground').trim() || (style.backgroundColor !== 'rgba(0, 0, 0, 0)' ? style.backgroundColor : getComputedStyle(root).getPropertyValue('--ground'));
    const ink = style.getPropertyValue('--scene-ink').trim() || style.getPropertyValue('--binary-ink').trim() || style.getPropertyValue('--ink').trim() || style.color;
    nav.style.setProperty('--navigation-ink', ink);
    nav.style.setProperty('--navigation-ground', ground);
    toggle.style.setProperty('--navigation-ink', ink);
    toggle.style.setProperty('--navigation-ground', ground);
    const hex = /^#([\da-f]{6}|[\da-f]{3})$/i.exec(ink)?.[1];
    const rgb = hex ? (hex.length === 3 ? [...hex].map(c => c + c).join('') : hex).match(/../g).map(c => parseInt(c, 16)) : ink.match(/[\d.]+/g)?.slice(0, 3).map(Number) || [30, 45, 37];
    nav.dataset.ink = rgb.reduce((sum, value) => sum + value, 0) < 420 ? 'dark' : 'light';
  }

  function update() {
    frame = 0;
    if (needsMeasure) {
      stops = elements.map(element => ({ element, top: element.getBoundingClientRect().top + scrollY }));
      needsMeasure = false;
    }
    const readingLine = scrollY + Math.min(innerHeight * .25, 180);
    const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const active = atBottom ? stops.at(-1) : stops.findLast(stop => stop.top <= readingLine) || stops[0];
    if (!active) return;
    const { element } = active;
    currentTopic = element.closest('[data-project-topic]')?.id || null;
    const locationId = element.classList.contains('project-topic-header') ? currentTopic : element.id;
    const changed = current !== locationId;
    if (changed) { current = locationId; manualTopic = undefined; }
    nav.dataset.current = current;
    nav.dataset.currentTopic = currentTopic || '';
    const sectionTitle = topics.find(topic => topic.id === currentTopic)?.title
      || (current === 'home' ? 'Главная' : globalLinks.find(([id]) => id === current)?.[1])
      || 'Разделы';
    toggle.textContent = sectionTitle;
    toggle.setAttribute('aria-label', `Оглавление, текущий раздел: ${sectionTitle}`);
    const caseId = element.dataset.projectId;
    let activeLink = null;
    for (const link of links) {
      const isCurrent = caseId ? link.dataset.navCase === caseId : currentTopic ? link.dataset.navSection === currentTopic : link.dataset.navGlobal === current;
      if (isCurrent) { link.setAttribute('aria-current', 'location'); activeLink = link; }
      else link.removeAttribute('aria-current');
    }
    setExpanded();
    updatePalette(element);
    if (changed) revealCurrent(activeLink);
  }

  function schedule(measure = false) {
    if (measure) needsMeasure = true;
    if (!frame) frame = requestAnimationFrame(update);
  }

  function configure() {
    hoverSuppressed = false;
    setOpen(false);
    schedule(true);
  }

  toggle.addEventListener('click', () => { hoverSuppressed = false; setOpen(!open); }, { signal });
  scrim.addEventListener('click', () => dismiss(true), { signal });
  document.addEventListener('pointermove', followPointer, { passive: true, signal });
  nav.addEventListener('pointerenter', () => clearTimeout(closeTimer), { signal });
  nav.addEventListener('pointerleave', () => {
    if (hoverNavigation.matches && open) scheduleHoverClose();
  }, { signal });
  document.documentElement.addEventListener('pointerleave', () => {
    if (hoverNavigation.matches && open) scheduleHoverClose();
  }, { signal });
  window.addEventListener('blur', () => { if (hoverNavigation.matches) setOpen(false); }, { signal });
  nav.addEventListener('click', event => {
    if (event.target.closest('[data-nav-close]')) { dismiss(true); return; }
    const button = event.target.closest('[data-nav-toggle]');
    if (button) {
      manualTopic = button.getAttribute('aria-expanded') === 'true' ? null : button.dataset.navToggle;
      setExpanded();
      return;
    }
    const link = event.target.closest('a');
    if (link && !hoverNavigation.matches) {
      setOpen(false);
      requestAnimationFrame(() => {
        const target = document.getElementById(link.hash.slice(1));
        if (target) { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); }
      });
    }
  }, { signal });
  nav.addEventListener('wheel', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    event.preventDefault();
    const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? innerHeight : 1;
    motion.scrollBy(event.deltaY * unit);
  }, { passive: false, signal });
  window.addEventListener('wheel', event => {
    if (open && !hoverNavigation.matches && !nav.contains(event.target)) { event.preventDefault(); event.stopImmediatePropagation(); }
  }, { capture: true, passive: false, signal });
  document.addEventListener('keydown', event => {
    if (open && event.key === 'Escape') { event.preventDefault(); dismiss(true); }
  }, { signal });
  document.addEventListener('focusin', event => {
    if (!open || nav.contains(event.target) || event.target === toggle) return;
    if (hoverNavigation.matches) scheduleHoverClose();
    else setOpen(false);
  }, { signal });
  window.addEventListener('scroll', () => schedule(), { passive: true, signal });
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(configure, 100);
  }, { passive: true, signal });
  hoverNavigation.addEventListener('change', configure, { signal });
  const layout = new ResizeObserver(() => schedule(true));
  elements.forEach(element => layout.observe(element));
  const theme = new MutationObserver(() => schedule());
  theme.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  const dialogs = new MutationObserver(() => {
    suspended = Boolean(document.querySelector('dialog[open]'));
    if (suspended) setOpen(false);
    else updateVisibility();
  });
  dialogs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => schedule(), { signal });
  document.fonts.ready.then(() => { if (!signal.aborted) schedule(true); });
  window.addEventListener('load', () => schedule(true), { once: true, signal });
  configure();
  return {
    destroy() {
      controller.abort(); cancelAnimationFrame(frame); clearTimeout(resizeTimer); clearTimeout(closeTimer);
      layout.disconnect(); theme.disconnect(); dialogs.disconnect();
      root.classList.remove('project-navigation-open');
      shell.remove(); scrim.remove();
    },
  };
}
