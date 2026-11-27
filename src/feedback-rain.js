import { escapeHtml } from './utils.js';

// Written examples for the decorative feed, not customer data or project metrics.
const reviews = [
  { name: 'Анна К.', category: 'Кофейня', text: 'Кофе горячий, круассан ещё тёплый. Хорошее начало дня.', stars: 5, photo: 'coffee' },
  { name: 'Михаил С.', category: 'Банковское приложение', text: 'После обновления не могу найти историю переводов. Раньше было удобнее.', reaction: 'down', count: 8 },
  { name: 'Елена М.', category: 'Доставка еды', text: 'Привезли вовремя, всё аккуратно упаковано. Закажу ещё.', stars: 5, photo: 'delivery' },
  { name: 'Игорь А.', category: 'Наушники', text: 'Лёгкие и удобно сидят. Заряда хватает на несколько рабочих дней.', stars: 4, photo: 'headphones' },
  { name: 'Софья П.', category: 'Отель', text: 'Тихий номер и отличный завтрак. До центра можно дойти пешком.', reaction: 'up', count: 14, photo: 'hotel' },
  { name: 'Денис В.', category: 'Дебетовая карта', text: 'Кэшбэк пришёл вовремя, категории на следующий месяц понятные.', stars: 5, photo: 'bank-card' },
  { name: 'Ольга Н.', category: 'Маркетплейс', text: 'Коробка помята, а внутри другой размер. Оформила возврат.', reaction: 'down', count: 5, photo: 'parcel' },
  { name: 'Роман Д.', category: 'Домашний интернет', text: 'Вечером связь снова пропадает. Поддержка обещала разобраться.', stars: 2 },
  { name: 'Мария Л.', category: 'Такси', text: 'Водитель приехал быстро, в салоне чисто. Поездка прошла спокойно.', reaction: 'up', count: 11 },
  { name: 'Артём Б.', category: 'Кроссовки', text: 'Размер подошёл. Для долгих прогулок удобные, но шнурки короткие.', stars: 4, photo: 'sneakers' },
  { name: 'Виктория Е.', category: 'Поддержка банка', text: 'Пришлось повторять вопрос трём операторам. Очень долго ждала ответа.', reaction: 'down', count: 12 },
  { name: 'Павел Т.', category: 'Доставка продуктов', text: 'Овощи свежие, ничего не забыли. Курьер заранее позвонил.', stars: 5, photo: 'groceries' },
  { name: 'Алина Р.', category: 'Парикмахерская', text: 'Мастер услышала пожелания и не торопилась. Результатом довольна.', reaction: 'up', count: 7 },
  { name: 'Кирилл Ф.', category: 'Онлайн-подписка', text: 'Отмену подписки нашёл не сразу. Хотелось бы меньше лишних шагов.', stars: 2 },
  { name: 'Юлия О.', category: 'Кофейня', text: 'Понравился вкус, но заказ пришлось подождать. Внутри очень уютно.', stars: 4, photo: 'coffee' },
  { name: 'Алексей И.', category: 'Доставка еды', text: 'Порция хорошая, но приехала уже остывшей. Упаковка целая.', stars: 3, photo: 'delivery' },
  { name: 'Наталья Г.', category: 'Переводы', text: 'Перевод дошёл за пару секунд. Комиссию показали до подтверждения.', reaction: 'up', count: 9 },
  { name: 'Сергей У.', category: 'Наушники', text: 'Звук нравится, подключение быстрое. Чехол удобно брать с собой.', reaction: 'up', count: 6, photo: 'headphones' },
];

const maxColumns = 10;
const maxCardsPerColumn = 26;
const seeds = Array.from({ length: maxColumns }, (_, column) =>
  Array.from({ length: 8 }, (_, row) => (column * 7 + row * 5) % reviews.length));
const thumb = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 10v11H3V10h4Zm0 0 4-7c.5-1 2.5-.5 2.5 1V9H19a2 2 0 0 1 2 2.4l-1.5 7A2 2 0 0 1 17.5 20H7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function renderCard(review, id) {
  const initials = review.name.split(' ').map(part => part[0]).join('');
  const tone = review.stars ? (review.stars <= 2 ? 'down' : review.stars >= 4 ? 'up' : 'neutral') : review.reaction;
  const rating = review.stars
    ? `<span class="feedback-review-stars">${Array.from({ length: 5 }, (_, index) => `<span class="${index < review.stars ? 'is-filled' : ''}">★</span>`).join('')}</span>`
    : `<span class="feedback-review-vote is-${review.reaction}">${thumb}<span>${review.count}</span></span>`;
  return `<div class="feedback-review-slot" data-review-id="${id}"><article class="feedback-review-card" data-tone="${tone}">
    <header><span class="feedback-review-avatar">${escapeHtml(initials)}</span><div><strong>${escapeHtml(review.name)}</strong><span>${escapeHtml(review.category)}</span></div></header>
    <p>${escapeHtml(review.text)}</p>
    ${review.photo ? `<img class="feedback-review-photo" src="/images/feedback-review-${review.photo}.webp" width="240" height="84" alt="" decoding="async" />` : ''}
    <footer><span>Отзыв</span><span class="feedback-review-reaction">${rating}</span></footer>
  </article></div>`;
}

