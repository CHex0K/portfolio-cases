import { product, marketProducts, dailyMetrics, metrics, benchmark, recommendations } from './data.js';

const rubles = new Intl.NumberFormat('ru-RU');
const decimals = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat('ru-RU', { style: 'percent', maximumFractionDigits: 0 });
const check = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m4 10 4 4 8-8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const icons = {
  product: '<path d="m3 6 7-4 7 4v8l-7 4-7-4V6Zm0 0 7 4 7-4M10 10v8M6.5 4l7 4"/>',
  market: '<path d="M3 17V9h3v8H3Zm6 0V5h3v12H9Zm6 0V2h3v15h-3Z"/>',
  content: '<rect x="4" y="2" width="12" height="16" rx="1"/><path d="M7 6h6M7 10h6M7 14h3"/>',
};
const tabs = [ ['product', 'Товар'], ['market', 'Рынок'], ['content', 'Контент'] ];
const navigation = document.querySelector('#navigation');
const content = document.querySelector('#content');
const status = document.querySelector('#status');
let selectedProduct = product.id;

function heading(title, subtitle = '') {
  return `<div class="page-heading"><h1>${title}</h1>${subtitle ? `<span>${subtitle}</span>` : ''}</div>`;
}

function orderChart() {
  const small = matchMedia('(max-width:640px)').matches;
  const width = small ? 300 : 600;
  const left = 29, right = width - 10, top = 12, bottom = 145;
  const y = (value) => bottom - value / 20 * (bottom - top);
  const points = dailyMetrics.map((day, index) => `${left + index / 29 * (right - left)},${y(day.orders)}`);
  return `<svg class="chart" viewBox="0 0 ${width} 178" role="img" aria-label="Заказы по дням октября: от 6 до 15, всего ${metrics.orders}">${[0, 5, 10, 15, 20].map((value) => `<path d="M${left} ${y(value)}H${right}" class="grid-line"/><text x="${left - 8}" y="${y(value) + 4}" text-anchor="end">${value}</text>`).join('')}<path d="M${left} ${bottom}L${points.join(' L')}L${right} ${bottom}Z" class="area"/><polyline points="${points.join(' ')}" class="order-line"/>${[0, 9, 19, 29].map((index) => `<text x="${left + index / 29 * (right - left)}" y="168" text-anchor="${index === 0 ? 'start' : index === 29 ? 'end' : 'middle'}">${index + 1} окт</text>`).join('')}</svg>`;
}

function productView() {
  return `${heading(product.name, product.sku)}
    <div class="product-grid">
      <section class="product-card" aria-label="Загруженная карточка товара">
        <img class="product-photo" src="${product.image}" alt="Чёрный городской рюкзак с оранжевым язычком молнии" width="1000" height="1250" />
        <h2 class="listing-title">${product.title}</h2>
        <div class="price-line"><strong>${rubles.format(product.price)} ₽</strong><span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m10 2 2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L2.2 7.7l5.4-.8Z" fill="currentColor"/></svg>${decimals.format(product.rating)}</span></div>
        <dl class="specs"><div><dt>Объём</dt><dd>${product.volume} л</dd></div><div><dt>Ноутбук</dt><dd>${product.laptop}</dd></div><div><dt>Вес</dt><dd>${product.weight} г</dd></div><div><dt>Гарантия</dt><dd>${product.warranty} месяца</dd></div></dl>
      </section>
      <div class="analysis">
        <dl class="metrics"><div><dt>Заказы</dt><dd>${metrics.orders}</dd></div><div><dt>Выкупы</dt><dd>${metrics.buyouts}</dd></div><div><dt>Выручка</dt><dd>${(metrics.revenue / 1000000).toLocaleString('ru-RU', { maximumFractionDigits: 2 })} млн ₽</dd></div><div><dt>Конверсия</dt><dd>${decimals.format(metrics.conversion * 100)}%</dd></div></dl>
        <section class="orders"><h2>Заказы по дням</h2>${orderChart()}</section>
        <div class="findings">
          <section><h2>Отличия от рынка</h2><ul class="differences"><li>${check}<span>На ${percent.format(benchmark.lighter)} легче: ${product.weight} г против ${benchmark.weight} г</span></li><li>${check}<span>Гарантия ${product.warranty} мес. против ${benchmark.warranty}</span></li><li class="price-difference"><span class="comparison-mark" aria-hidden="true">+</span><span>Цена на ${percent.format(benchmark.premium)} выше медианы ${rubles.format(benchmark.price)} ₽</span></li></ul></section>
          <section><h2>Что улучшить</h2><ol class="improvements">${recommendations.map((item) => `<li>${item.title}</li>`).join('')}</ol><a class="content-link" href="#content">К подготовке контента <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></a></section>
        </div>
      </div>
    </div>`;
}

function scatterChart() {
  const small = matchMedia('(max-width:640px)').matches;
  const width = small ? 300 : 560;
  const left = 35, right = width - 20, bottom = 152, top = 16;
  const x = (value) => left + (value - 2000) / 3500 * (right - left);
  const y = (value) => bottom - value / 600 * (bottom - top);
  return `<svg class="chart scatter" viewBox="0 0 ${width} 190" role="img" aria-label="Цена и заказы ${marketProducts.length} рюкзаков. Выбранный товар выделен оранжевым.">${[0, 200, 400, 600].map((value) => `<path d="M${left} ${y(value)}H${right}" class="grid-line"/><text x="${left - 8}" y="${y(value) + 4}" text-anchor="end">${value}</text>`).join('')}${[2500, 3500, 4500, 5500].map((value) => `<text x="${x(value)}" y="177" text-anchor="${value === 5500 ? 'end' : 'middle'}">${rubles.format(value)} ₽</text>`).join('')}${marketProducts.map((item) => `<circle cx="${x(item.price)}" cy="${y(item.orders)}" r="${item.id === selectedProduct ? 6 : 4}" class="${item.id === selectedProduct ? 'selected-point' : 'market-point'}"><title>${item.name}: ${rubles.format(item.price)} ₽, ${item.orders} заказов</title></circle>`).join('')}</svg>`;
}

