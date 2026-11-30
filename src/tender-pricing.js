import { escapeHtml } from './utils.js';
import { tenderSources, tenderSubject, tenderUnitPrice, tenderCalculation } from './data/tender-pricing.js';
import { initTenderGrounded } from './tender-grounded.js';

const money = value => value === null ? '—' : new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', minimumFractionDigits: 2 }).format(value / 100);
const number = value => new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value / 100);
const documentOrder = ['officemag', 'space', 'b2b', 'tektorg', 'iskra'];
const documents = documentOrder.map(id => tenderSources.find(source => source.id === id));
const shortName = source => source.id === 'space' ? 'Спейс' : source.id === 'iskra' ? 'ИП Искра' : source.supplier;
const packCount = quantity => `${quantity} ${quantity % 10 === 1 && quantity % 100 !== 11 ? 'упаковки' : 'упаковок'}`;

function sourceDetails(source, quantity) {
  if (source.id === 'officemag') return { price: `${money(tenderUnitPrice(source, quantity))} / уп.`, note: 'Цена с НДС. От 1 упаковки — 394 ₽, от 5 — 384 ₽, от 10 — 379 ₽.' };
  if (source.id === 'space') return { price: '2 160 ₽ ÷ 6 = 360 ₽ / уп.', note: 'Взята сумма строки с НДС. 295,08 ₽ в колонке цены указано без НДС.' };
  if (source.id === 'b2b') return { price: '125 167 ₽ за 350 упаковок', note: 'Начальная цена другой закупки, не предложение поставщика. В расчёт не включена.' };
  if (source.id === 'tektorg') return { price: '518 934,25 ₽ за закупку', note: 'Количество не извлечено. Цена упаковки неизвестна, источник исключён из расчёта.' };
  return { price: '350 ₽ / уп.', note: 'В документе нет даты и сведений о НДС. Цена требует уточнения.' };
}

function renderDocument(source, index, quantity) {
  const details = sourceDetails(source, quantity);
  return `<article class="tender-paper tender-paper-${source.id}" data-tender-paper="${source.id}" data-active="${index === 0}" style="--paper-depth:${index}" aria-hidden="${index !== 0}" ${index ? 'inert' : ''} aria-label="${escapeHtml(source.supplier)}, ${escapeHtml(source.kind)}">
    <header class="tender-paper-header"><span>${source.kind === 'КП' ? 'Коммерческое предложение' : source.kind === 'Каталог' ? 'Каталог поставщика' : 'Карточка закупки'}</span><span>${source.date}</span></header>
    <button class="tender-document-proof" type="button" data-tender-preview="${source.id}" aria-label="Открыть полный оригинал: ${escapeHtml(source.supplier)}">
      ${source.identityImage ? `<img class="tender-proof-identity" src="${source.identityImage}" width="${source.id === 'space' ? 1800 : 400}" height="${source.id === 'space' ? 256 : 75}" alt="Название в источнике: ${escapeHtml(source.supplier)}" loading="lazy" />` : `<strong class="tender-proof-heading">${source.supplier}</strong>`}
      <img class="tender-proof-content" src="${source.contentImage || source.image}" alt="${escapeHtml(source.title)}, цена из первоисточника" loading="lazy" />
      <span class="tender-proof-zoom" aria-hidden="true">⤢</span>
    </button>
    <div class="tender-paper-price"><strong data-tender-paper-price="${source.id}">${details.price}</strong><span class="tender-paper-stamp ${source.eligible ? '' : 'is-excluded'}">${source.eligible ? 'В расчёте' : 'На проверку'}</span></div>
    <p class="tender-paper-note">${details.note}</p>
    <footer class="tender-paper-footer"><a href="${source.url}" target="_blank" rel="noopener noreferrer">${source.domain}</a><span>${source.identityImage ? 'Фрагменты источника' : 'Снимок источника'}</span></footer>
  </article>`;
}

