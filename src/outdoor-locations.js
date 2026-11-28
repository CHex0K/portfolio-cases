import { escapeHtml } from './utils.js';
import { outdoorLocations, outdoorProfiles, locationScore, locationMapPoint, outdoorMap } from './data/outdoor-locations.js';

const number = new Intl.NumberFormat('ru-RU');
const daily = value => `${new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 }).format(value / 1000)} тыс.`;
const level = score => score >= 75 ? 'high' : score >= 60 ? 'medium' : 'low';
const levelName = score => score >= 75 ? 'Высокий приоритет' : score >= 60 ? 'Средний приоритет' : 'Низкий приоритет';
const compactPinOffsets = { arbat: [-12, -10], smolensk: [0, 5], city: [-8, -14], kutuzov: [15, 12] };

function renderMetrics(location, profile) {
  const score = locationScore(location, profile);
  return `<div class="outdoor-priority" data-level="${level(score)}"><div><span>Приоритет размещения</span><strong>${score}<small>/ 100</small></strong></div><span class="outdoor-priority-label">${levelName(score)}</span></div>
    <dl class="outdoor-metrics">
      <div><dt>Видимость</dt><dd>${location.visibility}<small>/ 100</small></dd><span class="outdoor-meter" aria-hidden="true"><i style="width:${location.visibility}%"></i></span></div>
      <div><dt>Пешеходы в день</dt><dd>${daily(location.footfall)}</dd><span class="outdoor-meter" aria-hidden="true"><i style="width:${Math.min(100, location.footfall / 600)}%"></i></span></div>
      <div><dt>Автомобили в день</dt><dd>${daily(location.traffic)}</dd></div>
      <div><dt>Контакт с рекламой</dt><dd>${location.exposure}<small>сек.</small></dd></div>
    </dl>
    <p class="outdoor-insight">${escapeHtml(location.insight)}</p>
    <div class="outdoor-location-meta"><span>${escapeHtml(location.dimensions)}</span><span>Метро в ${number.format(location.metro)} м</span></div>`;
}

export function renderOutdoorLocations(project) {
  const selected = outdoorLocations[0];
  return `<section class="chapter case-slot outdoor-locations" id="${project.slug}" style="--scene:14" aria-labelledby="title-${project.slug}">
    <div class="outdoor-map-viewport" data-outdoor-map tabindex="0" role="region" aria-label="Карта Москвы с рекламными конструкциями. Масштаб меняется кнопками, карту можно перетаскивать мышью.">
      <div class="outdoor-map-world" data-outdoor-world><img src="${outdoorMap.image}" alt="" width="${outdoorMap.worldWidth}" height="${outdoorMap.worldHeight}" decoding="async" /></div>
      <div class="outdoor-map-markers">${outdoorLocations.map(location => `<button type="button" class="outdoor-pin" data-outdoor-location="${location.id}" data-level="${level(locationScore(location))}" style="--pin-color:${location.color}" aria-pressed="${location.id === selected.id}" aria-label="${escapeHtml(location.name)}: приоритет ${locationScore(location)} из 100"><span class="outdoor-pin-face"><img src="${location.thumbnail}" width="96" height="64" alt="" loading="lazy" decoding="async" /></span><span class="outdoor-pin-poles"></span><span class="outdoor-pin-score">${locationScore(location)}</span><span class="outdoor-pin-name">${escapeHtml(location.name)}</span></button>`).join('')}</div>
    </div>
    <div class="outdoor-copy"><span class="outdoor-eyebrow">Медиапланирование</span><h3 id="title-${project.slug}">Наружная <br />реклама.</h3><p>Сравниваю места размещения по видимости и потоку людей и транспорта.</p><button class="button button-scene" type="button" data-case="${project.id}">Разобрать кейс <span aria-hidden="true">+</span></button></div>
    <div class="outdoor-map-toolbar"><span class="outdoor-city-label">Москва <small>10 конструкций</small></span><div class="outdoor-audiences" role="group" aria-label="Приоритетная аудитория">${outdoorProfiles.map(profile => `<button type="button" data-outdoor-profile="${profile.id}" aria-pressed="${profile.id === 'balanced'}">${profile.label}</button>`).join('')}</div></div>
    <aside class="outdoor-inspector" aria-label="Показатели рекламной конструкции">
      <div class="outdoor-inspector-header"><label for="outdoor-location-select">Конструкция на карте</label><div class="outdoor-select-wrap"><select id="outdoor-location-select" data-outdoor-select aria-label="Выбрать рекламную конструкцию">${outdoorLocations.map(location => `<option value="${location.id}">${escapeHtml(location.name)}</option>`).join('')}</select></div></div>
      <figure class="outdoor-location-image"><img data-outdoor-image src="${selected.image}" alt="Рекламная конструкция: ${escapeHtml(selected.name)}" width="960" height="640" loading="lazy" decoding="async" /><figcaption data-outdoor-format>${selected.format}</figcaption></figure>
      <div class="outdoor-inspector-body"><div class="outdoor-place-heading"><h4 data-outdoor-name>${escapeHtml(selected.name)}</h4><span data-outdoor-district>${escapeHtml(selected.district)}</span></div><div data-outdoor-metrics>${renderMetrics(selected, 'balanced')}</div></div>
    </aside>
    <div class="outdoor-map-controls" role="group" aria-label="Масштаб карты"><button type="button" data-outdoor-zoom="in" aria-label="Приблизить карту">+</button><button type="button" data-outdoor-zoom="out" aria-label="Отдалить карту">−</button><button class="outdoor-map-reset" type="button" data-outdoor-reset>Все точки</button></div>
    <div class="outdoor-map-footer"><span class="outdoor-map-hint">Выберите конструкцию на карте</span><span class="outdoor-map-credits"><a href="https://commons.wikimedia.org/wiki/File:Moscow_Russia_street_map.svg" target="_blank" rel="noopener noreferrer">Карта: К. Шрайбер</a><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a></span></div>
    <dialog class="outdoor-location-dialog" data-outdoor-dialog aria-label="Показатели рекламной конструкции"><button type="button" class="outdoor-detail-close" data-outdoor-detail-close>Закрыть</button><div data-outdoor-dialog-body></div></dialog>
    <p class="visually-hidden" data-outdoor-status role="status" aria-live="polite"></p>
  </section>`;
}

