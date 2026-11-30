export const taggingVideo = {
  title: 'MrBeast — Лазерный лабиринт',
  overallClass: 'активные развлечения',
  sourceUrl: 'https://www.youtube.com/watch?v=QjvpjXdgugA',
  src: '/media/video-tagging/mrbeast-laser-maze.mp4',
  poster: '/media/video-tagging/mrbeast/intro.webp',
  duration: 1558.841,
};

export const taggingCategories = [
  { id: 'entertainment', label: 'Развлечения', color: '#ef8275', parent: 'Эпизоды шоу', background: 'intro', classes: [
    { id: 'rules', label: 'Правила испытания' },
    { id: 'discussion', label: 'Обсуждение' },
    { id: 'replays', label: 'Разбор прохождения' },
    { id: 'reactions', label: 'Реакции участников' },
    { id: 'awards', label: 'Подведение итогов' },
    { id: 'cgi', label: 'Компьютерная графика' },
  ] },
  { id: 'activity', label: 'Активность', color: '#77b5ee', parent: 'Действия участников', background: 'platforms', classes: [
    { id: 'ducking', label: 'Пригибание' },
    { id: 'stepping', label: 'Перешагивание' },
    { id: 'crawling', label: 'Переползание' },
    { id: 'balance', label: 'Равновесие' },
    { id: 'jumping', label: 'Прыжки' },
    { id: 'running', label: 'Бег' },
    { id: 'dodging', label: 'Уклонение от лучей' },
    { id: 'waiting', label: 'Ожидание' },
  ] },
  { id: 'drinks', label: 'Еда и напитки', color: '#e9bb61', parent: 'Напитки', background: 'prime-product', classes: [
    { id: 'product', label: 'Напиток в кадре' },
    { id: 'tasting', label: 'Дегустация' },
  ] },
  { id: 'advertising', label: 'Реклама', color: '#ba9fea', parent: 'Брендовые интеграции', background: 'prime-partner', classes: [
    { id: 'brand-presentation', label: 'Презентация бренда' },
    { id: 'partnership', label: 'Партнёрство' },
    { id: 'branded-task', label: 'Бренд в задании' },
  ] },
  { id: 'cars', label: 'Авто', color: '#74cbb1', parent: 'Электромобили', background: 'tesla', classes: [
    { id: 'electric-car', label: 'Tesla' },
  ] },
];

export const taggingClasses = taggingCategories.flatMap(category => category.classes.map(item => ({
  ...item, category: category.id, parent: category.parent, color: category.color,
})));
const classById = new Map(taggingClasses.map(item => [item.id, item]));

const evidence = [
  { id: 'intro', category: 'entertainment', start: 0, end: 24, frameTime: 6, label: 'Шоу', title: 'Условия испытания', evidence: 'Ведущий представляет лазерную полосу, участников и денежный приз. Это завязка соревновательного шоу.' },
  { id: 'first-maze', category: 'activity', start: 24, end: 123, frameTime: 60, label: 'Лазеры', title: 'Прохождение лазерной полосы', evidence: 'Участники наклоняются, переступают и проползают между лучами, стараясь не коснуться препятствий.' },
  { id: 'space-transition', category: 'entertainment', start: 123, end: 136, frameTime: 126, label: 'CGI', title: 'Компьютерная графика между этапами', evidence: 'Монтаж переходит к фантастической космической станции. Это графическая вставка между испытаниями.' },
  { id: 'moving-maze', category: 'activity', start: 136, end: 223, frameTime: 172, label: 'Полоса', title: 'Движение между препятствиями', evidence: 'Сцена сосредоточена на физическом прохождении комнаты с лазерными преградами.' },
  { id: 'replay', category: 'entertainment', start: 223, end: 278, frameTime: 240, label: 'Разбор', title: 'Обсуждение результатов', evidence: 'Ведущий и участники обсуждают прохождение уровня. Разбор и реакции продолжают сюжет шоу.' },
  { id: 'platforms', category: 'activity', start: 278, end: 404, frameTime: 330, label: 'Платформы', title: 'Движущиеся платформы', evidence: 'Участники удерживают равновесие и переходят по платформам среди лазерных препятствий.' },
  { id: 'treadmills', category: 'activity', start: 430, end: 525, frameTime: 480, label: 'Дорожки', title: 'Бег и уклонение от лучей', evidence: 'В кадре дорожки и лазерная полоса. Испытание требует движения и координации.' },
  { id: 'waiting', category: 'entertainment', start: 543, end: 618, frameTime: 570, label: 'Ожидание', title: 'Ожидание внутри испытания', evidence: 'Участники остаются в лазерной комнате и реагируют на условия задания. Фрагмент развивает историю соревнования.' },
  { id: 'prime-break', category: 'drinks', start: 618, end: 634, frameTime: 623, label: 'Напиток', title: 'Напиток во время перерыва', evidence: 'Участникам приносят PRIME. В кадре появляется напиток, а в речи обсуждается его употребление.' },
  { id: 'reactions', category: 'entertainment', start: 634, end: 748, frameTime: 720, label: 'Реакции', title: 'Реакции и продолжение шоу', evidence: 'Разговоры участников и комментарии ведущего связывают этапы испытания.' },
  { id: 'prime-intro', category: 'advertising', start: 748, end: 753, frameTime: 749, label: 'PRIME', title: 'Начало брендовой интеграции', evidence: 'Ведущий выделяет PRIME в отдельный рассказ перед следующим заданием. Бренд становится предметом презентации.' },
  { id: 'prime-product', category: 'drinks', start: 753, end: 769, frameTime: 757, label: 'Продукт', title: 'Бутылки и свойства напитка', evidence: 'Крупные планы бутылок PRIME и рассказ о напитке дают предметные признаки категории напитков.' },
  { id: 'prime-partner', category: 'advertising', start: 769, end: 789, frameTime: 772, label: 'Интеграция', title: 'Бренд включён в условия задания', evidence: 'Названы основатели PRIME, а прохождение с бутылкой связывается с дополнительным денежным призом. Это рекламная интеграция внутри шоу.' },
  { id: 'jumping', category: 'activity', start: 789, end: 950, frameTime: 805, label: 'Прыжки', title: 'Прыжки между платформами', evidence: 'Участники перепрыгивают между платформами, избегая лазеров внизу. Основное действие фрагмента — прохождение препятствий.' },
  { id: 'tesla', category: 'cars', start: 957, end: 1031, frameTime: 980, label: 'Tesla', title: 'Электромобили Tesla', evidence: 'В кадре показаны автомобили Tesla. Ведущий предлагает участникам машину в обмен на выход из игры.' },
  { id: 'green-maze', category: 'activity', start: 1031, end: 1134, frameTime: 1080, label: 'Лабиринт', title: 'Прохождение зелёных лазеров', evidence: 'Участники перемещаются через комнату с зелёными лазерными преградами и стараются не задеть лучи.' },
  { id: 'final-course', category: 'activity', start: 1162, end: 1333, frameTime: 1220, label: 'Финальная полоса', title: 'Продолжение полосы препятствий', evidence: 'Соревнующиеся проходят финальную последовательность физических препятствий и лазерных ловушек.' },
  { id: 'final-talk', category: 'entertainment', start: 1333, end: 1376, frameTime: 1350, label: 'Финал', title: 'Обсуждение финального этапа', evidence: 'Ведущий и оставшиеся участники обсуждают финальное испытание. Это сюжетная часть шоу.' },
  { id: 'final-race', category: 'activity', start: 1376, end: 1513, frameTime: 1445, label: 'Последний этап', title: 'Последнее прохождение', evidence: 'Финалисты продолжают двигаться по полосе и обходить ловушки в борьбе за приз.' },
  { id: 'outcome', category: 'entertainment', start: 1513, end: 1558.841, frameTime: 1530, label: 'Итоги', title: 'Завершение соревнования', evidence: 'Ведущий подводит итоги и обсуждает призы. Фрагмент завершает историю испытания.' },
];