function renderCalculationDialog(quantity, result) {
  return `<dialog class="tender-calculation-dialog" aria-labelledby="tender-calculation-title"><header><h4 id="tender-calculation-title">Расчёт партии бумаги</h4><button type="button" data-tender-close>Закрыть ×</button></header>
    <div class="tender-calculation-content" data-lenis-prevent><p>${tenderSubject.title}. ${tenderSubject.specification}.</p>
      <label class="tender-quantity" for="tender-quantity">Количество упаковок<input id="tender-quantity" type="number" min="1" max="10000" step="1" required value="${quantity}" inputmode="numeric" data-tender-quantity /></label>
      <fieldset><legend>Предложения для расчёта</legend>${documents.filter(source => source.eligible).map(source => `<label class="tender-price-option"><input type="checkbox" data-tender-include="${source.id}" ${source.selected ? 'checked' : ''} /><span><strong>${source.supplier}</strong><small>${source.date}, НДС включён</small></span><strong data-tender-price="${source.id}">${money(tenderUnitPrice(source, quantity))}</strong></label>`).join('')}</fieldset>
      <div class="tender-dialog-totals"><span>Средняя цена упаковки</span><strong data-tender-dialog-mean>${money(result.mean)}</strong><small data-tender-formula>(${result.prices.map(number).join(' + ')}) ÷ ${result.prices.length}</small><span>Стоимость партии</span><strong data-tender-dialog-total>${money(result.total)}</strong></div>
      <button class="tender-export" type="button" data-tender-export>Скачать таблицу цен ↓</button>
    </div></dialog>`;
}

export function renderTenderPricing(project) {
  const quantity = tenderSubject.initialQuantity;
  const result = tenderCalculation(new Set(tenderSources.filter(source => source.selected).map(source => source.id)), quantity);
  return `<section class="chapter case-slot tender-pricing" id="${project.slug}" data-case-slot="${project.id}" aria-labelledby="title-${project.slug}">
    <div class="tender-world page-width">
      <div class="tender-case-copy"><div><span>Сбор и сравнение цен</span><h3 id="title-${project.slug}">Обоснование НМЦД.</h3></div><p>Собираю цены с закупочных площадок, из каталогов и коммерческих предложений. Привожу их к единице товара и сравниваю условия.</p><button class="button button-scene" type="button" data-case="${project.id}">Разобрать кейс <span aria-hidden="true">+</span></button></div>
      <div class="tender-case-stage">
        <img class="tender-physical-stage" src="/images/tender-unified-desk-v4.webp" width="1774" height="887" alt="" aria-hidden="true" loading="eager" />
        <div class="tender-archive">
          <div class="tender-archive-caption"><span>Документы источников</span><span>Бумага SvetoCopy, А4</span></div>
          <div class="tender-source-stack"><div class="tender-paper-deck" role="group" aria-label="Стопка из пяти документов с ценами">${documents.map((source, index) => renderDocument(source, index, quantity)).join('')}</div>
            <nav class="tender-document-tabs" aria-label="Выбрать документ">${documents.map((source, index) => `<button type="button" data-tender-source="${source.id}" aria-pressed="${index === 0}"><span>0${index + 1}</span>${shortName(source)}</button>`).join('')}</nav>
          </div>
          <div class="tender-document-navigation"><button type="button" data-tender-step="-1" aria-label="Предыдущий документ"><span aria-hidden="true">←</span> Назад</button><span data-tender-document-index>01 / 05</span><button type="button" data-tender-step="1" aria-label="Следующий документ">Дальше <span aria-hidden="true">→</span></button></div>
        </div>
        <div class="tender-counter-column">
          <div class="tender-counter-machine"><img class="tender-counter-housing" src="/images/tender-money-counter-v1.webp" width="1448" height="1086" alt="Счётчик банкнот с дисплеем результатов анализа источников" loading="lazy" />
            <div class="tender-counter-display" aria-label="Результат анализа пяти источников"><div class="tender-counter-count"><span>Проанализировано</span><strong>${tenderSources.length}<small>источников</small></strong></div><div class="tender-counter-winners"><span>Лучшие поставщики</span><button type="button" data-tender-source="officemag" aria-pressed="true">ОФИСМАГ</button><button type="button" data-tender-source="space" aria-pressed="false">Спейс</button></div></div>
            <div class="tender-machine-keys"><button type="button" data-tender-step="-1" title="Предыдущий документ" aria-label="Предыдущий документ">‹</button><button type="button" data-tender-step="1" title="Следующий документ" aria-label="Следующий документ">›</button><button type="button" data-tender-calculation-open title="Расчёт стоимости" aria-label="Открыть расчёт стоимости" aria-haspopup="dialog">Σ</button><button type="button" data-tender-export title="Скачать таблицу цен" aria-label="Скачать таблицу цен">↓</button></div>
          </div>
          <div class="tender-calculation-slip"><div><span>Средняя цена упаковки</span><strong data-tender-mean>${money(result.mean)}</strong></div><div><span data-tender-quantity-summary>Стоимость ${packCount(quantity)}</span><strong data-tender-total>${money(result.total)}</strong></div><button type="button" data-tender-calculation-open aria-haspopup="dialog">Расчёт</button></div>
        </div>
      </div>
    </div>
    <dialog class="tender-lightbox" aria-labelledby="tender-lightbox-title"><header><h4 id="tender-lightbox-title"></h4><button type="button" data-tender-close>Закрыть ×</button></header><div class="tender-lightbox-body" data-lenis-prevent><img alt="" data-tender-lightbox-image /></div></dialog>
    ${renderCalculationDialog(quantity, result)}
    <p class="visually-hidden" role="status" aria-live="polite" data-tender-status></p>
  </section>`;
}

