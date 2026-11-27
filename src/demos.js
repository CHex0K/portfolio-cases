import { escapeHtml } from './utils.js';
import { telemetrySamples, fieldRoute, reviewProducts, reviewTopics, sentimentNames, wildlifeEvents, paymentProviders } from './data/demo-data.js';
import { telemetryAt, selectReviews, evaluatePayment, formatMoney } from './demo-logic.js';
import { renderKnowledgeGallery, initKnowledgeGallery } from './knowledge-gallery.js';
import { initPaymentGallery } from './payment-gallery.js';
import './case-demos.css';
import './agro-demo.css';
import './feedback-demo.css';
import './payment-gallery.css';
export { chooseRoute } from './demo-logic.js';

const demoFooter = text => `<footer class="workbench-footer">${text}</footer>`;
const header = (title, detail = '') => `<header class="workbench-header"><h3>${title}</h3>${detail}</header>`;
const shell = (id, content) => `<section id="demo-${id}" class="case-workbench ${id}-workbench" aria-label="${{ knowledge: 'Демонстрация поиска по документам', agro: 'Демонстрация анализа телеметрии', feedback: 'Демонстрация анализа отзывов', wildlife: 'Демонстрация разбора фотоловушки', payments: 'Симулятор маршрутизации выплат' }[id]}">${content}</section>`;
const pressed = (selected, value) => `aria-pressed="${selected === value}"`;
let feedbackState = { product: 'card', topic: 'app', sentiment: 'all' };
let paymentState = { amount: 12500, providers: paymentProviders.map(item => ({ ...item })), history: [], sequence: 0 };

const chartX = index => 30 + index / 47 * 450;
const chartY = value => 162 - (value - 60) / 55 * 140;
const temperaturePath = telemetrySamples.map((item, index) => `${index ? 'L' : 'M'}${chartX(index)},${chartY(item.temperature)}`).join(' ');
function renderAgro() {
  const sample = telemetryAt(30);
  return shell('agro', `${header('Трактор Т-04', '<span>Смена 08:00–08:47</span>')}
    <img class="agro-leaf-shadow" src="/images/agro-leaf-shadow.webp" alt="" aria-hidden="true" width="2172" height="724" loading="lazy" />
    <div class="telemetry-layout"><div class="field-observer"><div class="field-map"><svg viewBox="0 0 320 189" role="img" aria-label="Демонстрационная фотокарта поля с маршрутом трактора"><defs><clipPath id="agro-map-crop"><rect x="0" y="57" width="320" height="132" rx="4" /></clipPath></defs><path class="field-parcel parcel-one" d="M0 0H153V51H0Z"/><path class="field-parcel parcel-two" d="M159 0H320V51H159Z"/><image href="/images/agro-aerial-field.webp" x="0" y="57" width="320" height="132" preserveAspectRatio="xMidYMid slice" clip-path="url(#agro-map-crop)" /><text x="12" y="29">Участок 1</text><text x="171" y="29">Участок 2</text><text class="field-map-label" x="12" y="180">Поле 4</text><g transform="scale(1 .87)"><polyline class="field-route" points="${fieldRoute}"/><circle id="tractor-location" cx="${sample.point[0]}" cy="${sample.point[1]}" r="5"/></g></svg></div><div class="map-caption"><span>Маршрут смены</span><span id="tractor-time">${sample.time}</span></div><p>Положение на схеме меняется вместе с показаниями.</p></div>
    <div class="telemetry-chart"><h4>Температура двигателя</h4><svg viewBox="0 0 500 195" preserveAspectRatio="none" role="img" aria-label="Учебная телеметрия: рост температуры на 30–36-й минуте"><rect class="anomaly-window" x="${chartX(30)}" y="18" width="${chartX(36) - chartX(30)}" height="145"/>${[60, 80, 100].map(value => `<path class="chart-rule" d="M30 ${chartY(value)}H480"/><text x="2" y="${chartY(value) + 4}">${value}</text>`).join('')}<text x="2" y="14">°C</text><path class="temperature-path" d="${temperaturePath}"/><line id="telemetry-cursor" x1="${chartX(32)}" x2="${chartX(32)}" y1="18" y2="163"/><circle id="temperature-point" cx="${chartX(32)}" cy="${chartY(sample.temperature)}" r="4"/><text x="30" y="187">08:00</text><text x="227" y="187">08:24</text><text x="441" y="187">08:47</text></svg>
      <div class="telemetry-seek"><button id="telemetry-play" class="text-action" type="button" aria-pressed="false">Просмотреть смену</button><label for="telemetry-time" class="visually-hidden">Момент смены</label><input id="telemetry-time" type="range" min="0" max="47" value="30" /><output id="telemetry-clock" for="telemetry-time">${sample.time}</output></div>
      <dl class="telemetry-values"><div><dt>Температура</dt><dd id="engine-temperature">${sample.temperature} °C</dd></div><div><dt>Обороты</dt><dd id="engine-rpm">${sample.rpm} об/мин</dd></div><div><dt>Нагрузка</dt><dd id="engine-load">${sample.load}%</dd></div></dl>
    </div></div>
    <div class="telemetry-scenarios" role="group" aria-label="Пример режима работы"><button class="text-action" type="button" data-telemetry="17">Штатная работа</button><button class="text-action" type="button" data-telemetry="32">Рост температуры</button></div>
    <p class="telemetry-assessment" id="telemetry-assessment" role="status">Температура выше обычного диапазона. Эпизод выделен для проверки, причина неисправности не установлена.</p>
    ${demoFooter('Демо · синтетическая телеметрия и схема поля')}`);
}

