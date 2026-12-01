import { readFile, readdir, writeFile } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import { normalizePath } from 'vite';

const rootAsset = /(^|[\s"'`(,])\/(?=(?:images|media|mockups|fonts)\/|(?:resume\.pdf|favicon\.svg)(?:[?#\s"'`),>]|$))/gm;

export function rebasePublicAssets(text, base) {
  if (base === '/') return text;
  if (!base.startsWith('/') || !base.endsWith('/') || base.startsWith('//')) {
    throw new Error('Public asset base must be an absolute path with a trailing slash.');
  }
  return text.replace(rootAsset, (_, separator) => `${separator}${base}`);
}

export function publicAssetBase() {
  let config;
  let sourceRoot;
  return {
    name: 'portfolio-public-asset-base',
    apply: 'build',
    enforce: 'post',
    configResolved(resolved) {
      config = resolved;
      sourceRoot = `${normalizePath(resolve(config.root, 'src'))}/`;
    },
    transform(code, id) {
      const file = normalizePath(id.split('?')[0]);
      if (config.base === '/' || !file.startsWith(sourceRoot) || !/\.(?:[cm]?[jt]sx?|json)$/i.test(file)) return;
      const rewritten = rebasePublicAssets(code, config.base);
      if (rewritten !== code) return { code: rewritten, map: null };
    },
    transformIndexHtml: {
      order: 'post',
      handler(html) { return rebasePublicAssets(html, config.base); },
    },
    async closeBundle() {
      if (config.base === '/' || !config.publicDir || !config.build.write) return;
      const output = resolve(config.root, config.build.outDir);
      // Public prototypes are copied verbatim by Vite; update their output copies only.
      async function rewriteCopies(directory) {
        for (const entry of await readdir(directory, { withFileTypes: true })) {
          const source = resolve(directory, entry.name);
          if (entry.isDirectory()) await rewriteCopies(source);
          else if (entry.isFile() && /\.(?:html|css|m?js|json|svg)$/i.test(entry.name)) {
            const file = resolve(output, relative(config.publicDir, source));
            const text = await readFile(file, 'utf8');
            const rewritten = rebasePublicAssets(text, config.base);
            if (rewritten !== text) await writeFile(file, rewritten, 'utf8');
          }
        }
      }
      await rewriteCopies(config.publicDir);
    },
  };
}