export function initTenderPricing(motion) {
  const root = document.querySelector('.tender-pricing');
  if (!root) return;
  initTenderGrounded(root);
  const selected = new Set(tenderSources.filter(source => source.selected).map(source => source.id));
  const status = root.querySelector('[data-tender-status]');
  const quantityInput = root.querySelector('[data-tender-quantity]');
  let currentIndex = 0;
  let quantity = tenderSubject.initialQuantity;
  let returnFocus = null;

  function selectSource(id) {
    const index = documents.findIndex(source => source.id === id);
    if (index < 0) return;
    currentIndex = index;
    root.querySelectorAll('[data-tender-paper]').forEach(paper => {
      const order = documentOrder.indexOf(paper.dataset.tenderPaper);
      const depth = (order - currentIndex + documents.length) % documents.length;
      paper.style.setProperty('--paper-depth', depth);
      paper.dataset.active = String(depth === 0);
      paper.setAttribute('aria-hidden', String(depth !== 0));
      paper.inert = depth !== 0;
    });
    root.querySelectorAll('[data-tender-source]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tenderSource === id)));
    root.querySelector('[data-tender-document-index]').textContent = `${String(index + 1).padStart(2, '0')} / 05`;
    status.textContent = `Документ ${index + 1} из 5. ${documents[index].supplier}. ${sourceDetails(documents[index], quantity).price}`;
  }

  function calculate() {
    const result = tenderCalculation(selected, quantity);
    root.querySelectorAll('[data-tender-price]').forEach(element => {
      const source = tenderSources.find(item => item.id === element.dataset.tenderPrice);
      element.textContent = money(tenderUnitPrice(source, quantity));
    });
    root.querySelectorAll('[data-tender-paper-price]').forEach(element => {
      const source = tenderSources.find(item => item.id === element.dataset.tenderPaperPrice);
      element.textContent = sourceDetails(source, quantity).price;
      const stamp = element.closest('article').querySelector('.tender-paper-stamp');
      stamp.textContent = source.eligible ? selected.has(source.id) ? 'В расчёте' : 'Не выбрано' : 'На проверку';
    });
    root.querySelector('[data-tender-mean]').textContent = money(result.mean);
    root.querySelector('[data-tender-total]').textContent = money(result.total);
    root.querySelector('[data-tender-total]').classList.toggle('is-large', result.total >= 10000000);
    root.querySelector('[data-tender-dialog-mean]').textContent = money(result.mean);
    root.querySelector('[data-tender-dialog-total]').textContent = money(result.total);
    root.querySelector('[data-tender-formula]').textContent = result.prices.length ? `(${result.prices.map(number).join(' + ')}) ÷ ${result.prices.length}` : 'Отметьте хотя бы одно предложение.';
    root.querySelector('[data-tender-quantity-summary]').textContent = `Стоимость ${packCount(quantity)}`;
    status.textContent = result.total === null ? 'Нет выбранных цен для расчёта.' : `Стоимость партии: ${money(result.total)}.`;
  }

  function openDialog(dialog, trigger) {
    returnFocus = trigger;
    motion?.stop();
    dialog.showModal();
  }

  function exportTable() {
    const quote = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
    const rows = [['Источник', 'Тип', 'Дата', 'Цена за упаковку, руб.', 'В расчёте', 'Примечание', 'Ссылка'], ...tenderSources.map(source => [source.supplier, source.kind, source.date, tenderUnitPrice(source, quantity) === null ? '' : number(tenderUnitPrice(source, quantity)), selected.has(source.id) ? 'Да' : 'Нет', source.reason, source.url])];
    const csv = rows.map(row => row.map(quote).join(';')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tender-prices.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = 'Таблица цен выгружена.';
  }

  root.addEventListener('click', event => {
    const picker = event.target.closest('[data-tender-source]');
    if (picker) selectSource(picker.dataset.tenderSource);
    const step = event.target.closest('[data-tender-step]');
    if (step) selectSource(documentOrder[(currentIndex + Number(step.dataset.tenderStep) + documents.length) % documents.length]);
    const preview = event.target.closest('[data-tender-preview]');
    if (preview) {
      const source = tenderSources.find(item => item.id === preview.dataset.tenderPreview);
      const dialog = root.querySelector('.tender-lightbox');
      dialog.querySelector('h4').textContent = `${source.supplier}: ${source.title}`;
      dialog.querySelector('img').src = source.image;
      dialog.querySelector('img').alt = source.title;
      openDialog(dialog, preview);
    }
    const calculation = event.target.closest('[data-tender-calculation-open]');
    if (calculation) openDialog(root.querySelector('.tender-calculation-dialog'), calculation);
    const close = event.target.closest('[data-tender-close]');
    if (close) close.closest('dialog').close();
    if (event.target.closest('[data-tender-export]')) exportTable();
  });
  root.addEventListener('keydown', event => {
    if (!event.target.closest('.tender-document-tabs') || !['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? documents.length - 1 : (currentIndex + (event.key === 'ArrowDown' ? 1 : -1) + documents.length) % documents.length;
    selectSource(documentOrder[next]);
    root.querySelector(`.tender-document-tabs [data-tender-source="${documentOrder[next]}"]`).focus({ preventScroll: true });
  });
  root.addEventListener('change', event => {
    const checkbox = event.target.closest('[data-tender-include]');
    if (!checkbox) return;
    if (checkbox.checked) selected.add(checkbox.dataset.tenderInclude);
    else selected.delete(checkbox.dataset.tenderInclude);
    calculate();
  });
  quantityInput.addEventListener('input', () => {
    quantityInput.setAttribute('aria-invalid', String(!quantityInput.validity.valid));
    if (!quantityInput.validity.valid) {
      status.textContent = 'Укажите целое число от 1 до 10 000.';
      return;
    }
    quantity = Number(quantityInput.value);
    calculate();
  });
  quantityInput.addEventListener('blur', () => {
    if (!quantityInput.validity.valid) quantityInput.value = quantity;
    quantityInput.setAttribute('aria-invalid', 'false');
  });
  root.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('close', () => {
    motion?.start();
    returnFocus?.focus({ preventScroll: true });
  }));
}