function sentimentBar(reviews, label = '') {
  return `<div class="sentiment-bar" role="img" aria-label="${escapeHtml(label || `Распределение ${reviews.length} отзывов по тональности`)}">${['positive', 'negative', 'neutral'].map(key => `<span class="sentiment-${key}" style="flex:${reviews.filter(item => item.sentiment === key).length}"></span>`).join('')}</div>`;
}
function feedbackContent() {
  const selection = selectReviews(feedbackState.product, feedbackState.topic, feedbackState.sentiment);
  const topic = reviewTopics.find(item => item.id === feedbackState.topic);
  return `<div class="review-overview"><span>${selection.productReviews.length} учебных отзывов</span>${sentimentBar(selection.productReviews)}<div class="sentiment-filters" role="group" aria-label="Фильтр тональности"><button type="button" data-sentiment="all" ${pressed(feedbackState.sentiment, 'all')}>Все</button>${Object.entries(sentimentNames).map(([id, label]) => `<button type="button" data-sentiment="${id}" ${pressed(feedbackState.sentiment, id)}><i class="sentiment-${id}" aria-hidden="true"></i>${label} <span>${selection.counts[id]}</span></button>`).join('')}</div></div>
    <div class="review-analysis"><aside class="review-topics"><h4>Темы отзывов</h4>${reviewTopics.map(item => { const rows = selection.productReviews.filter(review => review.topic === item.id); return `<button type="button" data-review-topic="${item.id}" ${pressed(feedbackState.topic, item.id)}><span><strong>${item.label}</strong><small>${rows.length}</small></span>${sentimentBar(rows, `Тема ${item.label}: ${rows.length} отзыва`)}</button>`; }).join('')}
      <div class="review-dynamics"><h5>Динамика по неделям</h5><div class="week-columns">${[0, 1, 2, 3].map(week => { const rows = selection.productReviews.filter(item => item.week === week); return `<div><div class="week-stack" role="img" aria-label="Неделя ${week + 1}: ${rows.length} отзыва">${['positive', 'negative', 'neutral'].map(key => `<span class="sentiment-${key}" style="--review-count:${rows.filter(item => item.sentiment === key).length}"></span>`).join('')}</div><span>Нед. ${week + 1}</span></div>`; }).join('')}</div></div>
    </aside><div class="review-detail"><div class="review-detail-heading"><h4>${topic.label}</h4><span>${selection.visible.length} из ${selection.topicReviews.length}</span></div><p class="review-topic-detail">${topic.detail}</p><div class="review-quotes" aria-live="polite">${selection.visible.length ? selection.visible.map(item => `<blockquote><p>«${escapeHtml(item.text)}»</p><footer><span class="tone-label tone-${item.sentiment}">${sentimentNames[item.sentiment]}</span><span>Неделя ${item.week + 1} · #${String(item.id).padStart(2, '0')}</span></footer></blockquote>`).join('') : '<p class="demo-empty">В этой теме нет отзывов с выбранной тональностью. Выберите «Все» или другую тему.</p>'}</div></div></div>`;
}
function renderFeedback() {
  return shell('feedback', `${header('Отзывы о продуктах', `<label class="visually-hidden" for="review-product">Банковский продукт</label><select id="review-product">${reviewProducts.map(item => `<option value="${item.id}">${item.label}</option>`).join('')}</select>`)}<div class="review-content workbench-scroll" data-lenis-prevent>${feedbackContent()}</div>${demoFooter('Демо · отзывы написаны для примера и не принадлежат реальным клиентам')}`);
}

