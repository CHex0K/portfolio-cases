import { createState, incidents, statusLabels, money, escapeHtml as e, selectRoute } from './data.js';

let state = createState();
let selectedId = 'TX-24867';
let query = '';
let status = 'all';
let pageIndex = 0;
let checkedAmount = null;
let notice = '';
const workspace = document.querySelector('#workspace');
const dialog = document.querySelector('#route-dialog');
const pageSize = () => innerWidth <= 700 ? 6 : 10;
const view = () => location.hash.slice(1) || 'routing';
const badge = (value, label = statusLabels[value]) => `<span class="status ${e(value)}">${e(label)}</span>`;
const providerStatus = provider => badge(!provider.available ? 'failed' : provider.health === 'degraded' ? 'processing' : 'completed', !provider.available ? 'Отключён' : provider.health === 'degraded' ? 'Нестабилен' : 'Доступен');
dialog.addEventListener('close', () => document.querySelector('[data-open-route]')?.focus({ preventScroll: true }));

function summary() {
  const done = state.transactions.filter(item => item.status === 'completed');
  return `<dl class="summary-strip"><div><dt>Выплачено</dt><dd>${money(done.reduce((sum, item) => sum + item.amount, 0))}</dd></div><div><dt>Успешно</dt><dd class="positive">${done.length}</dd></div><div><dt>В обработке</dt><dd class="pending">${state.transactions.filter(item => item.status === 'processing').length}</dd></div><div><dt>Ошибки</dt><dd class="negative">${state.transactions.filter(item => item.status === 'failed').length}</dd></div></dl>`;
}

function providersStrip() {
  return `<section class="provider-strip" aria-label="Доступные объёмы провайдеров">${state.providers.map(provider => `<article><div class="provider-heading"><strong>Провайдер ${provider.id}</strong>${providerStatus(provider)}</div><p class="provider-channel">${provider.channel}</p><div class="provider-balance">Доступно <strong>${money(provider.remaining)}</strong><span> из ${money(provider.limit)}</span></div><div class="capacity" aria-label="Доступно ${Math.round(provider.remaining / provider.limit * 100)} процентов"><span style="width:${provider.remaining / provider.limit * 100}%"></span></div><p class="latency">Ответ: ${provider.latency.toLocaleString('ru-RU')} мс <span>${Math.round(provider.remaining / provider.limit * 100)}%</span></p></article>`).join('')}</section>`;
}

function transactionDetail() {
  const item = state.transactions.find(item => item.id === selectedId) || state.transactions[0];
  const fallbackReason = item.fallback ? `${e(item.fallback)}${item.fallback.startsWith('TIMEOUT') || item.fallback.startsWith('HTTP') ? ' у A' : ''}` : '';
  return `<section class="transaction-detail"><h3>Транзакция <span class="mono">${item.id}</span></h3><dl><div><dt>Статус</dt><dd>${badge(item.status)}</dd></div><div><dt>Сумма</dt><dd>${money(item.amount)}</dd></div><div><dt>Провайдер</dt><dd>Провайдер ${item.provider}</dd></div><div><dt>Получатель</dt><dd class="mono">•••• ${item.recipient}</dd></div><div><dt>Маршрут</dt><dd>${item.fallback ? 'A → ' + item.provider : item.provider}</dd></div><div><dt>Время</dt><dd class="mono">${item.time}</dd></div></dl>${item.error ? `<p class="detail-error"><strong>${e(item.error)}</strong><span>${e(item.code)} · Окончательный отказ, повтор не выполняется.</span></p>` : item.fallback ? `<p class="detail-note">${fallbackReason}. Переключение на ${item.provider}, выплата завершена.</p>` : '<p class="detail-note">Маршрут выбран по доступности и остатку объёма.</p>'}</section>`;
}

function incidentList() {
  return `<section class="incident-list"><h2>События провайдеров</h2>${incidents.map(item => `<button type="button" class="incident ${item.level}" data-operation="${item.transaction}" title="${e(item.detail + '. ' + item.outcome)}"><time>${item.time}</time><div><strong>Провайдер ${item.provider}</strong><code>${item.code}</code><small>${item.transaction} · ${item.level === 'error' ? 'Отказ' : 'Резерв → B'}</small></div></button>`).join('')}</section>`;
}

