// Runs in the page. Includes CSS decorations, not only <img> elements.
export function collectVisibleAssets(input) {
  const { selector, decode = false } = typeof input === 'string' ? { selector: input } : input;
  const root = document.querySelector(selector);
  const assets = new Map();
  const visible = element => {
    if (!element.getClientRects().length) return false;
    const rect = element.getBoundingClientRect();
    let left = Math.max(0, rect.left), top = Math.max(0, rect.top);
    let right = Math.min(innerWidth, rect.right), bottom = Math.min(innerHeight, rect.bottom);
    for (let current = element; current; current = current.parentElement) {
      const style = getComputedStyle(current);
      if (style.visibility === 'hidden' || style.display === 'none' || Number(style.opacity) === 0) return false;
      if (current !== element && current !== document.documentElement) {
        const bounds = current.getBoundingClientRect();
        if (/(hidden|clip|auto|scroll)/.test(style.overflowX)) { left = Math.max(left, bounds.left); right = Math.min(right, bounds.right); }
        if (/(hidden|clip|auto|scroll)/.test(style.overflowY)) { top = Math.max(top, bounds.top); bottom = Math.min(bottom, bounds.bottom); }
      }
      if (right <= left || bottom <= top) return false;
    }
    return true;
  };
  if (decode) return Promise.all([...root.querySelectorAll('img[src]')].filter(visible).map(async image => {
    try { await image.decode(); return null; }
    catch { return image.currentSrc || image.src; }
  })).then(results => results.filter(Boolean));
  function add(value, kind, element) {
    if (!value || /^(data:|about:|blob:)/.test(value)) return;
    const url = new URL(value, location.href).href;
    if (new URL(url).origin !== location.origin) return;
    const rect = element.getBoundingClientRect();
    const item = assets.get(url) || { url, kinds: [], displayWidth: 0, displayHeight: 0 };
    if (!item.kinds.includes(kind)) item.kinds.push(kind);
    item.displayWidth = Math.max(item.displayWidth, Math.round(rect.width));
    item.displayHeight = Math.max(item.displayHeight, Math.round(rect.height));
    if (element instanceof HTMLImageElement) {
      item.naturalWidth = element.naturalWidth;
      item.naturalHeight = element.naturalHeight;
      item.complete = element.complete && element.naturalWidth > 0;
    }
    assets.set(url, item);
  }
  for (const element of [root, ...root.querySelectorAll('*')]) {
    if (!visible(element)) continue;
    if (element instanceof HTMLImageElement) add(element.currentSrc || element.src, 'img', element);
    if (element instanceof SVGImageElement) add(element.href.baseVal, 'svg', element);
    for (const pseudo of [null, '::before', '::after']) {
      const style = getComputedStyle(element, pseudo);
      if (pseudo && (style.content === 'none' || style.display === 'none')) continue;
      for (const property of ['backgroundImage', 'borderImageSource', 'maskImage']) {
        for (const match of style[property].matchAll(/url\(["']?([^"')]+)["']?\)/g)) add(match[1], property, element);
      }
    }
  }
  return [...assets.values()];
}

