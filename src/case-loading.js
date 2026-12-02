const imageAttributes = ['srcset', 'src'];

/** Keep offscreen media inert before the markup enters the live document. */
export function prepareCaseMarkup(markup) {
  const template = document.createElement('template');
  template.innerHTML = markup;
  template.content.querySelectorAll('.chapter, .case-slot').forEach(chapter => {
    chapter.classList.add('case-assets-pending');
    chapter.querySelectorAll('img, picture source').forEach(image => {
      for (const attribute of imageAttributes) {
        if (!image.hasAttribute(attribute)) continue;
        image.setAttribute(`data-case-${attribute}`, image.getAttribute(attribute));
        image.removeAttribute(attribute);
      }
    });
    chapter.querySelectorAll('svg image[href]').forEach(image => {
      image.setAttribute('data-case-href', image.getAttribute('href'));
      image.removeAttribute('href');
    });
  });
  return template.content;
}

export function initCaseLoading(initializers) {
  const chapters = [...document.querySelectorAll('[data-project-id]')];
  const initialized = new WeakSet();

  function activate(chapter) {
    if (!chapter || initialized.has(chapter)) return;
    initialized.add(chapter);
    // Restore picture sources first, so mobile never requests the desktop fallback.
    chapter.querySelectorAll('picture source, img').forEach(image => {
      if (image.tagName === 'IMG') {
        image.decoding = 'async';
        // The case gate already deferred these URLs. Do not make the selected
        // scene wait for the browser's second lazy-loading queue as well.
        if (!image.closest('dialog:not([open]), [hidden]') && image.getClientRects().length
          && getComputedStyle(image).visibility !== 'hidden') image.loading = 'eager';
      }
      for (const attribute of imageAttributes) {
        const deferred = `data-case-${attribute}`;
        if (!image.hasAttribute(deferred)) continue;
        image.setAttribute(attribute, image.getAttribute(deferred));
        image.removeAttribute(deferred);
      }
    });
    chapter.querySelectorAll('[data-case-href]').forEach(image => {
      image.setAttribute('href', image.getAttribute('data-case-href'));
      image.removeAttribute('data-case-href');
    });
    chapter.classList.remove('case-assets-pending');
    for (const [selector, initialize] of initializers) {
      if (chapter.matches(selector)) initialize();
    }
    chapter.dataset.caseReady = 'true';
    document.dispatchEvent(new CustomEvent('portfolio:caseready', { detail: { id: chapter.id } }));
    observer.unobserve(chapter);
  }

  // Prepare the next screen while the visitor reads the current one.
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) activate(entry.target);
  }, { rootMargin: '75% 0px' });
  chapters.forEach(chapter => observer.observe(chapter));

  function prepareDestination(hash) {
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    activate(target?.closest('[data-project-id]'));
  }

  // Shared links and navigation jumps must initialize before their first paint.
  prepareDestination(location.hash);
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link) prepareDestination(link.hash);
  }, { capture: true });
  window.addEventListener('popstate', () => prepareDestination(location.hash));
  document.addEventListener('portfolio:chapterchange', event => {
    const chapter = document.getElementById(event.detail.id)?.closest('[data-project-id]');
    if (!chapter) return;
    // ScrollTrigger emits crossed markers during a long jump. Only prepare the
    // destination and its visible neighbours, not every case along the route.
    const bounds = chapter.getBoundingClientRect();
    const margin = innerHeight * .75;
    if (bounds.bottom > -margin && bounds.top < innerHeight + margin) activate(chapter);
  });
}