function ledger() {
  const filtered = state.transactions.filter(item => (status === 'all' || item.status === status) && `${item.id} ${item.amount} ${item.provider} ${item.recipient}`.toLowerCase().includes(query.toLowerCase()));
  pageIndex = Math.min(pageIndex, Math.max(0, Math.ceil(filtered.length / pageSize()) - 1));
  const rows = filtered.slice(pageIndex * pageSize(), (pageIndex + 1) * pageSize());
  return `<section class="ledger"><div class="ledger-heading"><h2>${view() === 'operations' ? 'История транзакций' : 'Последние транзакции'}</h2><div class="ledger-tools"><label class="search"><span class="visually-hidden">Поиск по ID, сумме или получателю</span><input type="search" id="transaction-search" value="${e(query)}" placeholder="ID, сумма, получатель" /></label><label><span class="visually-hidden">Статус транзакции</span><select id="status-filter">${[['all', 'Все статусы'], ...Object.entries(statusLabels)].map(([id, text]) => `<option value="${id}" ${status === id ? 'selected' : ''}>${text}</option>`).join('')}</select></label></div></div><div class="table-scroll"><table><thead><tr><th>ID</th><th>Время</th><th class="numeric">Сумма</th><th>Провайдер</th><th>Статус</th><th>Маршрут</th></tr></thead><tbody>${rows.map(item => `<tr class="${selectedId === item.id ? 'selected' : ''}" data-status="${item.status}"><td><button class="transaction-id mono" type="button" data-operation="${item.id}">${item.id}</button></td><td class="mono muted">${item.time}</td><td class="numeric amount">${money(item.amount)}</td><td><span class="provider-letter">${item.provider}</span><span class="provider-word">Провайдер ${item.provider}</span></td><td>${badge(item.status)}</td><td class="route-cell">${item.fallback ? `A <span>→</span> ${item.provider}<small>Резерв</small>` : item.provider}</td></tr>`).join('') || '<tr><td colspan="6" class="empty-state">Транзакции не найдены</td></tr>'}</tbody></table></div><footer class="table-footer"><span>${filtered.length ? pageIndex * pageSize() + 1 : 0}–${Math.min((pageIndex + 1) * pageSize(), filtered.length)} из ${filtered.length}</span><div><button type="button" data-page="-1" aria-label="Предыдущая страница" ${pageIndex === 0 ? 'disabled' : ''}>←</button><button type="button" data-page="1" aria-label="Следующая страница" ${(pageIndex + 1) * pageSize() >= filtered.length ? 'disabled' : ''}>→</button></div></footer></section>`;
}

function providersView() {
  return `${providersStrip()}<div class="operations-grid"><section class="provider-table"><div class="ledger-heading"><h2>Доступность и лимиты</h2><button class="text-button" type="button" id="reset-demo">Сбросить демо</button></div><div class="table-scroll"><table><thead><tr><th>Провайдер</th><th>Состояние</th><th class="numeric">Дневной лимит</th><th class="numeric">Использовано</th><th class="numeric">Доступно</th><th>Маршрут</th></tr></thead><tbody>${state.providers.map(provider => `<tr><td><strong>Провайдер ${provider.id}</strong><small class="cell-note">${provider.channel}</small></td><td><label class="availability"><input type="checkbox" data-available="${provider.id}" ${provider.available ? 'checked' : ''} aria-label="Провайдер ${provider.id} доступен" />${providerStatus(provider)}</label></td><td class="numeric">${money(provider.limit)}</td><td class="numeric">${money(provider.limit - provider.remaining)}</td><td class="numeric positive"><strong>${money(provider.remaining)}</strong></td><td>${provider.id === 'A' ? 'Основной' : 'Резерв'}</td></tr>`).join('')}</tbody></table></div><div class="provider-policy"><h3>Правила переключения</h3><ol><li><strong>Приоритет A → B → C.</strong> Выбирается доступный провайдер с достаточным остатком.</li><li><strong>TIMEOUT / HTTP 503.</strong> Временный сбой допускает переход на резерв.</li><li><strong>PROVIDER_DECLINED.</strong> Окончательный отказ сохраняется без повторной выплаты.</li></ol></div></section><aside class="incident-rail">${incidentList()}${transactionDetail()}</aside></div>`;
}

