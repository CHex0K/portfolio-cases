export const renderProcessIcon = paths => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

export const renderProcessHeading = id => `<figcaption class="case-process-heading"><h3 id="${id}">Схема проекта</h3></figcaption>`;

// The reading order describes the process; SVG connections do not add duplicate announcements.
export function renderProcessConnector(kind = 'single') {
  const routes = {
    single: '<path d="M300 0v29"/><path class="flow-arrow" d="m296 25 4 4 4-4"/>',
    split: '<path d="M300 0v12H100v17m200-17v17m0-17h200v17"/><path class="flow-arrow" d="m96 25 4 4 4-4m192 0 4 4 4-4m192 0 4 4 4-4"/>',
    merge: '<path d="M100 0v12h400V0m-200 12v17"/><path class="flow-arrow" d="m296 25 4 4 4-4"/>',
    query: '<path d="M300 0v12h150v17"/><path class="flow-arrow" d="m446 25 4 4 4-4"/>',
    answer: '<path d="M450 0v12H300v17"/><path class="flow-arrow" d="m296 25 4 4 4-4"/>',
  };
  return `<div class="process-flow-connector process-flow-connector--${kind}" aria-hidden="true"><svg viewBox="0 0 600 34" preserveAspectRatio="none">${routes[kind] || routes.single}</svg></div>`;
}
