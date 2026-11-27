import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export function initMotion() {
  const media = gsap.matchMedia();
  const sceneNav = document.querySelector('.scene-nav');
  const chapters = [...document.querySelectorAll('.chapter')];
  const anchors = new Map();
  let lenis = null;
  let introPlayed = false;
  let resizeTimer;
  let selectedChapter = null;

  function selectChapter(id) {
    if (selectedChapter === id) return;
    selectedChapter = id;
    sceneNav.querySelectorAll('a').forEach((link) => {
      if (link.dataset.scene === id) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
    document.dispatchEvent(new CustomEvent('portfolio:chapterchange', { detail: { id } }));
  }

  media.add({
    desktop: '(min-width: 901px) and (min-height: 700px)',
    reduceMotion: '(prefers-reduced-motion: reduce)',
  }, ({ conditions }) => {
    const { desktop, reduceMotion } = conditions;
    // A local scroll story owns its sticky region; avoid nesting the chapter stack around it.
    const hasLocalStory = chapters.some(chapter => chapter.querySelector('.archive-scene'));
    const canPin = desktop && !reduceMotion && !hasLocalStory && chapters.every(chapter => chapter.offsetHeight <= innerHeight + 2);
    anchors.clear();

    chapters.forEach((chapter, index) => {
      // Track each chapter's original document position even while it is pinned.
      const marker = ScrollTrigger.create({
        trigger: chapter,
        start: 'top top+=16',
        end: 'bottom top+=16',
        onEnter: () => selectChapter(chapter.id),
        onEnterBack: () => selectChapter(chapter.id),
      });
      anchors.set(chapter.id, marker);

      if (!canPin) return;
      if (index < chapters.length - 1) {
        ScrollTrigger.create({
          trigger: chapter,
          start: 'top top',
          endTrigger: chapters[chapters.length - 1],
          end: 'top top',
          pin: true,
          pinSpacing: false,
          anticipatePin: 1,
        });
        gsap.to(chapter.querySelector('.chapter-inner'), {
          scale: .965,
          opacity: .28,
          y: -22,
          ease: 'none',
          scrollTrigger: {
            trigger: chapters[index + 1],
            start: 'top bottom',
            end: 'top top',
            scrub: .6,
          },
        });
      }
      const artwork = chapter.querySelector('.wildlife-frame, .scene-image');
      if (artwork) gsap.fromTo(artwork, { y: 28 }, {
        y: -15,
        ease: 'none',
        scrollTrigger: { trigger: chapter, start: 'top bottom', end: 'bottom top', scrub: 1 },
      });
    });

    const visibility = ScrollTrigger.create({
      trigger: '#showcase', start: 'top center', end: 'bottom top+=80',
      onToggle: ({ isActive }) => {
        sceneNav.classList.toggle('is-visible', isActive && canPin);
        sceneNav.inert = !(isActive && canPin);
      },
    });

    if (desktop && !reduceMotion) {
      lenis = new Lenis({ lerp: .095, smoothWheel: true, syncTouch: false });
      lenis.on('scroll', ScrollTrigger.update);
      const tick = (time) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      if (!introPlayed) {
        gsap.from('.hero-copy', { y: 20, opacity: .65, duration: 1, ease: 'power3.out', clearProps: 'all' });
        gsap.from('.hero-art', { y: 35, scale: .97, duration: 1.4, ease: 'power3.out', clearProps: 'all' });
        introPlayed = true;
      }
      return () => {
        gsap.ticker.remove(tick);
        lenis?.destroy();
        lenis = null;
        visibility.kill();
        sceneNav.classList.remove('is-visible');
        sceneNav.inert = true;
        anchors.clear();
      };
    }
    return () => { sceneNav.classList.remove('is-visible'); sceneNav.inert = true; anchors.clear(); };
  });

  function goTo(hash, immediate = false) {
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    const marker = anchors.get(target.id);
    if (marker) selectChapter(target.id);
    const top = marker ? marker.start + 16 : target.getBoundingClientRect().top + window.scrollY - 70;
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (lenis) lenis.scrollTo(Math.max(0, top), { immediate, duration: 1.25 });
    else window.scrollTo({ top: Math.max(0, top), behavior: immediate || reduceMotion ? 'instant' : 'smooth' });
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
    if (location.hash && !location.hash.startsWith('#case-')) goTo(location.hash);
  });
  document.fonts.ready.then(() => {
    ScrollTrigger.refresh();
    if (location.hash && !location.hash.startsWith('#case-')) goTo(location.hash, true);
  });
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
  // A viewport can become too short for a chapter without crossing a width breakpoint.
  const handleResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => gsap.matchMediaRefresh(), 180);
  };
  window.addEventListener('resize', handleResize);

  return {
    stop: () => lenis?.stop(),
    start: () => lenis?.start(),
    destroy: () => { clearTimeout(resizeTimer); window.removeEventListener('resize', handleResize); media.revert(); },
  };
}
