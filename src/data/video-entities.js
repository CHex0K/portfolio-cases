export const entityTypes = [
  { id: 'PER', label: 'Люди', singular: 'Человек' },
  { id: 'ORG', label: 'Организации', singular: 'Организация' },
  { id: 'LOC', label: 'Места', singular: 'Место' },
];

const records = [
  {
    id: 'city', label: 'Прогулка по Москве', compactLabel: 'Москва',
    title: 'Москва за один день: от ВДНХ до Парка Горького',
    description: 'Анна Соколова показывает маршрут по Москве: ВДНХ, Музей космонавтики и Парк Горького. Обсуждаем, как добраться на метро и где сделать остановку. Партнёр выпуска — Яндекс Путешествия.',
    entities: [
      { id: 'moscow', type: 'LOC', name: 'Москва', terms: ['Москва', 'Москве'] },
      { id: 'vdnh', type: 'LOC', name: 'ВДНХ', terms: ['ВДНХ'] },
      { id: 'gorky', type: 'LOC', name: 'Парк Горького', terms: ['Парка Горького', 'Парк Горького'] },
      { id: 'anna', type: 'PER', name: 'Анна Соколова', terms: ['Анна Соколова'] },
      { id: 'museum', type: 'LOC', name: 'Музей космонавтики', terms: ['Музей космонавтики'] },
      { id: 'travel', type: 'ORG', name: 'Яндекс Путешествия', terms: ['Яндекс Путешествия'] },
    ],
  },
  {
    id: 'technology', label: 'Голосовые помощники', compactLabel: 'Техника',
    title: 'Яндекс и Сбер: как устроены голосовые помощники',
    description: 'Алексей Морозов разбирает подходы Яндекса и Сбера к голосовым интерфейсам. Сравниваем распознавание речи, ответы на вопросы и управление устройствами. Запись сделана в Москве. В конце Алексей Морозов отвечает на вопросы зрителей.',
    entities: [
      { id: 'yandex', type: 'ORG', name: 'Яндекс', terms: ['Яндекс', 'Яндекса'] },
      { id: 'sber', type: 'ORG', name: 'Сбер', terms: ['Сбер', 'Сбера'] },
      { id: 'alexey', type: 'PER', name: 'Алексей Морозов', terms: ['Алексей Морозов'] },
      { id: 'moscow', type: 'LOC', name: 'Москва', terms: ['Москве'] },
    ],
  },
  {
    id: 'space', label: 'История космонавтики', compactLabel: 'Космос',
    title: 'Юрий Гагарин и Сергей Королёв: люди, изменившие историю космоса',
    description: 'Говорим о первом полёте Юрия Гагарина и работе Сергея Королёва. В выпуске — материалы Роскосмоса, съёмки в Звёздном городке и рассказ о Байконуре. Обсуждаем, как в Звёздном городке готовят космонавтов.',
    entities: [
      { id: 'gagarin', type: 'PER', name: 'Юрий Гагарин', terms: ['Юрий Гагарин', 'Юрия Гагарина'] },
      { id: 'korolev', type: 'PER', name: 'Сергей Королёв', terms: ['Сергей Королёв', 'Сергея Королёва'] },
      { id: 'roscosmos', type: 'ORG', name: 'Роскосмос', terms: ['Роскосмоса'] },
      { id: 'star-city', type: 'LOC', name: 'Звёздный городок', terms: ['Звёздном городке'] },
      { id: 'baikonur', type: 'LOC', name: 'Байконур', terms: ['Байконуре'] },
    ],
  },
];

const wordCharacter = /[\p{L}\p{N}_]/u;

function findSpans(record, field) {
  const text = record[field];
  const spans = [];
  for (const entity of record.entities) {
    for (const term of entity.terms) {
      let from = 0;
      while (from < text.length) {
        const start = text.indexOf(term, from);
        if (start < 0) break;
        const end = start + term.length;
        const previous = text[start - 1] ?? '';
        const next = text[end] ?? '';
        if (!wordCharacter.test(previous) && !wordCharacter.test(next)) {
          spans.push({ start, end, entityId: entity.id, type: entity.type, text: text.slice(start, end) });
        }
        from = end;
      }
    }
  }
  spans.sort((a, b) => a.start - b.start);
  for (let i = 1; i < spans.length; i += 1) {
    if (spans[i].start < spans[i - 1].end) throw new Error(`Overlapping entity spans: ${record.id}/${field}`);
  }
  return spans;
}

export const videoEntityRecords = records.map(record => {
  const spans = { title: findSpans(record, 'title'), description: findSpans(record, 'description') };
  const allSpans = Object.values(spans).flat();
  const entities = record.entities.map(entity => {
    const mentions = allSpans.filter(span => span.entityId === entity.id);
    if (!mentions.length) throw new Error(`Entity has no evidence: ${record.id}/${entity.id}`);
    return { ...entity, count: mentions.length };
  });
  return { ...record, spans, entities, mentionCount: allSpans.length };
});

export function entityBioTokens(record) {
  return ['title', 'description'].flatMap(field => {
    const tokens = [...record[field].matchAll(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*|[^\s]/gu)];
    return tokens.map(token => {
      const start = token.index;
      const end = start + token[0].length;
      const span = record.spans[field].find(item => start >= item.start && end <= item.end);
      return { text: token[0], field, start, end, type: span?.type ?? null,
        tag: span ? `${start === span.start ? 'B' : 'I'}-${span.type}` : 'O' };
    });
  });
}
