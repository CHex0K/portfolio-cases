import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initCasePaging } from './case-paging.js';

gsap.registerPlugin(ScrollTrigger);

export function initMotion() {
  const media = gsap.matchMedia();
  const chapters = [...document.querySelectorAll('[data-project-id], .project-topic-header')];
  const anchors = new Map();
  let lenis = null;
  let introPlayed = false;
  let resizeTimer;
  let selectedChapter = null;
  let paused = false;
  let fallbackScroll = null;

  function selectChapter(id) {
    if (selectedChapter === id) return;
    selectedChapter = id;
    document.dispatchEvent(new CustomEvent('portfolio:chapterchange', { detail: { id } }));
  }

  function scrollToPosition(top, { immediate = false, onComplete } = {}) {
    fallbackScroll?.kill();
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (lenis) {
      lenis.scrollTo(Math.max(0, top), { immediate: immediate || reduceMotion, duration: .7, lock: true, force: true, onComplete });
    } else if (immediate || reduceMotion) {
      window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
      onComplete?.();
    } else {
      const position = { top: window.scrollY };
      fallbackScroll = gsap.to(position, { top: Math.max(0, top), duration: .7, ease: 'power3.out', onUpdate: () => window.scrollTo({ top: position.top, behavior: 'instant' }), onComplete });
    }
  }

  const paging = initCasePaging({
    scrollTo: (top, onComplete, immediate = false) => scrollToPosition(top, { immediate, onComplete }),
    interruptScroll: () => { fallbackScroll?.kill(); lenis?.scrollTo(window.scrollY, { immediate: true, force: true }); },
    selectChapter,
    isSuspended: () => paused || Boolean(document.querySelector('dialog[open]')) || document.documentElement.classList.contains('project-navigation-open'),
  });

  media.add({
    desktop: '(min-width: 901px) and (min-height: 700px)',
    reduceMotion: '(prefers-reduced-motion: reduce)',
  }, ({ conditions }) => {
    const { desktop, reduceMotion } = conditions;
    anchors.clear();

    chapters.forEach((chapter) => {
      const marker = ScrollTrigger.create({
        trigger: chapter,
        start: 'top top+=16',
        end: 'bottom top+=16',
        onEnter: () => selectChapter(chapter.id),
        onEnterBack: () => selectChapter(chapter.id),
      });
      anchors.set(chapter.id, marker);
    });

    if (desktop && !reduceMotion) {
      lenis = new Lenis({ lerp: .095, smoothWheel: true, syncTouch: false });
      lenis.on('scroll', ScrollTrigger.update);
      const tick = (time) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      if (!introPlayed) {
        if (!document.querySelector('.hero-binary')) {
          gsap.from('.hero-copy', { y: 20, opacity: .65, duration: 1, ease: 'power3.out', clearProps: 'all' });
          gsap.from('.hero-art', { y: 35, scale: .97, duration: 1.4, ease: 'power3.out', clearProps: 'all' });
        }
        introPlayed = true;
      }
      return () => {
        gsap.ticker.remove(tick);
        lenis?.destroy();
        lenis = null;
        anchors.clear();
      };
    }
    return () => { anchors.clear(); };
  });

  function goTo(hash, immediate = false) {
    let id;
    try { id = decodeURIComponent(hash.slice(1)); }
    catch { return; }
    const target = document.getElementById(id) || chapters.find(chapter => chapter.dataset.projectId === id);
    if (!target) return;
    paging.cancel();
    const marker = anchors.get(target.id);
    if (marker) selectChapter(target.id);
    const isCaseStop = target.matches('.chapter, .case-slot, .case-slots, .case-slots-header');
    const top = paging.enabled() && isCaseStop ? target.getBoundingClientRect().top + window.scrollY : marker ? marker.start + 16 : target.getBoundingClientRect().top + window.scrollY;
    scrollToPosition(top, { immediate: immediate || Math.abs(top - window.scrollY) > innerHeight * 2 });
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.hash.startsWith('#case-')) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    history.pushState(null, '', link.hash);
    goTo(link.hash);
    // The skip link must move keyboard focus as well as the viewport.
    if (link.classList.contains('skip-link')) {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  });
  window.addEventListener('popstate', () => {
    if (location.hash) goTo(location.hash);
  });
  document.fonts.ready.then(() => {
    ScrollTrigger.refresh();
    if (location.hash) goTo(location.hash, true);
    // Scene fitting and font metrics must settle before exposing a shared-link destination.
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (location.hash) goTo(location.hash, true);
      delete document.documentElement.dataset.routeBoot;
    });
  });
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
  document.addEventListener('portfolio:caseready', () => ScrollTrigger.refresh(true));
  // A viewport can become too short for a chapter without crossing a width breakpoint.
  const handleResize = () => {
    paging.cancel();
    fallbackScroll?.kill();
    lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => gsap.matchMediaRefresh(), 180);
  };
  window.addEventListener('resize', handleResize);

  return {
    scrollBy: (delta) => {
      if (paused || !Number.isFinite(delta) || !delta) return;
      fallbackScroll?.kill();
      if (lenis) lenis.scrollTo(lenis.targetScroll + delta, { programmatic: false, lerp: .095 });
      else window.scrollBy({ top: delta, behavior: 'instant' });
    },
    stop: () => { paused = true; paging.cancel(); fallbackScroll?.kill(); lenis?.stop(); },
    start: () => { paused = false; lenis?.start(); },
    destroy: () => { paging.destroy(); fallbackScroll?.kill(); clearTimeout(resizeTimer); window.removeEventListener('resize', handleResize); media.revert(); },
  };
}
