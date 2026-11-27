export const providerSeeds = [
  { id: 'A', channel: 'Основной · СБП', limit: 150000, available: true, health: 'degraded', latency: 1240 },
  { id: 'B', channel: 'Резерв · СБП', limit: 200000, available: true, health: 'healthy', latency: 420 },
  { id: 'C', channel: 'Карты', limit: 50000, available: true, health: 'healthy', latency: 480 },
];
export const transactionSeeds = [
  { id: 'TX-24872', time: '14:32:08', amount: 24500, provider: 'A', status: 'completed', recipient: '4187' },
  { id: 'TX-24871', time: '14:31:42', amount: 12800, provider: 'B', status: 'completed', recipient: '9052', fallback: 'TIMEOUT · 5 000 мс' },
  { id: 'TX-24870', time: '14:31:16', amount: 8640, provider: 'A', status: 'processing', recipient: '7301' },
  { id: 'TX-24869', time: '14:30:58', amount: 5600, provider: 'C', status: 'completed', recipient: '2864' },
  { id: 'TX-24868', time: '14:30:34', amount: 18000, provider: 'B', status: 'completed', recipient: '1179', fallback: 'HTTP 503' },
  { id: 'TX-24867', time: '14:30:12', amount: 75000, provider: 'A', status: 'failed', recipient: '4187', error: 'PROVIDER_DECLINED', code: 'PD-104' },
  { id: 'TX-24866', time: '14:29:49', amount: 4200, provider: 'A', status: 'completed', recipient: '6509' },
  { id: 'TX-24865', time: '14:29:07', amount: 31000, provider: 'B', status: 'completed', recipient: '3928' },
  { id: 'TX-24864', time: '14:28:44', amount: 8900, provider: 'C', status: 'completed', recipient: '8043' },
  { id: 'TX-24863', time: '14:28:03', amount: 15400, provider: 'A', status: 'completed', recipient: '5206' },
  { id: 'TX-24862', time: '14:27:35', amount: 2700, provider: 'B', status: 'completed', recipient: '1742' },
  { id: 'TX-24861', time: '14:27:02', amount: 9600, provider: 'A', status: 'completed', recipient: '6830' },
];
export const incidents = [
  { time: '14:31:42', provider: 'A', code: 'TIMEOUT', detail: 'Ответ не получен за 5 000 мс', transaction: 'TX-24871', outcome: 'Выплата завершена через B', level: 'warning' },
  { time: '14:30:34', provider: 'A', code: 'HTTP 503', detail: 'Сервис временно недоступен', transaction: 'TX-24868', outcome: 'Выплата завершена через B', level: 'warning' },
  { time: '14:30:12', provider: 'A', code: 'PROVIDER_DECLINED', detail: 'Операция отклонена провайдером', transaction: 'TX-24867', outcome: 'Окончательный отказ · без повтора', level: 'error' },
];
export const statusLabels = { completed: 'Выполнено', processing: 'В обработке', failed: 'Ошибка' };
export const money = value => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(value) + ' ₽';
export const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
export function createState() {
  const transactions = transactionSeeds.map(item => ({ ...item }));
  const providers = providerSeeds.map(provider => {
    const used = transactions.filter(item => item.status === 'completed' && item.provider === provider.id).reduce((total, item) => total + item.amount, 0);
    return { ...provider, remaining: provider.limit - used };
  });
  return { transactions, providers };
}
export function selectRoute(amount, providers) {
  const valid = Number.isSafeInteger(amount) && amount >= 100 && amount <= 100000;
  const rows = providers.map(provider => ({ ...provider, reason: !valid ? 'Некорректная сумма' : !provider.available ? 'Провайдер отключён' : provider.remaining < amount ? 'Недостаточно доступного объёма' : 'Доступен, объёма достаточно', eligible: valid && provider.available && provider.remaining >= amount }));
  return { valid, rows, selected: rows.find(provider => provider.eligible) };
}