function wildlifeStill(item, annotated = true) {
  const box = item.bounds;
  return `<div class="camera-still" role="img" aria-label="Сгенерированный пример: ${item.label.toLowerCase()} на лесной тропе"><img src="/images/wildlife-samples.webp" width="1536" height="1024" class="camera-atlas" style="left:${-item.column * 100}%;top:${-item.row * 100}%" alt="" loading="lazy" /><div class="camera-timestamp">КАМЕРА 04 <time>${item.time}</time></div>${box ? `<div class="camera-detection" ${annotated ? '' : 'hidden'} style="left:${box[0] * 100}%;top:${box[1] * 100}%;width:${box[2] * 100}%;height:${box[3] * 100}%"><span>${item.label}</span></div>` : '<span class="camera-empty-label">Животное не обнаружено</span>'}</div>`;
}
function renderWildlife() {
  return shell('wildlife', `${header('Фотоловушка', '<span>Лесной участок · камера 04</span>')}<div class="camera-layout"><div class="camera-view">${wildlifeStill(wildlifeEvents[0])}<div class="camera-timeline" role="group" aria-label="Кадры наблюдений">${wildlifeEvents.map((item, index) => `<button type="button" data-camera-event="${index}" ${pressed(0, index)} aria-label="${item.label}, ${item.time}"><span class="camera-timeline-segment ${item.animal ? 'has-animal' : ''}"></span><time>${item.time.slice(0, 5)}</time></button>`).join('')}</div><label class="camera-annotation"><input id="camera-annotation" type="checkbox" checked />Показать разметку</label></div>
    <aside class="camera-events"><h4>Наблюдения <span>4</span></h4>${wildlifeEvents.map((item, index) => `<button type="button" data-camera-event="${index}" ${pressed(0, index)}><time>${item.time}</time><strong>${item.label}</strong><span>${item.duration ? `${item.duration} с` : 'Без события'}</span></button>`).join('')}<p id="camera-event-description" aria-live="polite">Олень · пример эпизода длительностью 17 секунд.</p></aside></div>${demoFooter('Демо · кадры сгенерированы, события и разметка подготовлены для примера')}`);
}

