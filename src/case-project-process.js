import { caseProcesses } from './data/case-processes.js';
import { escapeHtml } from './utils.js';
import { renderProcessConnector, renderProcessHeading, renderProcessIcon } from './case-process-shared.js';

const symbols = {
  document: '<path d="M14 3H5v18h14V8Zm0 0v5h5M8 12h8m-8 4h8"/>',
  text: '<path d="M4 5h16M4 10h16M4 15h16M4 20h10"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="2"/><path d="m3 17 6-6 4 4 3-3 5 5"/>',
  video: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m10 8 6 4-6 4ZM7 4v16m10-16v16"/>',
  audio: '<path d="M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9h18M3 14h18M9 4v16"/>',
  people: '<circle cx="9" cy="7" r="3"/><path d="M3 21v-3c0-6 12-6 12 0v3m2-17a3 3 0 0 1 0 6m2 4c2 1 3 3 3 7"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
  question: '<path d="M4 3h16v14H10l-6 4Zm5 5a3 3 0 0 1 6 0c0 2-3 2-3 4m0 2h.01"/>',
  filter: '<path d="M3 4h18l-7 8v7l-4 2v-9Z"/>',
  join: '<rect x="2" y="3" width="7" height="6" rx="1"/><rect x="15" y="3" width="7" height="6" rx="1"/><path d="M5 9v5h14V9m-7 5v7m-4 0h8"/>',
  compare: '<path d="M12 3v18M3 7h6m6 10h6M6 4 3 7l3 3m12 4 3 3-3 3M3 17h5M16 7h5"/>',
  features: '<path d="M3 5h18M3 12h18M3 19h18"/><circle cx="8" cy="5" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="19" r="2"/>',
  model: '<rect x="9" y="2" width="6" height="5" rx="1"/><path d="M12 7v5M5 12h14M5 12v5m14-5v5"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/>',
  classify: '<path d="M4 3v18m0-14h7m-7 10h7"/><rect x="11" y="4" width="10" height="6" rx="1"/><rect x="11" y="14" width="10" height="6" rx="1"/>',
  cluster: '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="12" cy="18" r="3"/><path d="m8 8 3 7m5-7-3 7M9 6h6"/>',
  palette: '<circle cx="7" cy="7" r="4"/><circle cx="17" cy="7" r="4"/><circle cx="12" cy="17" r="4"/>',
  chart: '<path d="M3 3v18h18M6 16l5-6 4 3 6-9"/>',
  ranking: '<path d="M8 5h13M8 12h9M8 19h5M3 3v18"/>',
  code: '<path d="m8 5-6 7 6 7m8-14 6 7-6 7M14 2l-4 20"/>',
  collect: '<path d="M4 3h16v11H4ZM2 17h20m-17 4h14M8 7h8m-8 4h5"/>',
  messages: '<path d="M3 3h15v12H9l-6 5Zm18 4v12h-8l-3 3"/>',
  library: '<path d="M3 3h5v18H3Zm7 0h5v18h-5Zm7 2 4-1 3 16-4 1Z"/>',
  sentiment: '<circle cx="12" cy="12" r="9"/><path d="M8 9h.01M16 9h.01M7 14c2 5 8 5 10 0"/>',
  workflow: '<rect x="2" y="3" width="7" height="6" rx="1"/><rect x="15" y="15" width="7" height="6" rx="1"/><path d="M9 6h10v9M5 9v9h10"/>',
  product: '<path d="m12 2 10 5v10l-10 5-10-5V7Zm-10 5 10 5 10-5m-10 5v10M7 4l10 5"/>',
  vision: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><rect x="7" y="7" width="10" height="10" rx="2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 3"/>',
  map: '<path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3Zm7-3v17m6-14v17"/>',
  network: '<circle cx="12" cy="4" r="3"/><circle cx="4" cy="19" r="3"/><circle cx="20" cy="19" r="3"/><path d="m10 7-5 9m9-9 5 9M7 19h10"/>',
  decision: '<path d="m12 2 10 10-10 10L2 12Z"/><path d="M8 12h8m-4-4v8"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  retry: '<path d="M3 10a9 9 0 1 1 2 9M3 3v7h7"/>',
};
const icon = name => renderProcessIcon(symbols[name] || symbols.document);
const outputIcons = { comparison: 'compare', palette: 'palette', document: 'document', decision: 'decision', artifacts: 'code', forecast: 'chart', code: 'code', ranking: 'ranking', timeline: 'clock', taxonomy: 'classify', route: 'network', table: 'table', cards: 'video', record: 'document' };

function renderNodes(nodes, route = false) {
  return `<ul class="project-flow-grid project-flow-grid--${nodes.length}${route ? ' project-flow-grid--routes' : ''}">${nodes.map(item => `<li class="project-flow-node">${icon(item.icon)}<h5>${escapeHtml(item.title)}</h5><p>${escapeHtml(item.detail)}</p></li>`).join('')}</ul>`;
}

export function renderProjectCaseProcess(id) {
  const diagram = caseProcesses[id];
  if (!diagram) throw new Error(`Missing project process diagram: ${id}`);
  const headingId = `process-title-${id}`;
  return `<aside class="case-process" aria-labelledby="${headingId}"><figure class="project-case-flow case-process-flow project-case-flow--${diagram.tone}" data-project-process="${id}">
    ${renderProcessHeading(headingId)}
    <div class="project-flow-input"><h4 class="process-flow-label">Входные данные</h4>${renderNodes(diagram.input)}</div>
    ${diagram.stages.map(stage => `${renderProcessConnector()}<div class="project-flow-stage${stage.routes ? ' project-flow-stage--routes' : ''}"><h4>${escapeHtml(stage.title)}</h4>${renderNodes(stage.nodes || stage.routes, Boolean(stage.routes))}</div>`).join('')}
    ${renderProcessConnector()}
    <div class="project-flow-output project-flow-output--${diagram.output.kind}"><header>${icon(outputIcons[diagram.output.kind])}<div><span class="process-flow-label">Результат</span><h4>${escapeHtml(diagram.output.title)}</h4></div></header><dl>${diagram.output.fields.map(([label, detail]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(detail)}</dd></div>`).join('')}</dl></div>
  </figure></aside>`;
}
