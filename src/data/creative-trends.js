// Prepared presentation records, not results of live social-media monitoring.
export const trendFilters = [
  { id: 'all', label: 'Все' },
  { id: 'products', label: 'Товары' },
  { id: 'food', label: 'Еда' },
  { id: 'beauty', label: 'Красота' },
];

export const creativeTrends = [
  {
    id: 'juice', title: 'Апельсиновый сок', category: 'food',
    trend: 'Смена масштаба',
    explanation: 'Камера отъезжает от стакана и раскрывает всю композицию. Продукт остаётся в центре кадра.',
    interval: [1, 12], frames: [2.25, 6.75, 11.25],
    weeks: [{ found: 9, total: 240 }, { found: 16, total: 240 }, { found: 38, total: 240 }],
    duration: 15, position: '50% 50%',
  },
  {
    id: 'coffee', title: 'Кофе со льдом', category: 'food',
    trend: 'Визуальная текстура',
    explanation: 'Молоко смешивается с кофе в кадре. Цветовые разводы и движение жидкости становятся главным визуальным приёмом.',
    interval: [1.5, 8], frames: [2.56, 7.67, 12.78],
    weeks: [{ found: 18, total: 240 }, { found: 22, total: 240 }, { found: 31, total: 240 }],
    duration: 17.04, position: '49% 50%',
  },
  {
    id: 'cream', title: 'Текстура крема', category: 'beauty',
    trend: 'Макро продукта',
    explanation: 'Крупный план показывает консистенцию крема и прикосновение руки. Свойство продукта видно через действие.',
    interval: [1, 4.5], frames: [.86, 2.59, 4.32],
    weeks: [{ found: 12, total: 240 }, { found: 19, total: 240 }, { found: 27, total: 240 }],
    duration: 5.76, position: '42% 50%',
  },
  {
    id: 'packaging', title: 'Упаковка заказа', category: 'products',
    trend: 'Процесс в кадре',
    explanation: 'Съёмка сверху показывает сборку заказа: руки выбирают продукт, укладывают его в коробку и добавляют детали.',
    interval: [3, 15], frames: [3.01, 9.02, 15.03],
    weeks: [{ found: 7, total: 240 }, { found: 13, total: 240 }, { found: 22, total: 240 }],
    duration: 20.04, position: '60% 50%',
  },
].map(record => ({
  ...record,
  source: 'Mixkit',
  video: `/media/creative-trends/${record.id}.mp4`,
  poster: `/media/creative-trends/${record.id}-2.webp`,
  frameImages: [1, 2, 3].map(index => `/media/creative-trends/${record.id}-${index}.webp`),
}));

export function trendFrequency(record, week = 2) {
  const observation = record.weeks[week];
  if (!observation || observation.total <= 0 || observation.found < 0
      || observation.found > observation.total) {
    throw new RangeError('Invalid trend frequency observation');
  }
  return { ...observation, share: observation.found / observation.total };
}