const cueClasses = {
  intro: ['rules', 'reactions'],
  'first-maze': ['ducking', 'stepping', 'crawling', 'dodging'],
  'space-transition': ['cgi'],
  'moving-maze': ['ducking', 'stepping', 'dodging'],
  replay: ['replays', 'discussion', 'reactions'],
  platforms: ['balance', 'stepping', 'dodging'],
  treadmills: ['running', 'dodging', 'balance'],
  waiting: ['discussion', 'reactions', 'waiting'],
  'prime-break': ['product', 'tasting', 'discussion'],
  reactions: ['discussion', 'reactions', 'waiting'],
  'prime-intro': ['brand-presentation', 'product'],
  'prime-product': ['product', 'brand-presentation'],
  'prime-partner': ['partnership', 'branded-task', 'product'],
  jumping: ['jumping', 'balance', 'dodging', 'product', 'branded-task'],
  tesla: ['electric-car', 'discussion', 'reactions'],
  'green-maze': ['ducking', 'stepping', 'dodging'],
  'final-course': ['running', 'jumping', 'balance', 'dodging'],
  'final-talk': ['rules', 'discussion', 'reactions'],
  'final-race': ['running', 'jumping', 'dodging'],
  outcome: ['awards', 'reactions', 'discussion'],
};

export const taggingCues = evidence.map(cue => {
  const classes = cueClasses[cue.id];
  if (!classes?.length || new Set(classes).size !== classes.length || classes.some(id => !classById.has(id))) {
    throw new Error('Invalid class assignments: ' + cue.id);
  }
  if (!classes.some(id => classById.get(id).category === cue.category)) {
    throw new Error('Primary category has no supporting class: ' + cue.id);
  }
  return { ...cue, classes, image: '/media/video-tagging/mrbeast/' + cue.id + '.webp' };
});

export function taggingCategoryIds(segment) {
  return [...new Set((segment.classes ?? []).map(id => classById.get(id).category))];
}

function unclassifiedSegment(start, end) {
  return {
    id: 'unclassified-' + start,
    category: null,
    classes: [],
    start,
    end,
    label: 'Без класса',
    title: 'Фрагмент без класса',
    evidence: 'Для этого интервала класс не назначен.',
  };
}

export const taggingSegments = [];
let cursor = 0;
for (const cue of taggingCues) {
  if (cue.start < cursor || cue.end <= cue.start || cue.end > taggingVideo.duration) {
    throw new Error('Invalid video-tagging interval: ' + cue.id);
  }
  if (cue.start > cursor) taggingSegments.push(unclassifiedSegment(cursor, cue.start));
  taggingSegments.push(cue);
  cursor = cue.end;
}
if (cursor < taggingVideo.duration) taggingSegments.push(unclassifiedSegment(cursor, taggingVideo.duration));

export function taggingCueAtTime(time) {
  const clamped = Math.max(0, Math.min(Number.isFinite(time) ? time : 0, taggingVideo.duration));
  return taggingSegments.find(segment => clamped >= segment.start && clamped < segment.end) ?? taggingSegments.at(-1);
}
