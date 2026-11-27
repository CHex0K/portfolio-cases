import { knowledgeDocuments, sampleReviews, telemetrySamples } from './data/demo-data.js';

const stopWords = new Set(['как', 'для', 'или', 'что', 'какие', 'какой', 'чем', 'нужно', 'можно', 'это', 'при', 'про', 'нам']);
export function searchWords(value) {
  return value.toLocaleLowerCase('ru').replaceAll('ё', 'е').match(/[\p{L}\p{N}]+/gu)?.filter(word => word.length > 2 && !stopWords.has(word)) || [];
}

export function searchKnowledge(query, role = 'employee', year = '2026') {
  const words = searchWords(query);
  if (!words.length) return { documents: [], restricted: 0, words };
  const ranked = knowledgeDocuments
    .filter(document => year === 'all' || document.year === year)
    .map(document => {
      const haystack = searchWords([document.title, document.excerpt, ...document.keywords].join(' '));
      const score = words.reduce((sum, word) => sum + haystack.filter(item => item.startsWith(word.slice(0, 5))).length, 0);
      return { document, score };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score);
  const allowed = document => document.access === 'employee' || role === 'lead';
  return {
    documents: ranked.filter(item => allowed(item.document)).map(item => item.document),
    restricted: ranked.filter(item => !allowed(item.document)).length,
    words,
  };
}

export function telemetryAt(index) {
  return telemetrySamples[Math.max(0, Math.min(47, Math.round(Number(index) || 0)))];
}

export function selectReviews(product, topic, sentiment = 'all') {
  const productReviews = sampleReviews.filter(review => review.product === product);
  const topicReviews = productReviews.filter(review => review.topic === topic);
  const counts = Object.fromEntries(['positive', 'negative', 'neutral'].map(key => [key, productReviews.filter(review => review.sentiment === key).length]));
  return {
    productReviews, topicReviews, counts,
    visible: topicReviews.filter(review => sentiment === 'all' || review.sentiment === sentiment),
  };
}

export function chooseRoute(providers) {
  return providers.find(provider => provider.available && provider.withinLimit) || null;
}

export function evaluatePayment(providers, amount) {
  const valid = Number.isSafeInteger(amount) && amount >= 100 && amount <= 100000;
  const candidates = providers.map(provider => ({
    ...provider,
    withinLimit: valid && provider.remaining >= amount,
    reason: !provider.available ? 'Недоступен' : !valid ? 'Проверьте сумму' : provider.remaining < amount ? 'Недостаточно лимита' : 'Условия соблюдены',
  }));
  return { valid, candidates, selected: valid ? chooseRoute(candidates) : null };
}

export const formatMoney = value => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(value);
