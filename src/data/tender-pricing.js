const image = id => `/images/tender-sources/${id}.webp`;
const thumbnail = id => `/images/tender-sources/thumbs/${id}.webp`;

export const tenderSubject = {
  title: 'Бумага SvetoCopy, А4',
  specification: '80 г/м², 500 листов, класс C',
  capturedDate: '29.11.2026', initialQuantity: 100,
};

export const tenderSources = [
  {
    id: 'tektorg', label: 'ТЭК-Торг', kind: 'Закупка', domain: 'tektorg.ru',
    url: 'https://www.tektorg.ru/procedures?name=%D0%B1%D1%83%D0%BC%D0%B0%D0%B3%D0%B8+%D0%B4%D0%BB%D1%8F+%D0%BE%D1%84%D0%B8%D1%81%D0%BD%D0%BE%D0%B9+%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D0%BA%D0%B8&datePublished=&dateEndRegistration=&sumPrice_start=&sumPrice_end=',
    title: 'Поиск закупок офисной бумаги',
    caption: 'Закупка № 0869200000226009811, начальная цена 518 934,25 ₽.',
    image: image('tektorg'), thumbnail: thumbnail('tektorg'),
    supplier: 'ТЭК-Торг', detail: 'Закупка 0869…9811', date: '20.11.2026',
    rawTotalKopecks: 51893425, quantity: null, eligible: false,
    reason: 'Начальная цена, количество не извлечено',
  },
  {
    id: 'b2b', label: 'B2B-Center', kind: 'Закупка', domain: 'b2b-center.ru',
    url: 'https://www.b2b-center.ru/search/number/l32616592545-1/',
    title: 'Карточка закупки со Сбербанк-АСТ',
    caption: 'НМЦД 125 167 ₽ на 350 упаковок. Деление даёт 357,62 ₽ за упаковку.',
    image: image('b2b'), thumbnail: thumbnail('b2b'),
    supplier: 'B2B-Center', detail: 'Закупка 32616592545', date: '18.11.2026',
    rawTotalKopecks: 12516700, quantity: 350, eligible: false,
    reason: 'Начальная цена закупки, не предложение поставщика',
  },
  {
    id: 'space', label: 'КП, ЕАТ', kind: 'КП', domain: 'agregatoreat.ru',
    url: 'https://agregatoreat.ru/integration/ecom/rest/api/file/1/300916501/e8a00a72-d169-4832-9bd8-4398cfa116e4/14/423abaee-3748-44b0-b1e6-fa3a94ef3b36',
    title: 'Коммерческое предложение № 48979',
    caption: 'Шесть упаковок SvetoCopy: 2 160 ₽ с НДС. Цена упаковки: 360 ₽.',
    image: image('space'), thumbnail: thumbnail('space'),
    identityImage: image('space-identity-v2'), contentImage: image('space-price-v2'),
    supplier: 'Компания Спейс', detail: 'КП № 48979', date: '16.02.2026',
    rawTotalKopecks: 216000, quantity: 6, priceKopecks: 36000,
    rawUnitWithoutVatKopecks: 29508, vatPercent: 22,
    eligible: true, selected: true, reason: 'С НДС, цена из строки КП',
  },
  {
    id: 'officemag', label: 'ОФИСМАГ', kind: 'Каталог', domain: 'officemag.ru',
    url: 'https://www.officemag.ru/catalog/goods/110086/',
    title: 'Карточка товара SvetoCopy Classic',
    caption: 'Артикул 110086. Цена зависит от количества: 394 ₽, 384 ₽ или 379 ₽ за упаковку.',
    image: image('officemag-brand-v2'), thumbnail: thumbnail('officemag'),
    identityImage: image('officemag-identity-v2'), contentImage: image('officemag-product-v2'),
    supplier: 'ОФИСМАГ', detail: 'Артикул 110086', date: '29.11.2026',
    priceTiers: [{ from: 1, kopecks: 39400 }, { from: 5, kopecks: 38400 }, { from: 10, kopecks: 37900 }],
    vatPercent: 22, eligible: true, selected: true, reason: 'С НДС, цена по объёму партии',
  },
  {
    id: 'iskra', label: 'КП, ИП Искра', kind: 'КП', domain: 'agregatoreat.ru',
    url: 'https://agregatoreat.ru/integration/ecom/rest/api/file/1/300916501/f500a1a1-5f5a-4569-bf12-7de3b20e28be/14/d0340590-d9ad-455a-b5b1-8246bf7d783d',
    title: 'Ценовое предложение ИП Искра',
    caption: 'SvetoCopy, А4, 80 г/м², 500 листов: 350 ₽. Дата и сведения о НДС в документе отсутствуют.',
    image: image('iskra'), thumbnail: thumbnail('iskra'),
    supplier: 'ИП Искра А. П.', detail: 'Ценовое предложение', date: 'Не указана',
    priceKopecks: 35000, rawTotalKopecks: 35000, quantity: 1,
    eligible: false, reason: 'Проверить дату и НДС',
  },
];

export function tenderUnitPrice(source, quantity) {
  if (source.priceTiers) return source.priceTiers.filter(tier => quantity >= tier.from).at(-1).kopecks;
  if (source.priceKopecks !== undefined) return source.priceKopecks;
  return source.quantity ? Math.round(source.rawTotalKopecks / source.quantity) : null;
}

export function tenderCalculation(selected, quantity) {
  const sources = tenderSources.filter(source => source.eligible && selected.has(source.id));
  const prices = sources.map(source => tenderUnitPrice(source, quantity));
  const mean = prices.length ? Math.round(prices.reduce((sum, price) => sum + price, 0) / prices.length) : null;
  return { sources, prices, mean, total: mean === null ? null : mean * quantity };
}