function marketView() {
  const selected = marketProducts.find((item) => item.id === selectedProduct);
  const closest = [...marketProducts].filter((item) => item.id !== product.id).sort((a, b) => Math.abs(a.price - product.price) - Math.abs(b.price - product.price)).slice(0, 5);
  const tableProducts = [...closest, marketProducts.find((item) => item.id === product.id)].sort((a, b) => a.price - b.price);
  return `${heading('Рынок городских рюкзаков', '18–22 л · 12 товаров')}
    <div class="market-summary"><section><h2>Цена и заказы</h2>${scatterChart()}</section><section class="market-notes"><dl><div><dt>Медианная цена</dt><dd>${rubles.format(benchmark.price)} ₽</dd></div><div><dt>Цена Nord 20</dt><dd>${rubles.format(product.price)} ₽ <span>+${percent.format(benchmark.premium)}</span></dd></div></dl><p>Nord 20 — легче большинства товаров в подборке. Цена выше медианы, поэтому вес и гарантию стоит объяснить в карточке.</p></section></div>
    <div class="market-table-wrap"><table class="market-table"><caption>Ближайшие по цене: 6 из 12 товаров</caption><thead><tr><th scope="col">Товар</th><th scope="col">Цена</th><th scope="col">Объём</th><th scope="col">Вес</th><th scope="col">Заказы</th><th scope="col">Рейтинг</th></tr></thead><tbody>${tableProducts.map((item) => `<tr class="${item.id === selectedProduct ? 'selected' : ''}"><th scope="row"><button type="button" data-select-product="${item.id}" aria-pressed="${item.id === selectedProduct}">${item.name}${item.id === product.id ? '<span class="own-product">Ваш товар</span>' : ''}</button></th><td>${rubles.format(item.price)} ₽</td><td>${item.volume} л</td><td>${item.weight} г</td><td>${item.orders}</td><td>${decimals.format(item.rating)}</td></tr>`).join('')}</tbody></table></div>
    <p class="selection-note">На графике: ${selected.name} · ${rubles.format(selected.price)} ₽ · ${selected.orders} заказов</p>`;
}

function contentView() {
  return `${heading('Контент карточки', product.name)}
    <div class="content-grid"><section class="copy-work"><h2>Название</h2><div class="before-copy"><span>Сейчас</span><p>${product.title}</p></div><div class="after-copy"><span>Новая формулировка</span><p>${product.improvedTitle}</p><button type="button" class="copy-button" data-copy="title">Скопировать</button></div><h2>Описание</h2><p class="old-description">${product.description}</p><div class="after-copy"><p>${product.improvedDescription}</p><button type="button" class="copy-button" data-copy="description">Скопировать описание</button></div></section>
    <section class="image-work"><h2>Изображения</h2><div class="image-pair"><figure><img src="${product.image}" alt="Исходное студийное фото рюкзака" width="1000" height="1250" /><figcaption>Исходное фото</figcaption></figure><figure><img src="${product.contextImage}" alt="Тот же рюкзак на скамье у современного городского здания" width="1000" height="1250" /><figcaption>Новый фон</figcaption></figure></div><a class="download-link" href="${product.contextImage}" download="nord-20-city.webp">Скачать изображение</a><h2 class="next-images-title">Что добавить в съёмку</h2><ol class="next-images"><li>Вид внутреннего отделения с ноутбуком.</li><li>Вид со спины: лямки и посадка.</li></ol><p class="image-note">Новый фон сохраняет сам товар. Дополнительные ракурсы нужны отдельными фотографиями.</p></section></div>`;
}

function render() {
  const view = tabs.some(([id]) => `#${id}` === location.hash) ? location.hash.slice(1) : 'product';
  navigation.innerHTML = tabs.map(([id, label]) => `<a href="#${id}" ${id === view ? 'aria-current="page"' : ''}><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true">${icons[id]}</svg><span>${label}</span></a>`).join('');
  document.body.dataset.view = view;
  content.innerHTML = view === 'market' ? marketView() : view === 'content' ? contentView() : productView();
}

document.addEventListener('click', async (event) => {
  const selected = event.target.closest('[data-select-product]');
  if (selected) {
    selectedProduct = selected.dataset.selectProduct;
    render();
    content.querySelector(`[data-select-product="${selectedProduct}"]`).focus({ preventScroll: true });
  }
  const copy = event.target.closest('[data-copy]');
  if (copy) {
    const text = copy.dataset.copy === 'title' ? product.improvedTitle : product.improvedDescription;
    try { await navigator.clipboard.writeText(text); copy.textContent = 'Скопировано'; status.textContent = 'Текст скопирован.'; }
    catch { status.textContent = 'Копирование недоступно. Выделите текст и скопируйте его вручную.'; }
  }
});
window.addEventListener('hashchange', () => { render(); scrollTo({ top: 0, behavior: 'instant' }); });
matchMedia('(max-width:640px)').addEventListener('change', render);
render();