function routingBoard() {
  const result = evaluatePayment(paymentState.providers, paymentState.amount);
  return `<div class="payout-source">Выплата<strong>${result.valid ? formatMoney(paymentState.amount) : 'Проверьте сумму'}</strong></div><svg class="payout-routes" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">${result.candidates.map((item, index) => `<path class="payout-route ${item.id === result.selected?.id ? 'is-selected' : ''}" d="M175 150 C270 150 270 ${50 + index * 100} 375 ${50 + index * 100}"/>`).join('')}</svg><div class="payout-providers">${result.candidates.map(item => `<div class="payout-provider ${item.id === result.selected?.id ? 'is-selected' : ''}"><label><input type="checkbox" data-provider="${item.id}" ${item.available ? 'checked' : ''} aria-label="${item.name} доступен" /><span><strong>${item.name}</strong><small>${item.id === result.selected?.id ? 'Выбран для выплаты' : item.reason}</small></span></label><div><small>Остаток лимита</small><strong>${formatMoney(item.remaining)}</strong></div></div>`).join('')}</div>`;
}
function paymentExplanation() {
  const result = evaluatePayment(paymentState.providers, paymentState.amount);
  if (!result.valid) return 'Введите целую сумму от 100 до 100 000 ₽.';
  if (!result.selected) return 'Допустимого маршрута нет: проверьте доступность партнёров и остатки лимитов.';
  const excluded = result.candidates.filter(item => item.id !== result.selected.id && item.reason !== 'Условия соблюдены');
  return `${result.selected.name} выбран: доступен, лимита достаточно.${excluded.length ? ` Исключены: ${excluded.map(item => `${item.id} — ${item.reason.toLowerCase()}`).join('; ')}.` : ' Использован первый допустимый маршрут.'}`;
}
function paymentHistory() {
  return paymentState.history.length ? `<ol class="payout-history">${paymentState.history.slice(-3).reverse().map(item => `<li><span>${item.id}</span><strong>${formatMoney(item.amount)}</strong><span>${item.provider} · проведено в демо</span></li>`).join('')}</ol>` : '<p class="payment-empty">Проведите демо-выплату, чтобы увидеть решение в журнале.</p>';
}
function paymentBody() {
  const result = evaluatePayment(paymentState.providers, paymentState.amount);
  return `${header('Маршрутизация выплат', '<span>Симулятор</span>')}
    <div class="payout-controls">
      <label for="payout-amount">Сумма выплаты <span><input id="payout-amount" type="number" min="100" max="100000" step="1" value="${paymentState.amount}" aria-describedby="payment-decision" />₽</span></label>
      <div role="group" aria-label="Сценарий доступности"><button class="text-action" type="button" data-payment-scenario="normal">Обычный режим</button><button class="text-action" type="button" data-payment-scenario="failover">Отказ основного</button></div>
    </div>
    <p class="payout-checkbox-note">Флажок: провайдер доступен</p>
    <div class="payout-board">${routingBoard()}</div>
    <p id="payment-decision" class="payment-decision" role="status">${paymentExplanation()}</p>
    <div class="payout-actions"><button id="simulate-payment" class="workbench-action" type="button" ${result.selected ? '' : 'disabled'}>Провести демо-выплату</button><button id="reset-payments" class="text-action" type="button">Сбросить</button></div>
    <div id="payment-log" class="payment-log" aria-live="polite">${paymentHistory()}</div>
    ${demoFooter('Демо · расчёт выполняется на условных лимитах, деньги не переводятся')}`;
}

export function renderDemo(slug) {
  return ({ knowledge: renderKnowledgeGallery, agro: renderAgro, feedback: renderFeedback, wildlife: renderWildlife, payments: () => shell('payments', paymentBody()) }[slug])?.() || '';
}

