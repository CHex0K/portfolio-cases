const money = value => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(value);
const seedProviders = [
  { id: 'A', limit: 50000, remaining: 20000, available: true },
  { id: 'B', limit: 100000, remaining: 80000, available: true },
  { id: 'C', limit: 10000, remaining: 5000, available: true },
];
const seedOperations = [
  { id: 'PO-1041', time: '10:38:24', amount: 7600, provider: 'A', reason: 'Основной маршрут' },
  { id: 'PO-1040', time: '10:35:12', amount: 17800, provider: 'B', reason: 'Резерв: A недоступен' },
  { id: 'PO-1039', time: '10:31:46', amount: 5000, provider: 'C', reason: 'Резерв: A и B недоступны' },
  { id: 'PO-1038', time: '10:24:07', amount: 10400, provider: 'A', reason: 'Основной маршрут' },
  { id: 'PO-1037', time: '10:19:30', amount: 2200, provider: 'B', reason: 'Резерв: A недоступен' },
  { id: 'PO-1036', time: '10:12:05', amount: 12000, provider: 'A', reason: 'Основной маршрут' },
];
let providers = seedProviders.map(item => ({ ...item }));
let operations = seedOperations.map(item => ({ ...item }));
let amount = 12500;
let selectedOperation = operations[0].id;
let notice = '';
const nextOperationId = () => 'PO-' + (1042 + operations.length - seedOperations.length);
const workspace = document.querySelector('#workspace');
let routeFrame = 0;
function scheduleRoutes() {
  cancelAnimationFrame(routeFrame);
  routeFrame = requestAnimationFrame(() => {
    const board = workspace.querySelector('.route-board');
    if (!board) return;
    const nodes = board.querySelector('.provider-nodes');
    const minimum = Number.parseFloat(getComputedStyle(board).minHeight) || 340;
    board.style.height = Math.max(minimum, nodes.offsetHeight + 24) + 'px';
    const bounds = board.getBoundingClientRect();
    const source = board.querySelector('.source-node').getBoundingClientRect();
    const startX = source.right - bounds.left;
    const startY = source.top + source.height / 2 - bounds.top;
    const svg = board.querySelector('svg');
    svg.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
    [...nodes.children].forEach((node, index) => {
      const target = node.getBoundingClientRect();
      const endX = target.left - bounds.left;
      const endY = target.top + target.height / 2 - bounds.top;
      const middle = (startX + endX) / 2;
      svg.children[index].setAttribute('d', `M${startX} ${startY} C${middle} ${startY} ${middle} ${endY} ${endX} ${endY}`);
    });
  });
}
const checkIcon = '<svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="m4 9 3 3 7-7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function decision() {
  const valid = Number.isSafeInteger(amount) && amount >= 100 && amount <= 100000;
  const rows = providers.map((item, index) => ({ ...item, priority: index + 1, eligible: valid && item.available && item.remaining >= amount, reason: !item.available ? 'Недоступен' : item.remaining < amount ? 'Недостаточно лимита' : 'Лимита достаточно' }));
  return { valid, rows, selected: rows.find(item => item.eligible) };
}
function heading(title, detail, action = '') {
  return `<div class="page-heading"><div><h1>${title}</h1><p>${detail}</p></div>${action}</div>`;
}
function routingView() {
  const result = decision();
  const selected = result.selected;
  return `${heading('Маршрутизация выплаты', 'Операция ' + nextOperationId() + ' · 26 ноября 2026', '<div class="scenario-switch" role="group" aria-label="Сценарий маршрутизации"><a href="#routing" '+(providers[0].available?'aria-current="true"':'')+'>Основной</a><a href="#reserve" '+(!providers[0].available?'aria-current="true"':'')+'>Резерв</a></div>')}
    <form class="amount-form"><label for="amount">Сумма выплаты<div><input id="amount" type="number" min="100" max="100000" step="1" value="${amount}" required /><span>₽</span></div></label><button class="primary" type="submit">Проверить маршрут</button><p class="draft-note" hidden>Проверьте новую сумму</p><span class="request-meta">RUB · приоритет A → B → C</span></form>
    ${!result.valid ? '<p class="notice error" role="alert">Введите целую сумму от 100 до 100 000 ₽.</p>' : ''}
    ${notice ? '<p class="notice" role="status">'+notice+'</p>' : ''}
    <div class="routing-layout"><section class="route-panel"><div class="section-heading"><h2>Схема маршрута</h2><span class="status ${selected?'good':'warn'}">${selected?'Маршрут выбран':'Нет маршрута'}</span></div>
      <div class="route-board"><svg class="route-lines" viewBox="0 0 650 340" preserveAspectRatio="none" aria-hidden="true">${result.rows.map((row,index)=>`<path class="${row.id===selected?.id?'active':''}" d="M180 170 C290 170 285 ${62+index*108} 370 ${62+index*108}"/>`).join('')}</svg>
        <div class="source-node"><small>Выплата</small><strong>${result.valid?money(amount):'—'}</strong><span>${nextOperationId()}</span></div>
        <div class="provider-nodes">${result.rows.map(row=>`<div class="provider-node ${row.id===selected?.id?'selected':''} ${!row.available?'unavailable':''}"><div class="provider-title"><span class="provider-mark">${row.id}</span><strong>Провайдер ${row.id}</strong><span class="priority">${row.priority}</span></div><div class="node-details"><span>${row.reason}</span><strong>${money(row.remaining)}</strong></div><div class="capacity" aria-hidden="true"><span style="width:${row.remaining/row.limit*100}%"></span></div></div>`).join('')}</div>
      </div><div class="route-legend"><span><i></i>Выбранный путь</span><span><i class="muted"></i>Альтернативный путь</span><span>Остаток доступного лимита</span></div>
    </section><aside class="decision-panel"><h2>Решение</h2><div class="chosen-provider"><small>Провайдер для выплаты</small><strong>${selected?'Провайдер '+selected.id:'Не выбран'}</strong><p>${selected?(selected.id==='A'?'Основной маршрут':'Резервный маршрут'):'Проверьте доступность и лимиты'}</p></div><h3>Проверки по порядку</h3><ol class="decision-trace">${result.rows.map(row=>`<li class="${row.id===selected?.id?'chosen':''}"><span class="trace-marker">${row.id===selected?.id?checkIcon:row.id}</span><div><strong>Провайдер ${row.id}</strong><p>${row.reason}${row.eligible?' · доступен':''}</p></div></li>`).join('')}</ol><div class="decision-note">Выбирается первый доступный провайдер с достаточным остатком лимита.</div></aside></div>
    <div class="route-result"><div><strong>${selected?'Провайдер '+selected.id+' готов к выплате':'Допустимого маршрута нет'}</strong><span>${selected?'Проверки доступности и лимита пройдены':'Измените сумму или доступность провайдеров'}</span></div><button class="primary" type="button" id="run-payment" ${selected?'':'disabled'}>Провести в демо</button></div>`;
}
function operationsView() {
  const selected = operations.find(item => item.id === selectedOperation) || operations[0];
  return `${heading('Операции', '26 ноября 2026 · локальный журнал', '<span class="neutral-label">'+operations.length+' записей</span>')}
    <div class="operations-layout"><section class="ledger"><div class="ledger-heading"><h2>Журнал выплат</h2><span>Все операции</span></div><table><thead><tr><th>Операция</th><th>Сумма</th><th>Провайдер</th><th>Статус</th></tr></thead><tbody>${operations.map(item=>`<tr class="${item.id===selected.id?'selected':''}"><td><button type="button" data-operation="${item.id}">${item.id}<small>${item.time}</small></button></td><td>${money(item.amount)}</td><td><span class="provider-letter">${item.provider}</span>Провайдер ${item.provider}</td><td><span class="status good">Завершено</span></td></tr>`).join('')}</tbody></table><p class="table-footnote">Пример журнала с подготовленными операциями. Новые демо-выплаты добавляются локально.</p></section>
    <aside class="operation-detail"><span class="detail-id">${selected.id}</span><h2>${money(selected.amount)}</h2><span class="status good">Завершено в демо</span><dl><div><dt>Провайдер</dt><dd>Провайдер ${selected.provider}</dd></div><div><dt>Время</dt><dd>${selected.time}</dd></div><div><dt>Валюта</dt><dd>RUB</dd></div><div><dt>Основание выбора</dt><dd>${selected.reason}</dd></div></dl><div class="decision-note">Условные записи для демонстрации интерфейса. Реальных переводов нет.</div></aside></div>`;
}
function providersView() {
  return `${heading('Провайдеры', 'Доступность и дневные лимиты', '<button class="secondary" id="reset-demo" type="button">Восстановить демо</button>')}
    <section class="provider-table"><div class="ledger-heading"><h2>Настройки маршрутизации</h2><span>Приоритет задаётся порядком A → B → C</span></div><table><thead><tr><th>Провайдер</th><th>Доступен</th><th>Дневной лимит</th><th>Остаток</th></tr></thead><tbody>${providers.map(item=>`<tr><td><span class="provider-letter">${item.id}</span>Провайдер ${item.id}</td><td><label class="availability"><input type="checkbox" data-available="${item.id}" ${item.available?'checked':''} aria-label="Провайдер ${item.id} доступен" />${item.available?'Доступен':'Отключён'}</label></td><td>${money(item.limit)}</td><td><strong>${money(item.remaining)}</strong></td></tr>`).join('')}</tbody></table><p class="table-footnote">Подготовленные операции согласованы с дневными лимитами. Изменения действуют только в этом макете.</p></section>`;
}
function render() {
  const hash = location.hash.slice(1) || 'routing';
  document.querySelectorAll('[data-nav]').forEach(link => {
    const active = link.dataset.nav === (hash==='reserve'?'routing':hash);
    if(active) link.setAttribute('aria-current','page'); else link.removeAttribute('aria-current');
  });
  workspace.innerHTML = hash === 'operations' ? operationsView() : hash === 'providers' ? providersView() : routingView();
  scheduleRoutes();
}
function applyHash() {
  const hash=location.hash.slice(1);
  if(hash==='reserve') providers[0].available=false;
  if(hash==='routing') providers[0].available=true;
  notice=''; render(); workspace.scrollTop=0;
}
workspace.addEventListener('submit',event=>{
  if(!event.target.matches('.amount-form')) return;
  event.preventDefault(); amount=Number(event.target.querySelector('#amount').value); notice=''; render();
});
workspace.addEventListener('input',event=>{
  if(event.target.id!=='amount') return;
  workspace.querySelector('#run-payment').disabled=true;
  workspace.querySelector('.draft-note').hidden=false;
});
workspace.addEventListener('change',event=>{
  const provider=providers.find(item=>item.id===event.target.dataset.available);
  if(provider){provider.available=event.target.checked;render();workspace.querySelector('[data-available="'+provider.id+'"]').focus();}
});
workspace.addEventListener('click',event=>{
  const operation=event.target.closest('[data-operation]');
  if(operation){selectedOperation=operation.dataset.operation;render();return;}
  if(event.target.closest('#reset-demo')){providers=seedProviders.map(item=>({...item}));operations=seedOperations.map(item=>({...item}));amount=12500;notice='';render();}
  if(event.target.closest('#run-payment')){
    const result=decision();if(!result.selected)return;
    const provider=providers.find(item=>item.id===result.selected.id);
    provider.remaining-=amount;
    operations.unshift({id:nextOperationId(),time:'10:42:00',amount,provider:provider.id,reason:provider.id==='A'?'Основной маршрут':'Резервный маршрут'});
    notice='Демо-выплата проведена через провайдера '+provider.id+'. Остаток лимита обновлён.';render();
  }
});
addEventListener('hashchange',applyHash);
addEventListener('resize',scheduleRoutes);
document.fonts.ready.then(scheduleRoutes);
applyHash();
