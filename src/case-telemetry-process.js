import { telemetrySamples } from './data/demo-data.js';
import { renderProcessConnector as connector, renderProcessIcon, renderProcessHeading } from './case-process-shared.js';

const symbols = {
  table: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9h18M3 14h18M9 4v16"/>',
  join: '<rect x="2" y="4" width="7" height="6" rx="1"/><rect x="15" y="4" width="7" height="6" rx="1"/><path d="M5 10v4h14v-4m-7 4v6m-4 0h8"/>',
  features: '<path d="M4 5h16M4 12h16M4 19h16"/><circle cx="8" cy="5" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="19" r="2"/>',
  model: '<rect x="9" y="2" width="6" height="5" rx="1"/><path d="M12 7v5M5 12h14M5 12v5m14-5v5"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/>',
  state: '<path d="M2 15h5l3-9 4 13 3-7h5"/>',
  importance: '<path d="M4 4v16h17M8 16v-5m5 5V8m5 8V3"/>',
  journal: '<path d="M5 3h14v18H5Zm3 5h8m-8 4h8m-8 4h5"/>',
};
const icon = name => renderProcessIcon(symbols[name]);
const episode = { start: 30, end: 36 };
const peak = telemetrySamples.slice(episode.start, episode.end + 1).reduce((best, sample) => sample.temperature > best.temperature ? sample : best);

function renderTemperatureTrace() {
  const x = index => 35 + index / (telemetrySamples.length - 1) * 510;
  const y = value => 124 - (value - 70) / 45 * 106;
  const path = telemetrySamples.map((sample, index) => `${index ? 'L' : 'M'}${x(index).toFixed(2)},${y(sample.temperature).toFixed(2)}`).join(' ');
  const peakIndex = telemetrySamples.indexOf(peak);
  return `<svg class="telemetry-flow-chart" viewBox="0 0 560 155" role="img" aria-labelledby="telemetry-process-chart-title"><title id="telemetry-process-chart-title">Температура двигателя за смену, выделен эпизод с 08:30 до 08:36</title>
    <rect class="telemetry-flow-window" x="${x(episode.start)}" y="12" width="${x(episode.end) - x(episode.start)}" height="112" />
    ${[80, 100].map(value => `<path class="telemetry-flow-grid" d="M35 ${y(value)}H545"/><text x="25" y="${y(value) + 4}" text-anchor="end">${value}</text>`).join('')}
    <text x="13" y="13">°C</text><path class="telemetry-flow-line" d="${path}"/><circle class="telemetry-flow-peak" cx="${x(peakIndex)}" cy="${y(peak.temperature)}" r="3.5"/>
    <text x="35" y="148">${telemetrySamples[0].time}</text><text x="${x(24)}" y="148" text-anchor="middle">${telemetrySamples[24].time}</text><text x="545" y="148" text-anchor="end">${telemetrySamples.at(-1).time}</text>
  </svg>`;
}

export function renderTelemetryCaseProcess() {
  return `<aside class="case-process" aria-labelledby="telemetry-process-title"><figure class="telemetry-case-flow case-process-flow">
    ${renderProcessHeading('telemetry-process-title')}
    <div class="telemetry-flow-input"><header>${icon('table')}<div><span class="process-flow-label">Входные данные</span><h4>Таблицы телеметрии</h4></div><span class="telemetry-flow-machine">Трактор Т-04</span></header><table><caption class="visually-hidden">Пример показаний датчиков за смену</caption><thead><tr><th scope="col">Время</th><th scope="col">Температура</th><th scope="col">Обороты</th><th scope="col">Нагрузка</th></tr></thead><tbody>${[17, 30, 33].map(index => {
      const sample = telemetrySamples[index];
      return `<tr><th scope="row">${sample.time}</th><td>${sample.temperature} °C</td><td>${new Intl.NumberFormat('ru-RU').format(sample.rpm)} об/мин</td><td>${sample.load}%</td></tr>`;
    }).join('')}</tbody></table></div>
    ${connector()}
    <div class="telemetry-flow-preparation"><div>${icon('join')}<h4>Объединение таблиц</h4><p>Единый набор наблюдений</p></div><div>${icon('features')}<h4>Подготовка признаков</h4><p>Показатели для анализа состояния</p></div></div>
    ${connector()}
    <div class="telemetry-flow-model">${icon('model')}<div><h4>Ансамбль градиентного бустинга</h4><p>Обучение моделей с разными настройками</p></div></div>
    ${connector()}
    <div class="telemetry-flow-analysis"><div class="telemetry-flow-analysis-paths"><div>${icon('state')}<h4>Характерные состояния</h4><p>Сравнение показателей с режимами работы</p></div><div>${icon('importance')}<h4>Важность признаков</h4><p>Выделение показателей для проверки</p></div></div><div class="telemetry-flow-journal">${icon('journal')}<p>Сопоставление с журналами работы техники</p></div></div>
    ${connector()}
    <div class="telemetry-flow-result"><header><span class="process-flow-label">Результат</span><h4>Эпизод для проверки</h4></header><div class="telemetry-flow-event"><strong>Рост температуры двигателя</strong><span>${telemetrySamples[episode.start].time}–${telemetrySamples[episode.end].time}</span></div>${renderTemperatureTrace()}<dl><div><dt>Пиковая температура</dt><dd>${peak.temperature} °C</dd></div><div><dt>Обороты в этот момент</dt><dd>${new Intl.NumberFormat('ru-RU').format(peak.rpm)} об/мин</dd></div><div><dt>Нагрузка</dt><dd>${peak.load}%</dd></div></dl></div>
  </figure></aside>`;
}
