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
import { renderChapters } from './render.js';
import { initMotion } from './motion.js';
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

renderChapters();
const motion = initMotion();
initPersonalHero();
initCaseDialog(motion);
initCatalog();
initDemos(motion);
initVideoDemo();
initBannerCity();
initPaletteFan();
initLlmEditor();
initMarketplace(motion);
initYoutubeMonitor();
initBrandMentions();
initCreativeTrends();
initOutdoorLocations();
initVideoEntities();
initSemanticVideoSearch();
initVideoTagging();
initUnauthorizedTrade();
initTenderPricing(motion);
document.querySelector('#year').textContent = new Date().getFullYear();

const themeToggle = document.querySelector('.theme-toggle');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => document.documentElement.dataset.theme
  ? document.documentElement.dataset.theme === 'dark'
  : systemTheme.matches;

function updateThemeControl() {
  themeToggle.textContent = isDark() ? 'Светлая' : 'Тёмная';
  themeToggle.setAttribute('aria-label', `${themeToggle.textContent} тема`);
  themeToggle.title = isDark() ? 'Включить светлую тему' : 'Включить тёмную тему';
  document.querySelector('meta[name="theme-color"]').content = isDark() ? '#1c2421' : '#f3f4f0';
}

themeToggle.addEventListener('click', () => {
  const theme = isDark() ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('portfolio-theme', theme); } catch { /* Theme works without persistence. */ }
  updateThemeControl();
});
systemTheme.addEventListener('change', updateThemeControl);
updateThemeControl();
