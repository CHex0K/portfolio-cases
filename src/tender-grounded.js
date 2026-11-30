import { projectToSurface } from './surface-projection.js';

// Photographed corners, in original plate pixels; no source evidence is rasterized into the plate.
export const tenderGroundedScene = {
  width: 1774,
  height: 887,
  paper: [[270, 359], [867, 361], [883, 743], [184, 733]],
  display: [[1040, 382], [1435, 383], [1441, 480], [1038, 479]],
  keys: [[1110, 505], [1370, 505], [1370, 533], [1110, 533]],
  receipt: [[1003, 751], [1476, 751], [1489, 817], [1002, 816]],
  labels: { caption: [252, 317, 628], navigation: [170, 813, 720] },
};

export function initTenderGrounded(root) {
  const stage = root.querySelector('.tender-case-stage');
  const photograph = root.querySelector('.tender-physical-stage');
  const fileTabs = root.querySelector('.tender-document-tabs');
  const desktop = matchMedia('(min-width: 1101px) and (min-height: 700px)');
  const surfaces = [
    [root.querySelector('.tender-paper-deck'), 'paper', 900, 610],
    [root.querySelector('.tender-counter-display'), 'display', 560, 140],
    [root.querySelector('.tender-machine-keys'), 'keys', 450, 55],
    [root.querySelector('.tender-calculation-slip'), 'receipt', 620, 100],
  ];
  const labels = [
    [root.querySelector('.tender-archive-caption'), 'caption'],
    [root.querySelector('.tender-document-navigation'), 'navigation'],
  ];
  let failed = false;

  function align() {
    // Reserve the final camera geometry before the bitmap loads so controls never jump mid-click.
    const active = desktop.matches && !failed;
    const ready = photograph.complete && photograph.naturalWidth > 0;
    root.dataset.grounded = String(active);
    root.dataset.groundedReady = String(ready);
    stage.inert = active && !ready;
    if (!active) {
      surfaces.forEach(([element]) => ['width', 'height', 'transform'].forEach(property => element.style.removeProperty(property)));
      labels.forEach(([element]) => ['left', 'top', 'width'].forEach(property => element.style.removeProperty(property)));
      fileTabs.style.removeProperty('transform');
      return;
    }
    // Match the photograph's object-fit: cover, including its centered crop on every viewport.
    const bounds = stage.getBoundingClientRect();
    const scale = Math.max(bounds.width / tenderGroundedScene.width, bounds.height / tenderGroundedScene.height);
    const offsetX = (bounds.width / scale - tenderGroundedScene.width) / 2;
    const offsetY = (bounds.height / scale - tenderGroundedScene.height) / 2;
    surfaces.forEach(([element, key, width, height]) => {
      const corners = tenderGroundedScene[key].map(([x, y]) => [x + offsetX, y + offsetY]);
      projectToSurface(element, corners, width, height, scale);
    });
    // File tabs share the paper plane but remain outside its multiply-blended ink layer.
    fileTabs.style.transform = `${surfaces[0][0].style.transform} translate(902px, 18px)`;
    labels.forEach(([element, key]) => {
      const [x, y, width] = tenderGroundedScene.labels[key];
      element.style.left = `${(x + offsetX) * scale}px`;
      element.style.top = `${(y + offsetY) * scale}px`;
      element.style.width = `${width * scale}px`;
    });
  }

  new ResizeObserver(align).observe(stage);
  desktop.addEventListener('change', align);
  photograph.addEventListener('load', align);
  photograph.addEventListener('error', () => {
    failed = true;
    console.error('Не удалось загрузить фотографическую сцену кейса НМЦД. Используется обычная компоновка.');
    align();
  });
  align();
}
