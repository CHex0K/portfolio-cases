import { escapeHtml } from './utils.js';

export function trendHistory(record) {
  const active = record.years.filter(point => point.found > 0);
  if (!active.length) throw new RangeError(`No dated observations: ${record.id}`);
  const peak = active.reduce((best, point) => point.found > best.found ? point : best);
  return { first: active[0].year, last: active.at(-1).year, peak };
}

export function renderTrendHistory(record) {
  const history = trendHistory(record);
  const series = record.years;
  const maximum = history.peak.found;
  const points = series.map((point, index) => ({
    ...point, x: (index + .5) / series.length * 400,
    y: 90 - point.found / maximum * 78,
  }));
  const line = points.map((point, index) => `${index ? 'L' : 'M'}${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(' ');
  const area = `${line} L${points.at(-1).x.toFixed(2)},90 L${points[0].x.toFixed(2)},90 Z`;
  return `<div class="trend-chart-heading"><h5>${escapeHtml(record.formatLabel)}</h5><span>Публикации, ${history.first}–${history.last}</span></div>
    <div class="trend-timeline-plot">
      <svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path class="trend-timeline-grid" d="M0 12H400 M0 51H400 M0 90H400"/><path class="trend-timeline-area" d="${area}"/><path class="trend-timeline-line" d="${line}"/></svg>
      <span class="trend-timeline-scale">${maximum}</span>
      <div class="trend-timeline-points" role="group" aria-label="Выбрать год публикации">${points.map(point => `<button type="button" data-trend-year="${point.year}" aria-pressed="false" aria-label="${point.year}: ${point.found} из ${point.total} роликов" style="--point-y:${point.y}%"><span class="trend-timeline-marker${point.year === history.peak.year ? ' is-peak' : ''}"></span></button>`).join('')}</div>
    </div>
    <div class="trend-timeline-axis" aria-hidden="true">${points.map((point, index) => `<span>${index % 2 === 0 ? point.year : ''}</span>`).join('')}</div>
    <p class="trend-year-readout" data-trend-year-readout>Максимум: ${history.peak.found} роликов в ${history.peak.year}</p>
    <div class="trend-history-facts"><span>Период в подборке<strong>${history.first}–${history.last}</strong></span><span>Больше всего публикаций<strong>${history.peak.year}</strong></span></div>`;
}
