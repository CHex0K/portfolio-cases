export const searchTopics = [
  { id: 'music', label: 'Обучение музыке', prefixes: ['музык', 'мелод', 'пиан', 'фортепиан', 'гитар', 'аккорд', 'нот', 'сыгра', 'играть'] },
  { id: 'money', label: 'Личные финансы', prefixes: ['зарплат', 'деньг', 'бюджет', 'расход', 'эконом', 'трат', 'доход', 'финанс', 'накоп', 'покуп', 'продукт', 'сбереж'] },
  { id: 'travel', label: 'Поездки и прогулки', prefixes: ['выходн', 'поезд', 'поех', 'уехать', 'город', 'прогул', 'природ', 'лес', 'озер', 'путеш', 'маршрут', 'отдох'] },
];

export const searchSuggestions = [
  { label: 'Музыка с нуля', query: 'хочу научиться играть с нуля' },
  { label: 'Личный бюджет', query: 'зарплата заканчивается раньше месяца' },
  { label: 'Поездка на выходные', query: 'хочется уехать из города на пару дней' },
];

export const searchVideoLibrary = [
  { id: 'piano', title: 'Пианино для начинающих: первая мелодия двумя руками',
    description: 'Постановка рук, знакомство с клавиатурой и простая последовательность нот. Медленный разбор с повторением каждого упражнения для тех, кто только начинает осваивать инструмент.',
    topic: 'music', duration: 548, format: 'Практический урок' },
  { id: 'guitar', title: 'Акустическая гитара: три аккорда для первой песни',
    description: 'Настройка инструмента, положение пальцев и переходы между аккордами. Показываем простой ритмический рисунок и собираем короткий музыкальный фрагмент.',
    topic: 'music', duration: 920, format: 'Практический урок' },
  { id: 'shopping', title: 'Покупки без лишних расходов: разбираем чек',
    description: 'Список продуктов, сравнение цен и привычки, которые помогают избегать ненужных покупок. Разбор повседневной корзины.',
    topic: 'money', duration: 427, format: 'Разбор' },
  { id: 'budget', title: 'Семейный бюджет: распределяем доходы и расходы',
    description: 'Практический разбор регулярных платежей, категорий покупок и накоплений. Объясняем распределение доходов, обязательные расходы и планирование личных финансов на понятном примере с несколькими категориями трат.',
    topic: 'money', duration: 760, format: 'Разбор' },
  { id: 'forest', title: 'Тропа у озера: спокойный маршрут на один день',
    description: 'Прогулка по лесной дорожке, остановки у воды и удобные места для короткого отдыха. Показываем маршрут, который можно пройти без специальной подготовки.',
    topic: 'travel', duration: 682, format: 'Путешествие' },
  { id: 'town', title: 'Небольшой город: пешая прогулка по старым улицам',
    description: 'Исторический центр, тихие переулки и остановка в местной кофейне. Маршрут для неспешного знакомства с новым местом за один день.',
    topic: 'travel', duration: 1045, format: 'Путешествие' },
].map(video => ({ ...video, image: `/images/semantic-search/${video.id}.webp` }));

const stopWords = new Set(['а', 'и', 'в', 'во', 'на', 'с', 'со', 'к', 'по', 'за', 'из', 'от', 'до', 'для', 'без', 'не', 'ни', 'как', 'что', 'это', 'про', 'мне', 'хочу', 'хочется', 'все', 'всю', 'весь', 'раньше', 'чтобы', 'где', 'когда', 'ли', 'у', 'бы', 'быть']);
export const searchWords = text => text.toLocaleLowerCase('ru-RU').replaceAll('ё', 'е').match(/[\p{L}\p{N}]+/gu) ?? [];
const queryWords = text => [...new Set(searchWords(text).filter(word => word.length > 1 && !stopWords.has(word)))];

export function searchVideos(query, { mode = 'semantic', maxDuration = Infinity } = {}) {
  if (!['semantic', 'words'].includes(mode)) throw new RangeError(`Unknown search mode: ${mode}`);
  if (!(maxDuration > 0)) throw new RangeError('Search duration limit must be positive');
  const text = String(query).trim().slice(0, 160);
  const words = queryWords(text);
  const topics = searchTopics.filter(topic => words.some(word => topic.prefixes.some(prefix => word.startsWith(prefix))));
  // A small authored topic space keeps this local example inspectable and deterministic.
  const queryVector = searchTopics.map(topic => Number(topics.includes(topic)));
  const norm = Math.hypot(...queryVector);
  const candidates = searchVideoLibrary.flatMap((video, index) => {
    if (!words.length || video.duration > maxDuration) return [];
    const sourceWords = new Set(searchWords(`${video.title} ${video.description}`));
    const matchedWords = words.filter(word => sourceWords.has(word));
    const similarity = mode === 'semantic' ? (norm ? queryVector[searchTopics.findIndex(topic => topic.id === video.topic)] / norm : 0) : matchedWords.length / words.length;
    if (!similarity) return [];
    return [{ ...video, similarity, matchedWords, libraryOrder: index }];
  }).sort((a, b) => b.similarity - a.similarity || a.libraryOrder - b.libraryOrder).slice(0, 4)
    .map((video, index) => ({ ...video, candidateRank: index + 1 }));
  const results = candidates.map(video => {
    const descriptionCoverage = Math.min(1, searchWords(video.description).length / 30);
    const compactness = Math.min(1, 600 / video.duration);
    return { ...video, score: video.similarity * .85 + descriptionCoverage * .1 + compactness * .05 };
  }).sort((a, b) => b.score - a.score || a.candidateRank - b.candidateRank).slice(0, 3)
    .map((video, index) => ({ ...video, rank: index + 1 }));
  return { query: text, mode, topics, candidates, results };
}