export function renderFeedbackRain() {
  return `<div class="feedback-review-rain" aria-hidden="true" inert><div class="feedback-review-columns">${seeds.map((items, column) => `<div class="feedback-review-column" data-review-column="${column}">${items.map((item, index) => renderCard(reviews[item], `initial-${column}-${index}`)).join('')}</div>`).join('')}</div></div>`;
}

export function initFeedbackRain(chapter) {
  const backdrop = chapter.querySelector('.feedback-review-rain');
  const control = chapter.querySelector('[data-feedback-flow-toggle]');
  if (!backdrop || !control) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const breakpoints = [640, 1100, 1599, 2199].map(width => matchMedia(`(max-width: ${width}px)`));
  const columnCount = () => breakpoints[0].matches ? 2 : breakpoints[1].matches ? 4 : breakpoints[2].matches ? 6 : breakpoints[3].matches ? 8 : 10;
  const actors = [...backdrop.querySelectorAll('[data-review-column]')].map((column, index) => ({
    column, index, cursor: (index * 5 + 4) % reviews.length, fillCursor: (index * 7 + 4) % reviews.length, timer: null, first: true,
  }));
  let visible = false;
  let preference = null;
  let arrivals = 0;
  let fillerId = 0;
  let pageActive = true;
  const enabled = () => preference ?? !reducedMotion.matches;
  const active = actor => enabled() && visible && !document.hidden && pageActive && actor.index < columnCount();

  function fillColumn(actor) {
    const column = actor.column;
    // Keep every column filled below the fold, including when cards have different heights.
    const target = chapter.clientHeight + 320;
    while (column.children.length > 1 && column.lastElementChild.offsetTop > target) column.lastElementChild.remove();
    while (column.offsetHeight < target && column.children.length < maxCardsPerColumn) {
      column.insertAdjacentHTML('beforeend', renderCard(reviews[actor.fillCursor], `fill-${++fillerId}`));
      actor.fillCursor = (actor.fillCursor + 5) % reviews.length;
    }
    while (column.children.length > maxCardsPerColumn) column.lastElementChild.remove();
  }

  function fillBackground() {
    actors.forEach(actor => {
      if (actor.index < columnCount()) fillColumn(actor);
      else actor.column.replaceChildren();
    });
    reconcile();
  }

  function stop(actor) {
    clearTimeout(actor.timer);
    actor.timer = null;
  }

  function arrive(actor) {
    const column = actor.column;
    const previous = [...column.children].map(element => ({ element, top: element.offsetTop }));
    const index = actor.cursor;
    actor.cursor = (index + 7) % reviews.length;
    arrivals += 1;
    column.insertAdjacentHTML('afterbegin', renderCard(reviews[index], `arrival-${arrivals}`));
    fillColumn(actor);
    chapter.dataset.feedbackArrivals = String(arrivals);
    if (reducedMotion.matches) return;
    previous.forEach(({ element, top }) => {
      if (element.isConnected) element.animate([
        { transform: `translateY(${top - element.offsetTop}px)` },
        { transform: 'translateY(0)' },
      ], { duration: 780, easing: 'cubic-bezier(.22, 1, .36, 1)' });
    });
    const incoming = column.firstElementChild;
    incoming.animate([
      { transform: 'translateY(-150px)', opacity: 0 },
      { transform: 'translateY(5px)', opacity: 1, offset: .82 },
      { transform: 'translateY(0)', opacity: 1 },
    ], { duration: 1050, easing: 'cubic-bezier(.22, 1, .36, 1)' });
    incoming.querySelector('.feedback-review-reaction').animate([
      { opacity: 0, transform: 'scale(.75)' },
      { opacity: 1, transform: 'scale(1)' },
    ], { delay: 1150, duration: 340, fill: 'backwards', easing: 'ease-out' });
  }

  function schedule(actor) {
    if (actor.timer !== null || !active(actor)) return;
    const delay = actor.first ? 650 + actor.index * 1379 % 4200 : 5200 + actor.index * 971 % 3200 + (actor.cursor % 3) * 430;
    actor.timer = setTimeout(() => {
      actor.timer = null;
      if (!active(actor)) return;
      actor.first = false;
      arrive(actor);
      schedule(actor);
    }, delay);
  }

  function reconcile() {
    actors.forEach(actor => active(actor) ? schedule(actor) : stop(actor));
    const running = actors.some(actor => actor.timer !== null);
    actors.forEach(actor => {
      actor.column.getAnimations({ subtree: true }).forEach(animation => active(actor) ? animation.play() : animation.pause());
    });
    chapter.dataset.feedbackFlowActive = String(running);
    control.setAttribute('aria-pressed', String(enabled()));
    control.textContent = enabled() ? 'Пауза фона' : 'Включить фон';
    control.title = enabled() ? 'Остановить появление отзывов' : 'Включить появление отзывов';
  }

  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    reconcile();
  }).observe(chapter);
  control.addEventListener('click', () => { preference = !enabled(); reconcile(); });
  reducedMotion.addEventListener('change', reconcile);
  breakpoints.forEach(breakpoint => breakpoint.addEventListener('change', fillBackground));
  new ResizeObserver(fillBackground).observe(chapter);
  document.fonts.ready.then(fillBackground);
  document.addEventListener('visibilitychange', reconcile);
  window.addEventListener('pagehide', () => { pageActive = false; reconcile(); });
  window.addEventListener('pageshow', () => { pageActive = true; reconcile(); });
  chapter.dataset.feedbackArrivals = '0';
  control.disabled = false;
  fillBackground();
}
