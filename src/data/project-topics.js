// Shared editorial grouping for the showcase, its navigation and catalog filters.
export const projectTopics = [
  { id: 'marketing-slots', title: 'Реклама и маркетинг', tone: 'copper', cases: ['case-01', 'case-03', 'case-04', 'case-07', 'case-09', 'case-12', 'case-24', 'case-25', 'case-26', 'case-29'] },
  { id: 'ai-assistants', title: 'ИИ-помощники', tone: 'blue', cases: ['case-02', 'case-32', 'case-06', 'case-10', 'case-34', 'case-38', 'case-05'] },
  { id: 'video-search', title: 'Поиск и организация видео', tone: 'ice', cases: ['case-11', 'case-19', 'case-33'] },
  { id: 'recognition', title: 'Компьютерное зрение и речь', tone: 'sage', cases: ['case-20', 'case-27', 'case-21', 'case-35', 'case-41', 'case-42'] },
  { id: 'predictive-analytics', title: 'Прогнозирование и аналитика', tone: 'blue', cases: ['case-15', 'case-13', 'case-14', 'case-17', 'case-22', 'case-28', 'case-30', 'case-39'] },
  { id: 'documents-industry', title: 'Документы и промышленность', tone: 'sage', cases: ['case-23', 'case-18', 'case-36', 'case-37', 'case-40', 'case-43', 'case-44'] },
  { id: 'finance-automation', title: 'Финтех и интеграции', tone: 'ice', cases: ['case-46', 'case-47', 'case-45'] },
  { id: 'hr-learning', title: 'HR и обучение', tone: 'peach', cases: ['case-16', 'case-31', 'case-08'] },
];

export const topicByProjectId = new Map();
for (const topic of projectTopics) {
  for (const id of topic.cases) {
    if (topicByProjectId.has(id)) throw new Error(`Project belongs to multiple topics: ${id}`);
    topicByProjectId.set(id, topic);
  }
}
