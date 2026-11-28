import { projects } from './projects.js';

const groups = [
  {
    id: 'ai-assistants', title: 'ИИ-помощники.', tone: 'blue',
    description: 'Мониторинг новостей, ответы на вопросы и помощь в рабочих процессах.',
    cases: [
      ['case-05', 'telegram-news'],
      ['case-06', 'employee-onboarding'],
      ['case-10', 'student-assistant'],
      ['case-32', 'meeting-secretary'],
      ['case-34', 'rutube-support'],
      ['case-38', 'employee-regulations'],
    ],
  },
  {
    id: 'video-search', title: 'Поиск и организация видео.', tone: 'ice',
    description: 'Поиск по смыслу, извлечение сущностей и описание видеоконтента.',
    cases: [
      ['case-11', 'video-entities'],
      ['case-19', 'semantic-video-search'],
      ['case-33', 'video-tagging'],
    ],
  },
  {
    id: 'recognition', title: 'Распознавание.', tone: 'sage',
    description: 'Анализ изображений, видеозаписей и голосовых команд.',
    cases: [
      ['case-20', 'unauthorized-trade'],
      ['case-21', 'swan-species'],
      ['case-35', 'railway-voice-commands'],
      ['case-41', 'industrial-markings'],
      ['case-42', 'traffic-violations'],
    ],
  },
  {
    id: 'predictive-analytics', title: 'Прогнозирование и аналитика.', tone: 'blue',
    description: 'Клиентское поведение, состояние оборудования и анализ сигналов.',
    cases: [
      ['case-13', 'pension-client-loyalty'],
      ['case-14', 'web-service-anomalies'],
      ['case-17', 'bank-product-clusters'],
      ['case-22', 'credit-rating-analysis'],
      ['case-28', 'sleep-analysis'],
      ['case-30', 'server-disk-failures'],
      ['case-39', 'freight-client-churn'],
    ],
  },
  {
    id: 'hr-learning', title: 'HR и обучение.', tone: 'peach',
    description: 'Работа с резюме, карьерные прогнозы и обучение инструментам ИИ.',
    cases: [
      ['case-08', 'ai-training'],
      ['case-16', 'resume-vacancy-matching'],
      ['case-31', 'career-salary-forecast'],
    ],
  },
  {
    id: 'documents-industry', title: 'Документы и промышленность.', tone: 'sage',
    description: 'Извлечение данных, проверка требований и подготовка документов.',
    cases: [
      ['case-18', 'text-editing'],
      ['case-23', 'tender-price-justification'],
      ['case-36', 'railway-product-catalog'],
      ['case-37', 'vehicle-compliance'],
      ['case-40', 'environmental-documents'],
      ['case-43', 'technical-document-changes'],
      ['case-44', 'company-metrics-extraction'],
    ],
  },
  {
    id: 'finance-automation', title: 'Автоматизация в финансах.', tone: 'ice',
    description: 'Торговый агент в тестовом контуре и интеграции платёжных провайдеров.',
    cases: [
      ['case-45', 'trading-ai-agent'],
      ['case-47', 'payment-integration-generator'],
    ],
  },
];

const byId = new Map(projects.map(project => [project.id, project]));
const usedIds = new Set();
const usedSlugs = new Set();

export const additionalCaseGroups = groups.map(group => ({
  ...group,
  cases: group.cases.map(([id, slug]) => {
    const project = byId.get(id);
    if (!project) throw new Error(`Unknown additional case: ${id}`);
    if (usedIds.has(id) || usedSlugs.has(slug)) throw new Error(`Duplicate additional case: ${id} / ${slug}`);
    usedIds.add(id);
    usedSlugs.add(slug);
    return { ...project, slug, tone: group.tone };
  }),
}));

export const additionalCaseCount = usedIds.size;