function render() {
  const current = view();
  const isProviders = ['providers', 'reserve'].includes(current);
  document.querySelectorAll('[data-nav]').forEach(link => { if (link.dataset.nav === (isProviders ? 'providers' : current)) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current'); });
  const title = isProviders ? 'Провайдеры и доступные объёмы' : current === 'operations' ? 'Транзакции' : 'Обзор выплат';
  workspace.innerHTML = `<div class="page-heading"><div><h1>${title}</h1><span>27 ноября 2026</span></div><button class="primary" type="button" data-open-route>Проверить маршрут</button></div>${notice ? `<p class="notice" role="status">${e(notice)}</p>` : ''}${isProviders ? providersView() : `${summary()}${current !== 'operations' ? providersStrip() : ''}<div class="operations-grid">${ledger()}<aside class="incident-rail">${incidentList()}${transactionDetail()}</aside></div>`}`;
}

function showDecision() {
  const amount = Number(document.querySelector('#amount').value);
  const result = selectRoute(amount, state.providers);
  checkedAmount = result.valid && result.selected ? amount : null;
  document.querySelector('#route-decision').innerHTML = `<ol class="decision-trace">${result.rows.map(provider => `<li><span class="provider-letter">${provider.id}</span><div><strong>Провайдер ${provider.id}</strong><p>${provider.reason}</p><small>${money(provider.remaining)} доступно</small></div>${provider.id === result.selected?.id ? badge('completed', 'Выбран') : ''}</li>`).join('')}</ol><p class="decision-result">${!result.valid ? 'Введите целую сумму от 100 до 100 000 ₽.' : result.selected ? `Выбран провайдер ${result.selected.id}. Сумма ${money(amount)}.` : 'Нет доступного маршрута с достаточным объёмом.'}</p><button class="primary" type="button" id="run-payment" ${checkedAmount === null ? 'disabled' : ''}>Провести в демо</button>`;
}

workspace.addEventListener('input', event => {
  if (event.target.id !== 'transaction-search') return;
  query = event.target.value; pageIndex = 0; render();
  document.querySelector('#transaction-search').focus({ preventScroll: true });
});
workspace.addEventListener('change', event => {
  if (event.target.id === 'status-filter') { status = event.target.value; pageIndex = 0; render(); document.querySelector('#status-filter').focus({ preventScroll: true }); }
  const provider = state.providers.find(provider => provider.id === event.target.dataset.available);
  if (provider) { provider.available = event.target.checked; render(); document.querySelector(`[data-available="${provider.id}"]`).focus({ preventScroll: true }); }
});
workspace.addEventListener('click', event => {
  const operation = event.target.closest('[data-operation]');
  if (operation) { selectedId = operation.dataset.operation; render(); }
  const pager = event.target.closest('[data-page]');
  if (pager) { pageIndex += Number(pager.dataset.page); render(); }
  if (event.target.closest('[data-open-route]')) { checkedAmount = null; document.querySelector('#route-decision').innerHTML = ''; dialog.showModal(); document.querySelector('#amount').focus(); }
  if (event.target.closest('#reset-demo')) { state = createState(); notice = ''; render(); }
});
document.querySelector('#route-form').addEventListener('submit', event => { event.preventDefault(); showDecision(); });
document.querySelector('#amount').addEventListener('input', () => { checkedAmount = null; const button = document.querySelector('#run-payment'); if (button) button.disabled = true; });
dialog.addEventListener('click', event => {
  if (event.target.closest('[data-close-route]')) dialog.close();
  if (!event.target.closest('#run-payment') || checkedAmount === null) return;
  const amount = Number(document.querySelector('#amount').value);
  const result = selectRoute(amount, state.providers);
  if (amount !== checkedAmount || !result.selected) { showDecision(); return; }
  const provider = state.providers.find(provider => provider.id === result.selected.id);
  provider.remaining -= amount;
  const id = 'TX-' + (Math.max(...state.transactions.map(item => Number(item.id.slice(3)))) + 1);
  const skipped = result.rows.slice(0, result.rows.findIndex(row => row.id === provider.id));
  state.transactions.unshift({ id, time: '14:33:00', amount, provider: provider.id, recipient: '9016', status: 'completed', ...(skipped.length ? { fallback: skipped.map(row => `${row.id}: ${row.reason}`).join('; ') } : {}) });
  selectedId = id; pageIndex = 0; checkedAmount = null;
  notice = `${id}: демо-выплата ${money(amount)} проведена через провайдера ${provider.id}. Доступный объём обновлён.`;
  dialog.close(); render();
});
addEventListener('hashchange', () => { query = ''; status = 'all'; pageIndex = 0; if (view() === 'reserve') state.providers[0].available = false; render(); workspace.scrollTop = 0; });
matchMedia('(max-width:700px)').addEventListener('change', () => { pageIndex = 0; render(); });
if (view() === 'reserve') state.providers[0].available = false;
render();
