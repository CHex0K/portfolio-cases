import { revidSnapshot } from './creative-trends-revid.js';

export const trendFilters = [
  { id: 'all', label: 'Все' },
  { id: 'illusion', label: 'Иллюзии' },
  { id: 'music', label: 'Музыка' },
  { id: 'effects', label: 'Эффекты' },
];

const presentation = [
  {
    id: 'zachking', title: 'Полёт на метле', category: 'illusion',
    trend: 'Оптическая иллюзия',
    explanation: 'Зеркало скрывает скейтборд. Его поворот раскрывает иллюзию полёта.',
    interval: [3, 14], frames: [5, 11, 15], duration: 18.4,
  },
  {
    id: 'bellapoarch', title: 'M to the B', category: 'music',
    trend: 'Липсинк под бит',
    explanation: 'Мимика и движения головы попадают в ритм. Всё внимание — на лице.',
    interval: [0, 9], frames: [1.5, 4.5, 8], duration: 10.16,
  },
  {
    id: 'billieeilish', title: 'Time Warp Scan', category: 'effects',
    trend: 'Эффект сканирования',
    explanation: 'Линия сканера замораживает кадр по частям и искажает пропорции лица.',
    interval: [2, 10], frames: [2, 6.5, 9.5], duration: 10.52,
  },
];

export const creativeTrends = presentation.map(record => {
  const source = revidSnapshot.records.find(item => item.key === record.id);
  if (!source) throw new RangeError(`Missing Revid source: ${record.id}`);
  return {
    ...source, ...record, source: 'TikTok', position: '50% 50%',
    statisticsSource: revidSnapshot.sourcePage, snapshotDate: revidSnapshot.snapshotDate,
    video: `/media/creative-trends/${record.id}.mp4`,
    poster: `/media/creative-trends/${record.id}-1.webp`,
    frameImages: [1, 2, 3].map(index => `/media/creative-trends/${record.id}-${index}.webp`),
  };
});

export function trendFrequency(record, year = null) {
  const observation = year === null ? record.frequency : record.years.find(point => point.year === year);
  if (!observation || observation.total <= 0 || observation.found < 0
      || observation.found > observation.total) {
    throw new RangeError('Invalid trend frequency observation');
  }
  return { ...observation, share: observation.found / observation.total };
}
