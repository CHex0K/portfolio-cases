import sourceCases from './cases.json';
import { topicByProjectId } from './project-topics.js';

export const categories = [
  { id: 'all', label: 'Все проекты' },
  { id: 'llm', label: 'LLM и поиск' },
  { id: 'vision', label: 'Компьютерное зрение' },
  { id: 'ml', label: 'ML и аналитика' },
  { id: 'automation', label: 'Автоматизация' },
];

const taxonomy = [
  ['vision', 'Реклама'], ['llm', 'Корпоративные знания'],
  ['ml', 'Реклама'], ['ml', 'Реклама'],
  ['automation', 'Медиа'], ['llm', 'Обучение'],
  ['llm', 'Маркетинг'], ['automation', 'Обучение'],
  ['llm', 'Финансы'], ['llm', 'Образование'],
  ['llm', 'Медиа'], ['automation', 'E-commerce'],
  ['ml', 'Финансы'], ['ml', 'Инфраструктура'],
  ['ml', 'Агротех'], ['llm', 'HR'],
  ['ml', 'Финансы'], ['llm', 'Контент'],
  ['llm', 'Медиа'], ['vision', 'Город'],
  ['vision', 'Природа'], ['llm', 'Финансы'],
  ['automation', 'Закупки'], ['vision', 'Реклама'],
  ['llm', 'Медиа'], ['automation', 'Маркетинг'],
  ['vision', 'Природа'], ['ml', 'Медицина'],
  ['ml', 'Реклама'], ['ml', 'Инфраструктура'],
  ['ml', 'HR'], ['llm', 'Рабочие процессы'],
  ['vision', 'Медиа'], ['llm', 'Поддержка'],
  ['llm', 'Промышленность'], ['llm', 'Промышленность'],
  ['llm', 'Автомобили'], ['llm', 'HR'],
  ['ml', 'Логистика'], ['llm', 'Экология'],
  ['vision', 'Промышленность'], ['vision', 'Транспорт'],
  ['llm', 'Автомобили'], ['llm', 'Финансы'],
  ['automation', 'Финансы'], ['automation', 'Финтех'],
  ['automation', 'Финтех'],
];

const technologies = {
  'case-01': ['Python', 'Transformers', 'FastAPI', 'Redis', 'Docker'],
  'case-02': ['Python', 'PGvector', 'PostgreSQL', 'FastAPI', 'Docker'],
  'case-03': ['Python', 'Gradio', 'FastAPI', 'Redis'],
  'case-04': ['Python', 'Gradio', 'GPTs', 'Docker'],
  'case-05': ['Python', 'Kafka', 'Redis', 'FastAPI'],
  'case-06': ['Python', 'LangChain', 'PGvector', 'PostgreSQL'],
};

if (sourceCases.length !== topicByProjectId.size || sourceCases.some(project => !topicByProjectId.has(project.id))) {
  throw new Error('Every source project must belong to exactly one topic');
}

export const projects = sourceCases.map((project, index) => ({
  ...project,
  category: taxonomy[index][0],
  topicId: topicByProjectId.get(project.id).id,
  domain: taxonomy[index][1],
  technologies: technologies[project.id] || [],
}));

export const featured = [
  {
    id: 'case-01', slug: 'video', name: 'Видеоаналитика',
    title: 'Анализ рекламных видео.',
    description: 'Собираю аудио, текст и визуальные сигналы в единую систему анализа рекламных роликов.',
    insight: '40–50', insightLabel: 'бизнес-признаков из одного ролика',
    contribution: 'Спроектировал, разработал и внедрил микросервис в рабочий контур.',
    tone: 'copper', image: '/images/film.webp',
    alt: 'Скульптурная киноплёнка с кадрами, иллюстрация видеоаналитики',
  },
  {
    id: 'case-02', slug: 'knowledge', name: 'Поиск знаний',
    title: 'Поиск по документам.',
    description: 'Поиск по сотням корпоративных презентаций. С учётом прав доступа, языка и актуальности.',
    insight: 'Время поиска', insightLabel: 'сократилось с часов до минут',
    contribution: 'От извлечения текста и OCR до поиска, ранжирования и оценки качества ответов.',
    tone: 'blue', image: '/images/paper.webp',
    alt: 'Белые листы в пространственной спирали, иллюстрация поиска по документам',
  },
  {
    id: 'case-15', slug: 'agro', name: 'Агротех',
    title: 'Анализ телеметрии.',
    description: 'Анализирую телеметрию трактора, чтобы находить проблемные режимы работы и исследовать раннее обнаружение неисправностей.',
    insight: 'Анализ режимов', insightLabel: 'по показаниям датчиков трактора',
    contribution: 'В командном проекте участвовал в подготовке признаков и разработке ансамбля моделей.',
    tone: 'sage', image: '/images/farm.webp',
    alt: 'Миниатюрный остров с трактором, полем и деревом, иллюстрация агротеха',
  },
  {
    id: 'case-09', slug: 'feedback', name: 'Отзывы клиентов',
    title: 'Анализ отзывов.',
    description: 'Классифицирую отзывы о банковских продуктах по темам и тональности, анализирую динамику.',
    insight: '1-е место', insightLabel: '«Лидеры цифровой трансформации», 2025',
    contribution: 'В составе команды разработал сервис сбора и анализа отзывов о продуктах Газпромбанка.',
    tone: 'peach',
  },
  {
    id: 'case-27', slug: 'wildlife', name: 'Компьютерное зрение',
    title: 'Анализ фотоловушек.',
    description: 'Определяю животных на записях фотоловушек и фиксирую время и продолжительность их появления.',
    insight: 'Учёт эпизодов', insightLabel: 'классификация, время начала и длительность',
    contribution: 'Разработал решение компьютерного зрения для анализа материалов с фотоловушек.',
    tone: 'forest', image: '/images/forest.webp',
    alt: 'Олень среди деревьев и папоротников на рассвете, иллюстрация фотоловушки',
  },
  {
    id: 'case-46', slug: 'payments', name: 'Финтех',
    title: 'Платёжные маршруты.',
    description: 'Выбираю платёжного провайдера с учётом лимитов и доступности. При отказе направляю выплату по резервному пути.',
    insight: 'Основной + резервный', insightLabel: 'маршрутизация с объяснением решений',
    contribution: 'Разработал проверки ограничений, распределение операций и переход на резервный маршрут.',
    tone: 'ice',
  },
];

export const profile = {
  name: 'Александр Зеленцов',
  role: 'Team Lead / Senior AI Engineer',
  email: 'alexzele2206@gmail.com',
  github: 'https://github.com/CHex0K/Portfolio',
};
