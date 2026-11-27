// Подготовленный локальный набор для авторского интерфейса портфолио.
export const product = {
  id: 'nord', sku: 'MP-2048', name: 'Рюкзак Nord 20',
  title: 'Рюкзак городской 20 л, чёрный',
  improvedTitle: 'Городской рюкзак Nord 20 л для ноутбука 15,6″, чёрный',
  price: 4290, rating: 4.7, volume: 20, laptop: '15,6″', weight: 680, warranty: 24,
  image: '/images/marketplace-product.webp',
  contextImage: '/images/marketplace-context.webp',
  description: 'Чёрный рюкзак для города. Объём 20 литров, отделение для ноутбука, передний карман. Водоотталкивающая ткань.',
  improvedDescription: 'Ноутбук до 15,6″, рабочие вещи и небольшие покупки помещаются в 20 литрах. Рюкзак весит 680 г, а водоотталкивающая ткань помогает защитить содержимое от лёгкого дождя. В переднем кармане удобно держать мелочи. Гарантия — 24 месяца.',
};

export const marketProducts = [
  { id: 'daily', name: 'Daily 20', price: 2490, volume: 20, weight: 920, warranty: 6, orders: 410, rating: 4.5 },
  { id: 'metro', name: 'Metro Pack', price: 2790, volume: 22, weight: 870, warranty: 12, orders: 365, rating: 4.6 },
  { id: 'city', name: 'City Base', price: 2990, volume: 20, weight: 790, warranty: 12, orders: 520, rating: 4.7 },
  { id: 'urban', name: 'Urban 20', price: 3190, volume: 20, weight: 850, warranty: 12, orders: 284, rating: 4.5 },
  { id: 'move', name: 'Move 18', price: 3290, volume: 18, weight: 830, warranty: 12, orders: 440, rating: 4.6 },
  { id: 'route', name: 'Route Classic', price: 3490, volume: 20, weight: 810, warranty: 12, orders: 390, rating: 4.6 },
  { id: 'everyday', name: 'Everyday 22', price: 3490, volume: 22, weight: 810, warranty: 12, orders: 310, rating: 4.6 },
  { id: 'light', name: 'Light Carry', price: 3690, volume: 20, weight: 720, warranty: 12, orders: 255, rating: 4.7 },
  { id: 'office', name: 'Office Line', price: 3990, volume: 18, weight: 760, warranty: 12, orders: 342, rating: 4.8 },
  { ...product, orders: 312 },
  { id: 'air', name: 'Air 20', price: 4490, volume: 20, weight: 690, warranty: 12, orders: 274, rating: 4.7 },
  { id: 'commute', name: 'Commute Pro', price: 4990, volume: 22, weight: 890, warranty: 24, orders: 180, rating: 4.8 },
];

const orders = [7, 9, 6, 8, 11, 10, 13, 12, 9, 8, 7, 10, 11, 10, 9, 12, 13, 14, 12, 10, 9, 11, 12, 14, 13, 10, 8, 9, 10, 15];
export const dailyMetrics = orders.map((count, index) => ({
  day: index + 1, orders: count, views: count * 40, carts: count * 2,
  buyouts: count - (index < 26 ? 1 : 0),
}));

export function median(values) {
  if (!values.length) throw new Error('Cannot find the median of an empty list.');
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export const metrics = dailyMetrics.reduce((total, day) => ({
  orders: total.orders + day.orders, buyouts: total.buyouts + day.buyouts,
  views: total.views + day.views, carts: total.carts + day.carts,
}), { orders: 0, buyouts: 0, views: 0, carts: 0 });
metrics.revenue = metrics.buyouts * product.price;
metrics.conversion = metrics.orders / metrics.views;

export const benchmark = {
  price: median(marketProducts.map((item) => item.price)),
  weight: median(marketProducts.map((item) => item.weight)),
  warranty: median(marketProducts.map((item) => item.warranty)),
};
benchmark.premium = product.price / benchmark.price - 1;
benchmark.lighter = 1 - product.weight / benchmark.weight;

export const recommendations = [
  { title: 'Добавить фото внутреннего отделения', reason: 'На единственном фото не видно, как устроено место для ноутбука.' },
  { title: 'Указать диагональ ноутбука в названии', reason: 'Размер 15,6″ есть в характеристиках, но отсутствует в названии.' },
  { title: 'Объяснить разницу в цене', reason: 'Выделить небольшой вес и гарантию, чтобы обосновать цену выше медианы.' },
];
