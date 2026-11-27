import { mkdirSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const destination = resolve(root, 'public/mockups/knowledge');
const fonts = resolve(destination, 'fonts');
const knowledgeDocuments = JSON.parse(readFileSync(resolve(root, 'src/data/knowledge-documents.json'), 'utf8'));
mkdirSync(fonts, { recursive: true });
for (const subset of ['cyrillic', 'latin']) {
  copyFileSync(
    resolve(root, `node_modules/@fontsource-variable/manrope/files/manrope-${subset}-wght-normal.woff2`),
    resolve(fonts, `manrope-${subset}.woff2`),
  );
}
copyFileSync(resolve(root, 'node_modules/@fontsource-variable/manrope/LICENSE'), resolve(fonts, 'LICENSE.txt'));
writeFileSync(resolve(destination, 'data.js'), `// Реальные страницы предоставленных PDF; пояснения подготовлены для макета.\nexport const documents = ${JSON.stringify(knowledgeDocuments, null, 2)};\n`, 'utf8');
console.log('Prepared mock product data, self-hosted fonts and font license.');
