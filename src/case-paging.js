const pagingQuery = '(min-width: 1101px) and (min-height: 700px) and (pointer: fine)';
const gestureQuietMs = 240;
const positionTolerance = 3;

export function nextCaseStop(stops, position, direction) {
  if (!direction) return null;
  if (direction > 0) return stops.find((stop) => stop.top > position + positionTolerance) ?? null;
  return stops.findLast((stop) => stop.top < position - positionTolerance) ?? null;
}

function ownsInnerScroll(target) {
  if (!(target instanceof Element)) return false;
  if (target.closest('.project-navigation')) return false;
  if (target.closest('dialog[open], select, textarea, [contenteditable]:not([contenteditable="false"])')) return true;
  // Only real scroll areas keep wheel input. A non-scrolling demo panel still pages the case.
  for (let node = target; node && node !== document.body; node = node.parentElement) {
    if (node.matches('.chapter, .case-slot, .case-slots-header')) break;
    const style = getComputedStyle(node);
    if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 2) return true;
  }
  return false;
}

export function initCasePaging({ scrollTo, interruptScroll, selectChapter, isSuspended }) {
  const mode = matchMedia(pagingQuery);
  const root = document.documentElement;
  const elements = [...document.querySelectorAll('#home, #showcase .chapter, #showcase .case-slot:not(.chapter), .case-slots-header, #catalog')];
  let busy = false;
  let gestureTaken = false;
  let lastWheel = -Infinity;
  let releaseTimer;
  let revision = 0;
  let landingTop = null;
  let lastScrollPosition = window.scrollY;
  let restoringFrameScroll = false;

  function stops() {
    return elements.map((element) => ({
      element,
      top: Math.max(0, element.getBoundingClientRect().top + window.scrollY),
    }));
  }

  function releaseGesture() {
    clearTimeout(releaseTimer);
    const remaining = gestureQuietMs - (performance.now() - lastWheel);
    if (remaining > 0) releaseTimer = setTimeout(releaseGesture, remaining + 1);
    else if (!busy) { gestureTaken = false; landingTop = null; }
  }

  function cancel() {
    revision += 1;
    busy = false;
    gestureTaken = false;
    landingTop = null;
    clearTimeout(releaseTimer);
    root.removeAttribute('data-case-transition');
  }

  function configure() {
    cancel();
    interruptScroll();
    root.classList.toggle('case-paging', mode.matches);
    document.dispatchEvent(new CustomEvent('portfolio:pagingchange'));
  }

  function interruptForKeyboard(event) {
    if (!busy || !['Home', 'End', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) return;
    if (event.target instanceof Element && event.target.closest('button, a, input, select, textarea, [contenteditable]')) return;
    cancel();
    interruptScroll();
  }

  function navigate(destination) {
    gestureTaken = true;
    busy = true;
    landingTop = destination.top;
    root.setAttribute('data-case-transition', '');
    const token = ++revision;
    if (destination.element.matches('.chapter, .case-slot, .case-slots-header')) selectChapter(destination.element.id);
    scrollTo(destination.top, () => {
      if (token !== revision) return;
      busy = false;
      root.removeAttribute('data-case-transition');
      releaseGesture();
    });
  }

  function frameScroll() {
    const previous = lastScrollPosition;
    lastScrollPosition = window.scrollY;
    if (!mode.matches || restoringFrameScroll || isSuspended() || !document.querySelector('iframe:hover')) return;
    const direction = Math.sign(lastScrollPosition - previous);
    if (!direction) return;
    const points = stops();
    if (previous > points.at(-1).top + positionTolerance) return;
    // Wheel events inside an embedded video cannot bubble to the parent document.
    lastWheel = performance.now();
    releaseGesture();
    if (busy) return;
    if (gestureTaken) {
      if (landingTop !== null && Math.abs(window.scrollY - landingTop) > positionTolerance) {
        restoringFrameScroll = true;
        scrollTo(landingTop, () => { restoringFrameScroll = false; lastScrollPosition = window.scrollY; }, true);
      }
      return;
    }
    const destination = nextCaseStop(points, previous, direction);
    if (destination) navigate(destination);
  }

  function wheel(event) {
    if (!mode.matches || isSuspended() || event.defaultPrevented || event.ctrlKey || event.metaKey) return;
    if (!event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    if (!busy && ownsInnerScroll(event.target)) return;
    const points = stops();
    const last = points.at(-1);
    const direction = Math.sign(event.deltaY);
    // The catalog and the rest of the page retain ordinary scrolling in both directions.
    if (!busy && (window.scrollY > last.top + positionTolerance || (direction > 0 && window.scrollY >= last.top - positionTolerance))) return;
    const destination = nextCaseStop(points, window.scrollY, direction);
    if (!destination && !busy) return;

    event.preventDefault();
    event.stopPropagation();
    lastWheel = performance.now();
    releaseGesture();
    if (busy || gestureTaken) return;

    navigate(destination);
  }

  configure();
  mode.addEventListener('change', configure);
  window.addEventListener('wheel', wheel, { capture: true, passive: false });
  window.addEventListener('keydown', interruptForKeyboard, true);
  window.addEventListener('scroll', frameScroll, { passive: true });
  return {
    cancel,
    enabled: () => mode.matches,
    destroy() {
      cancel();
      mode.removeEventListener('change', configure);
      window.removeEventListener('wheel', wheel, true);
      window.removeEventListener('keydown', interruptForKeyboard, true);
      window.removeEventListener('scroll', frameScroll);
      root.classList.remove('case-paging');
    },
  };
}
