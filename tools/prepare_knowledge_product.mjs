import { mkdirSync, copyFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { knowledgeDocuments } from '../src/data/demo-data.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const destination = resolve(root, 'public/mockups/knowledge');
const fonts = resolve(destination, 'fonts');
mkdirSync(fonts, { recursive: true });
for (const subset of ['cyrillic', 'latin']) {
  copyFileSync(
    resolve(root, `node_modules/@fontsource-variable/manrope/files/manrope-${subset}-wght-normal.woff2`),
    resolve(fonts, `manrope-${subset}.woff2`),
  );
}
copyFileSync(resolve(root, 'node_modules/@fontsource-variable/manrope/LICENSE'), resolve(fonts, 'LICENSE.txt'));
writeFileSync(resolve(destination, 'data.js'), `// Учебные документы для макета продукта.\nexport const documents = ${JSON.stringify(knowledgeDocuments, null, 2)};\n`, 'utf8');
console.log('Prepared mock product data, self-hosted fonts and font license.');