export function initOutdoorLocations() {
  const root = document.querySelector('.outdoor-locations');
  if (!root) return;
  const viewport = root.querySelector('[data-outdoor-map]');
  const world = root.querySelector('[data-outdoor-world]');
  const pins = [...root.querySelectorAll('[data-outdoor-location]')];
  const select = root.querySelector('[data-outdoor-select]');
  const image = root.querySelector('[data-outdoor-image]');
  const status = root.querySelector('[data-outdoor-status]');
  const dialog = root.querySelector('[data-outdoor-dialog]');
  const positions = new Map(outdoorLocations.map(location => [location.id, locationMapPoint(location)]));
  let selected = outdoorLocations[0];
  let profile = 'balanced';
  let scale = 1;
  let baseScale = 1;
  let x = 0;
  let y = 0;
  let drag = null;
  let dimensions = '';

  function applyCamera() {
    x = Math.max(Math.min(0, viewport.clientWidth - outdoorMap.worldWidth * scale), Math.min(0, x));
    y = Math.max(Math.min(0, viewport.clientHeight - outdoorMap.worldHeight * scale), Math.min(0, y));
    world.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    pins.forEach(pin => {
      const point = positions.get(pin.dataset.outdoorLocation);
      // Separate nearby surfaces at the initial phone zoom level.
      const [dx, dy] = viewport.clientWidth <= 1000 ? compactPinOffsets[pin.dataset.outdoorLocation] ?? [0, 0] : [0, 0];
      const pinX = point.x * scale + x + dx;
      pin.style.left = `${pinX}px`;
      pin.style.top = `${point.y * scale + y + dy}px`;
      pin.classList.toggle('is-edge-left', pinX < 100);
      pin.classList.toggle('is-edge-right', pinX > viewport.clientWidth - 100);
    });
    root.querySelector('[data-outdoor-zoom="in"]').disabled = scale >= baseScale * 2.8 - .001;
    root.querySelector('[data-outdoor-zoom="out"]').disabled = scale <= baseScale * .8 + .001;
  }

  function mapArea() {
    const width = viewport.clientWidth, height = viewport.clientHeight;
    const compact = innerWidth <= 1000;
    return { left: compact ? 48 : Math.min(300, width * .23), top: compact ? 100 : 180,
      right: compact ? width - 48 : width - root.querySelector('.outdoor-inspector').offsetWidth - 65,
      bottom: height - (compact ? 70 : 75) };
  }

  function fit() {
    root.style.setProperty('--outdoor-map-top', `${viewport.offsetTop}px`);
    const area = mapArea();
    const points = [...positions.values()];
    const left = Math.min(...points.map(point => point.x));
    const right = Math.max(...points.map(point => point.x));
    const top = Math.min(...points.map(point => point.y));
    const bottom = Math.max(...points.map(point => point.y));
    baseScale = Math.min((area.right - area.left) / (right - left), (area.bottom - area.top) / (bottom - top));
    scale = baseScale;
    x = (area.left + area.right) / 2 - (left + right) / 2 * scale;
    y = (area.top + area.bottom) / 2 - (top + bottom) / 2 * scale;
    applyCamera();
  }

  function zoom(direction) {
    const next = Math.max(baseScale * .8, Math.min(baseScale * 2.8, scale * direction));
    const area = mapArea();
    const anchorX = (area.left + area.right) / 2, anchorY = (area.top + area.bottom) / 2;
    x = anchorX - (anchorX - x) * next / scale;
    y = anchorY - (anchorY - y) * next / scale;
    scale = next;
    applyCamera();
  }

  function updateMetrics() {
    root.querySelector('[data-outdoor-metrics]').innerHTML = renderMetrics(selected, profile);
    pins.forEach(pin => {
      const location = outdoorLocations.find(item => item.id === pin.dataset.outdoorLocation);
      const score = locationScore(location, profile);
      pin.dataset.level = level(score);
      pin.setAttribute('aria-label', `${location.name}: приоритет ${score} из 100`);
      pin.querySelector('.outdoor-pin-score').textContent = score;
    });
  }

  function choose(id) {
    const location = outdoorLocations.find(item => item.id === id);
    if (!location) return;
    selected = location;
    root.dataset.selectedOutdoor = id;
    select.value = id;
    image.src = location.image;
    image.alt = `Рекламная конструкция: ${location.name}`;
    root.querySelector('[data-outdoor-name]').textContent = location.name;
    root.querySelector('[data-outdoor-district]').textContent = location.district;
    root.querySelector('[data-outdoor-format]').textContent = location.format;
    pins.forEach(pin => pin.setAttribute('aria-pressed', String(pin.dataset.outdoorLocation === id)));
    updateMetrics();
    status.textContent = `${location.name}. Видимость ${location.visibility} из 100. Приоритет ${locationScore(location, profile)} из 100.`;
    if (dialog.open) fillDialog();
  }

  function fillDialog() {
    const content = root.querySelector('.outdoor-inspector').cloneNode(true);
    const menu = content.querySelector('select');
    menu.id = 'outdoor-mobile-location-select';
    menu.value = selected.id;
    content.querySelector('label').htmlFor = menu.id;
    dialog.querySelector('[data-outdoor-dialog-body]').replaceChildren(content);
  }

  root.addEventListener('click', event => {
    const pin = event.target.closest('[data-outdoor-location]');
    if (pin) {
      choose(pin.dataset.outdoorLocation);
      if (innerWidth <= 1000) { fillDialog(); dialog.showModal(); }
    }
    if (event.target.closest('[data-outdoor-detail-close]')) dialog.close();
    const audience = event.target.closest('[data-outdoor-profile]');
    if (audience) {
      profile = audience.dataset.outdoorProfile;
      root.querySelectorAll('[data-outdoor-profile]').forEach(button => button.setAttribute('aria-pressed', String(button === audience)));
      updateMetrics();
      status.textContent = `Аудитория: ${outdoorProfiles.find(item => item.id === profile).label}. Приоритет ${locationScore(selected, profile)} из 100.`;
    }
    const control = event.target.closest('[data-outdoor-zoom]');
    if (control) zoom(control.dataset.outdoorZoom === 'in' ? 1.25 : .8);
    if (event.target.closest('[data-outdoor-reset]')) fit();
  });
  root.addEventListener('change', event => {
    if (event.target.matches('[data-outdoor-select]')) choose(event.target.value);
  });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  window.addEventListener('resize', () => { if (innerWidth > 1000 && dialog.open) dialog.close(); });
  viewport.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('button')) return;
    drag = { x: event.clientX, y: event.clientY, cameraX: x, cameraY: y };
    viewport.setPointerCapture(event.pointerId);
    viewport.classList.add('is-dragging');
  });
  viewport.addEventListener('pointermove', event => {
    if (!drag) return;
    x = drag.cameraX + event.clientX - drag.x;
    y = drag.cameraY + event.clientY - drag.y;
    applyCamera();
  });
  const endDrag = () => { drag = null; viewport.classList.remove('is-dragging'); };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);
  viewport.addEventListener('lostpointercapture', endDrag);
  viewport.addEventListener('keydown', event => {
    if (event.target !== viewport) return;
    if (['+', '=', '-', 'Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) event.preventDefault();
    if (event.key === '+' || event.key === '=') zoom(1.25);
    else if (event.key === '-') zoom(.8);
    else if (event.key === 'Escape') fit();
    else if (event.key.startsWith('Arrow')) {
      if (event.key === 'ArrowLeft') x += 60;
      if (event.key === 'ArrowRight') x -= 60;
      if (event.key === 'ArrowUp') y += 60;
      if (event.key === 'ArrowDown') y -= 60;
      applyCamera();
    }
  });
  new ResizeObserver(() => {
    const next = `${viewport.clientWidth}/${viewport.clientHeight}`;
    if (next !== dimensions) { dimensions = next; fit(); }
  }).observe(viewport);
  root.dataset.selectedOutdoor = selected.id;
  document.fonts.ready.then(fit);
  fit();
}
