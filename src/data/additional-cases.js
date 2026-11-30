import { projects } from './projects.js';
import { topicByProjectId } from './project-topics.js';

const slots = [
  ['case-05', 'telegram-news'],
  ['case-06', 'employee-onboarding'],
  ['case-10', 'student-assistant'],
  ['case-32', 'meeting-secretary'],
  ['case-34', 'rutube-support'],
  ['case-38', 'employee-regulations'],
  ['case-11', 'video-entities'],
  ['case-19', 'semantic-video-search'],
  ['case-33', 'video-tagging'],
  ['case-20', 'unauthorized-trade'],
  ['case-21', 'swan-species'],
  ['case-35', 'railway-voice-commands'],
  ['case-41', 'industrial-markings'],
  ['case-42', 'traffic-violations'],
  ['case-13', 'pension-client-loyalty'],
  ['case-14', 'web-service-anomalies'],
  ['case-17', 'bank-product-clusters'],
  ['case-22', 'credit-rating-analysis'],
  ['case-28', 'sleep-analysis'],
  ['case-30', 'server-disk-failures'],
  ['case-39', 'freight-client-churn'],
  ['case-08', 'ai-training'],
  ['case-16', 'resume-vacancy-matching'],
  ['case-31', 'career-salary-forecast'],
  ['case-18', 'text-editing'],
  ['case-23', 'tender-price-justification'],
  ['case-36', 'railway-product-catalog'],
  ['case-37', 'vehicle-compliance'],
  ['case-40', 'environmental-documents'],
  ['case-43', 'technical-document-changes'],
  ['case-44', 'company-metrics-extraction'],
  ['case-45', 'trading-ai-agent'],
  ['case-47', 'payment-integration-generator'],
];

const byId = new Map(projects.map(project => [project.id, project]));
export const additionalCases = slots.map(([id, slug]) => {
  const project = byId.get(id);
  if (!project) throw new Error(`Unknown additional project: ${id}`);
  return { ...project, slug, tone: topicByProjectId.get(id).tone };
});
