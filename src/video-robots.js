const expressions = {
  left: {
    delay: 2800,
    frames: [
      { face: '(^_^)', mood: 'calm', duration: 7200 },
      { face: '(>_<)', mood: 'effort', duration: 3400 },
      { face: '(•̀ᴗ•́)و', mood: 'strong', duration: 3000 },
      { face: '(´▽`)', mood: 'relief', duration: 5200 },
    ],
  },
  right: {
    delay: 6100,
    frames: [
      { face: '(•‿•)', mood: 'calm', duration: 8300 },
      { face: '(•̀ᴗ•́)و', mood: 'strong', duration: 3500 },
      { face: '(>﹏<)', mood: 'effort', duration: 3000 },
      { face: '(^‿^)', mood: 'relief', duration: 5800 },
    ],
  },
  scribe: {
    delay: 4300,
    frames: [
      { face: '(・_・)', mood: 'attentive', duration: 8200 },
      { face: '(・・?)', mood: 'thinking', duration: 4700 },
      { face: '(•o•)', mood: 'insight', duration: 2300 },
      { face: '(^_^)', mood: 'writing', duration: 5100 },
    ],
  },
};

export function initRobotEmotions(workspace) {
  const control = workspace.querySelector('[data-robot-motion]');
  if (!control || workspace.dataset.robotEmotionsInitialized) return;
  workspace.dataset.robotEmotionsInitialized = 'true';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const actors = [...workspace.querySelectorAll('[data-robot-face]')].map(element => ({
    element,
    sequence: expressions[element.dataset.robotFace],
    frame: 0,
    first: true,
    visible: false,
    timer: null,
    animation: null,
  }));
  let manualPreference = null;
  let pageActive = true;
  const enabled = () => manualPreference ?? !reducedMotion.matches;

  function stop(actor) {
    clearTimeout(actor.timer);
    actor.timer = null;
    actor.animation?.cancel();
    actor.animation = null;
  }

  function canAnimate(actor) {
    return enabled() && actor.visible && !document.hidden && pageActive;
  }

  function schedule(actor) {
    if (actor.timer !== null || !canAnimate(actor)) return;
    const delay = actor.first ? actor.sequence.delay : actor.sequence.frames[actor.frame].duration;
    actor.timer = setTimeout(() => {
      actor.timer = null;
      if (!canAnimate(actor)) return;
      actor.first = false;
      actor.frame = (actor.frame + 1) % actor.sequence.frames.length;
      const expression = actor.sequence.frames[actor.frame];
      actor.element.textContent = expression.face;
      actor.element.dataset.emotion = expression.mood;
      actor.animation?.cancel();
      // Only the screen pixels change; the photographed body and head stay still.
      if (!reducedMotion.matches) {
        actor.animation = actor.element.animate([{ opacity: .4 }, { opacity: 1 }], {
          duration: 160,
          easing: 'cubic-bezier(.16, 1, .3, 1)',
        });
      }
      schedule(actor);
      updateActivity();
    }, delay);
  }

  function updateActivity() {
    workspace.dataset.robotMotionActive = String(actors.some(actor => actor.timer !== null));
  }

  function reconcile() {
    actors.forEach(actor => canAnimate(actor) ? schedule(actor) : stop(actor));
    control.setAttribute('aria-pressed', String(enabled()));
    control.textContent = enabled() ? 'Остановить эмоции' : 'Включить эмоции';
    workspace.dataset.robotMotionEnabled = String(enabled());
    updateActivity();
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const actor = actors.find(item => item.element === entry.target);
      if (actor) actor.visible = entry.isIntersecting;
    });
    reconcile();
  }, { threshold: .01 });
  actors.forEach(actor => observer.observe(actor.element));
  control.addEventListener('click', () => {
    manualPreference = !enabled();
    reconcile();
  });
  reducedMotion.addEventListener('change', reconcile);
  document.addEventListener('visibilitychange', reconcile);
  window.addEventListener('pagehide', () => { pageActive = false; reconcile(); });
  window.addEventListener('pageshow', () => { pageActive = true; reconcile(); });
  control.disabled = false;
  reconcile();

  return () => {
    observer.disconnect();
    actors.forEach(stop);
    reducedMotion.removeEventListener('change', reconcile);
    document.removeEventListener('visibilitychange', reconcile);
  };
}
