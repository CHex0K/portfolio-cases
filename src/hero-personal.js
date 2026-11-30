import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initBinaryPortrait } from './hero-binary.js';

gsap.registerPlugin(ScrollTrigger);

export function initPersonalHero() {
  const hero = document.querySelector('.hero-personal');
  if (!hero) return;
  const binary = initBinaryPortrait(hero);
  const media = gsap.matchMedia();
  media.add({ all: 'all', desktop: '(min-width: 901px)', fine: '(hover: hover) and (pointer: fine)', reduce: '(prefers-reduced-motion: reduce)' }, context => {
    const { desktop, fine, reduce } = context.conditions;
    binary.setReducedMotion(reduce);
    hero.dataset.heroMotion = reduce ? 'reduced' : 'active';
    if (reduce) return;

    const strength = desktop ? 1 : .35;
    const timeline = gsap.timeline({
      defaults: { ease: 'none', duration: 1 },
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .25, invalidateOnRefresh: true, onUpdate: self => binary.setExit(self.progress) },
    });
    // Pointer movement is applied to inner wrappers, leaving scroll transforms independent.
    timeline.to(hero.querySelector('.hero-copy-inner'), { y: -95 * strength, opacity: 0, duration: .55 }, 0)
      .to(hero.querySelector('.hero-layer--mat'), { y: 75 * strength }, 0)
      .to(hero.querySelector('.hero-layer--portrait'), { y: 30 * strength }, 0)
      .to(hero.querySelector('.hero-layer--outside'), { y: -135 * strength, rotation: -5 }, 0)
      .to(hero.querySelector('.hero-layer--working'), { y: -75 * strength, rotation: 6 }, 0)
      .to(hero.querySelector('.hero-exit-wash'), { clipPath: 'ellipse(130% 145% at 72% 100%)' }, 0)
      .to(hero.querySelector('.hero-handoff'), { opacity: 1, y: -110 * strength, rotation: -3 }, 0)
      .to(hero.querySelector('.hero-bottom'), { opacity: 0, duration: .55 }, 0)
      .to(hero.querySelector('.hero-scroll-track > span'), { y: 20 }, 0);

    if (!fine) return;
    const art = hero.querySelector('.hero-art');
    const layers = [...hero.querySelectorAll('[data-hero-depth]')].map(element => ({
      element, depth: Number(element.dataset.heroDepth),
      x: gsap.quickTo(element, 'x', { duration: .7, ease: 'power3.out' }),
      y: gsap.quickTo(element, 'y', { duration: .7, ease: 'power3.out' }),
    }));
    function move(event) {
      if (event.pointerType === 'touch' || hero.dataset.binaryState === 'intro' || document.querySelector('dialog[open]')) return;
      const bounds = art.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const x = gsap.utils.clamp(-1, 1, (event.clientX - bounds.left) / bounds.width * 2 - 1);
      const y = gsap.utils.clamp(-1, 1, (event.clientY - bounds.top) / bounds.height * 2 - 1);
      layers.forEach(layer => { layer.x(x * layer.depth); layer.y(y * layer.depth * .6); });
    }
    function reset() { layers.forEach(layer => { layer.x(0); layer.y(0); }); }
    art.addEventListener('pointermove', move, { passive: true });
    art.addEventListener('pointerleave', reset);
    return () => {
      art.removeEventListener('pointermove', move);
      art.removeEventListener('pointerleave', reset);
      layers.forEach(layer => { layer.x.tween.kill(); layer.y.tween.kill(); });
    };
  }, hero);
  return { destroy: () => { media.revert(); binary.destroy(); } };
}