function initAgro() {
  const root = document.querySelector('#demo-agro');
  const range = root.querySelector('#telemetry-time');
  const play = root.querySelector('#telemetry-play');
  let timer = null;
  function stop() { clearInterval(timer); timer = null; play.setAttribute('aria-pressed', 'false'); play.textContent = 'Просмотреть смену'; }
  function update() {
    const index = Number(range.value);
    const sample = telemetryAt(index);
    range.style.setProperty('--seek-progress', `${index / 47 * 100}%`);
    range.setAttribute('aria-valuetext', `${sample.time}, ${sample.temperature} °C`);
    root.querySelectorAll('[data-telemetry]').forEach(button => {
      const active = button.dataset.telemetry === '17' ? sample.temperature <= 95 : sample.temperature > 95;
      button.setAttribute('aria-pressed', String(active));
    });
    root.querySelector('#engine-temperature').textContent = `${sample.temperature} °C`;
    root.querySelector('#engine-rpm').textContent = `${sample.rpm} об/мин`;
    root.querySelector('#engine-load').textContent = `${sample.load}%`;
    root.querySelector('#telemetry-clock').textContent = sample.time;
    root.querySelector('#tractor-time').textContent = sample.time;
    root.querySelector('#tractor-location').setAttribute('cx', sample.point[0]);
    root.querySelector('#tractor-location').setAttribute('cy', sample.point[1]);
    const cursor = root.querySelector('#telemetry-cursor');
    cursor.setAttribute('x1', chartX(index)); cursor.setAttribute('x2', chartX(index));
    const point = root.querySelector('#temperature-point');
    point.setAttribute('cx', chartX(index)); point.setAttribute('cy', chartY(sample.temperature));
    root.querySelector('#telemetry-assessment').textContent = sample.temperature > 95
      ? 'Температура выше обычного диапазона. Эпизод выделен для проверки, причина неисправности не установлена.'
      : 'Показания в обычном диапазоне учебной смены. Сравните их с эпизодом роста температуры.';
  }
  range.addEventListener('input', () => { stop(); update(); });
  root.querySelectorAll('[data-telemetry]').forEach(button => button.addEventListener('click', () => { stop(); range.value = button.dataset.telemetry; update(); }));
  play.addEventListener('click', () => {
    if (timer) { stop(); return; }
    range.value = 0;
    update();
    play.setAttribute('aria-pressed', 'true'); play.textContent = 'Остановить';
    timer = setInterval(() => { range.value = Number(range.value) + 1; update(); if (Number(range.value) >= 47) stop(); }, 220);
  });
  document.addEventListener('portfolio:chapterchange', event => { if (event.detail.id !== 'agro') stop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  update();
}

function initFeedback() {
  const root = document.querySelector('#demo-feedback');
  const update = () => { root.querySelector('.review-content').innerHTML = feedbackContent(); };
  root.querySelector('#review-product').addEventListener('change', event => { feedbackState.product = event.target.value; update(); });
  root.addEventListener('click', event => {
    const topic = event.target.closest('[data-review-topic]');
    const sentiment = event.target.closest('[data-sentiment]');
    if (topic) feedbackState.topic = topic.dataset.reviewTopic;
    if (sentiment) feedbackState.sentiment = sentiment.dataset.sentiment;
    if (topic || sentiment) {
      update();
      root.querySelector(topic ? `[data-review-topic="${feedbackState.topic}"]` : `[data-sentiment="${feedbackState.sentiment}"]`)?.focus({ preventScroll: true });
    }
  });
}

function initWildlife() {
  const root = document.querySelector('#demo-wildlife');
  let selected = 0;
  const update = () => {
    const item = wildlifeEvents[selected];
    root.querySelector('.camera-still').outerHTML = wildlifeStill(item, root.querySelector('#camera-annotation').checked);
    root.querySelectorAll('[data-camera-event]').forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.cameraEvent) === selected));
    root.querySelector('#camera-event-description').textContent = item.animal ? `${item.label} · пример эпизода длительностью ${item.duration} секунд.` : 'На этом учебном кадре животного нет. Событие не создаётся.';
  };
  root.addEventListener('click', event => { const button = event.target.closest('[data-camera-event]'); if (button) { selected = Number(button.dataset.cameraEvent); update(); } });
  root.querySelector('#camera-annotation').addEventListener('change', update);
}

function initPayments() {
  const root = document.querySelector('#demo-payments');
  function update() {
    root.querySelector('.payout-board').innerHTML = routingBoard();
    root.querySelector('#payment-decision').textContent = paymentExplanation();
    root.querySelector('#simulate-payment').disabled = !evaluatePayment(paymentState.providers, paymentState.amount).selected;
    root.querySelector('#payment-log').innerHTML = paymentHistory();
  }
  root.addEventListener('input', event => { if (event.target.id === 'payout-amount') { paymentState.amount = Number(event.target.value); update(); } });
  root.addEventListener('change', event => {
    const provider = paymentState.providers.find(item => item.id === event.target.dataset.provider);
    if (provider) { provider.available = event.target.checked; update(); root.querySelector(`[data-provider="${provider.id}"]`).focus({ preventScroll: true }); }
  });
  root.addEventListener('click', event => {
    const scenario = event.target.closest('[data-payment-scenario]');
    if (scenario) { paymentState.providers.forEach(item => { item.available = item.id !== 'A' || scenario.dataset.paymentScenario === 'normal'; }); update(); }
    if (event.target.closest('#simulate-payment')) {
      const result = evaluatePayment(paymentState.providers, paymentState.amount);
      if (!result.selected) return;
      paymentState.providers.find(item => item.id === result.selected.id).remaining -= paymentState.amount;
      paymentState.history.push({ id: `D-${String(++paymentState.sequence).padStart(3, '0')}`, amount: paymentState.amount, provider: result.selected.name });
      update();
    }
    if (event.target.closest('#reset-payments')) {
      paymentState = { amount: 12500, providers: paymentProviders.map(item => ({ ...item })), history: [], sequence: 0 };
      root.innerHTML = paymentBody(); root.querySelector('#reset-payments').focus({ preventScroll: true });
    }
  });
}

export function initDemos(motion) {
  initKnowledgeGallery(motion); initAgro(); initFeedback(); initWildlife(); initPayments(); initPaymentGallery(motion);
}

