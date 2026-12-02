import '@fontsource-variable/manrope';
import 'lenis/dist/lenis.css';
import './styles.css';
import './hero-personal.css';
import './hero-binary.css';
import './case-process.css';
import './case-knowledge-process.css';
import './case-telemetry-process.css';
import './case-project-process.css';
import './case-slots.css';
import './banner-city.css';
import './palette-fan.css';
import './llm-editor.css';
import './marketplace-gallery.css';
import './youtube-monitor.css';
import './brand-mentions.css';
import './creative-trends.css';
import './outdoor-locations.css';
import './video-entities.css';
import './semantic-video-search.css';
import './video-tagging.css';
import './unauthorized-trade.css';
import './tender-pricing.css';
import './tender-grounded.css';
import './case-paging.css';
import './project-topics.css';
import './project-navigation.css';
import './case-loading.css';
import { renderChapters } from './render.js';
import { initMotion } from './motion.js';
import { initProjectNavigation } from './project-navigation.js';
import { initPersonalHero } from './hero-personal.js';
import { initCatalog } from './catalog.js';
import { initCaseDialog } from './dialog.js';
import { initDemos } from './demos.js';
import { initVideoDemo } from './video-demo.js';
import { initBannerCity } from './banner-city.js';
import { initPaletteFan } from './palette-fan.js';
import { initLlmEditor } from './llm-editor.js';
import { initMarketplace } from './marketplace-gallery.js';
import { initYoutubeMonitor } from './youtube-monitor.js';
import { initBrandMentions } from './brand-mentions.js';
import { initCreativeTrends } from './creative-trends.js';
import { initOutdoorLocations } from './outdoor-locations.js';
import { initVideoEntities } from './video-entities.js';
import { initSemanticVideoSearch } from './semantic-video-search.js';
import { initVideoTagging } from './video-tagging.js';
import { initUnauthorizedTrade } from './unauthorized-trade.js';
import { initTenderPricing } from './tender-pricing.js';
import { initCaseLoading } from './case-loading.js';

const projectTopics = renderChapters();
const motion = initMotion();
initPersonalHero();
initCaseDialog(motion);
initCatalog();
initCaseLoading([
  ...['knowledge', 'agro', 'feedback', 'wildlife', 'payments'].map(slug => [`.chapter-${slug}`, () => initDemos(motion, slug)]),
  ['.chapter-video', initVideoDemo],
  ['.banner-city', initBannerCity],
  ['.palette-fan', initPaletteFan],
  ['.llm-editor', initLlmEditor],
  ['.marketplace', () => initMarketplace(motion)],
  ['.youtube-monitor', initYoutubeMonitor],
  ['.brand-mentions', initBrandMentions],
  ['.creative-trends', initCreativeTrends],
  ['.outdoor-locations', initOutdoorLocations],
  ['.entity-extraction', initVideoEntities],
  ['.semantic-video-search', initSemanticVideoSearch],
  ['.video-tagging', initVideoTagging],
  ['.trade-detection', initUnauthorizedTrade],
  ['.tender-pricing', () => initTenderPricing(motion)],
]);
initProjectNavigation(projectTopics, motion);
document.querySelector('#year').textContent = new Date().getFullYear();

const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => document.documentElement.dataset.theme
  ? document.documentElement.dataset.theme === 'dark'
  : systemTheme.matches;

function updateThemeColor() {
  document.querySelector('meta[name="theme-color"]').content = isDark() ? '#1c2421' : '#f3f4f0';
}

systemTheme.addEventListener('change', updateThemeColor);
updateThemeColor();
