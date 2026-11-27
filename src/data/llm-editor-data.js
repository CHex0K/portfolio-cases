// Ответы написаны для локального интерактива; запросов к провайдерам нет.
export const editorModels = ['GPT', 'Claude', 'Gemini', 'DeepSeek'];

const comparisons = [
  {
    id: 'coffee',
    task: 'Пригласите гостей кофейни попробовать сезонный тыквенный латте.',
    variants: [
      { model: 'GPT', text: 'Добавьте осени вкуса: загляните на латте с пряной тыквой.' },
      { model: 'Claude', text: 'Согрейтесь пряным тыквенным латте — мы уже ждём вас в кофейне.' },
    ],
  },
  {
    id: 'team',
    task: 'Представьте сервис, в котором команда распределяет задачи, назначает ответственных и сроки.',
    variants: [
      { model: 'GPT', text: 'Соберите задачи в одном месте, чтобы команда понимала, что делать дальше.' },
      { model: 'Gemini', text: 'Когда у каждой задачи есть ответственный и срок, работа движется без лишних вопросов.' },
    ],
  },
  {
    id: 'running',
    task: 'Расскажите о скидке 20% на беговые кроссовки без искусственной срочности.',
    variants: [
      { model: 'GPT', text: 'Выберите пару для следующей пробежки со скидкой двадцать процентов.' },
      { model: 'DeepSeek', text: 'Беговые кроссовки стали на двадцать процентов доступнее — найдите удобную пару.' },
    ],
  },
  {
    id: 'groceries',
    task: 'Предложите занятым людям подписку с еженедельной доставкой привычных продуктов.',
    variants: [
      { model: 'Claude', text: 'Пока вы занимаетесь своим, привычные продукты уже едут к вам домой.' },
      { model: 'Gemini', text: 'Планируйте покупки один раз, а свежие продукты получайте каждую неделю.' },
    ],
  },
  {
    id: 'course',
    task: 'Напомните о сохранённой заявке на курс так, чтобы человек не чувствовал давления.',
    variants: [
      { model: 'Claude', text: 'Если курс всё ещё вам интересен, вернитесь к заявке, когда будет удобно.' },
      { model: 'DeepSeek', text: 'Ваша заявка на курс сохранена — продолжить можно в любое время.' },
    ],
  },
  {
    id: 'coworking',
    task: 'Пригласите в новый коворкинг с рабочими местами, стабильным интернетом и тихой обстановкой.',
    variants: [
      { model: 'Gemini', text: 'Меняйте домашние отвлечения на рабочий ритм — приходите в новый коворкинг.' },
      { model: 'DeepSeek', text: 'Рабочее место, стабильный интернет и спокойная обстановка ждут вас в новом коворкинге.' },
    ],
  },
];

export function createEditorSession(random = Math.random) {
  const rounds = comparisons.map((round) => ({ ...round, variants: [...round.variants] }));
  for (let index = rounds.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [rounds[index], rounds[other]] = [rounds[other], rounds[index]];
  }
  rounds.forEach((round) => {
    if (random() < 0.5) round.variants.reverse();
  });
  return { rounds, answers: Array(rounds.length).fill(null), cursor: 0 };
}

export function rankEditorModels(rounds, answers) {
  const scores = new Map(editorModels.map((model) => [model, { model, points: 0, wins: 0, ties: 0, played: 0 }]));
  rounds.forEach((round, index) => {
    const answer = answers[index];
    if (answer === null || answer === undefined) return;
    if (!['a', 'b', 'tie'].includes(answer)) throw new Error(`Invalid comparison answer: ${answer}`);
    round.variants.forEach(({ model }, side) => {
      const score = scores.get(model);
      if (!score) throw new Error(`Unknown comparison model: ${model}`);
      score.played += 1;
      if (answer === 'tie') { score.points += 0.5; score.ties += 1; }
      else if ((answer === 'a' ? 0 : 1) === side) { score.points += 1; score.wins += 1; }
    });
  });
  const rows = [...scores.values()].sort((a, b) => b.points - a.points || a.model.localeCompare(b.model, 'en'));
  rows.forEach((row, index) => {
    // Одинаковое число баллов означает общее место, без скрытого тай-брейка.
    row.rank = index && row.points === rows[index - 1].points ? rows[index - 1].rank : index + 1;
  });
  return rows;
}
