import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, readFile, rename, stat, unlink } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));

async function checksum(file) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  return hash.digest('hex');
}

export async function ensureRemoteMedia(item, { root = projectRoot, fetcher = fetch } = {}) {
  const target = resolve(root, item.path);
  const within = relative(resolve(root, 'public'), target);
  if (!within || within.startsWith('..') || isAbsolute(within)) {
    throw new Error(`Медиа должно находиться внутри public: ${item.path}`);
  }
  if (!Number.isSafeInteger(item.bytes) || item.bytes <= 0 || !/^[a-f\d]{64}$/.test(item.sha256)) {
    throw new Error(`Некорректный размер или SHA-256: ${item.path}`);
  }

  let existing;
  try { existing = await stat(target); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (existing) {
    if (existing.isFile() && existing.size === item.bytes && await checksum(target) === item.sha256) {
      return { path: item.path, bytes: item.bytes, sha256: item.sha256, downloaded: false };
    }
    throw new Error(`Локальный файл отличается от ожидаемого: ${item.path}. Он сохранён без изменений.`);
  }

  const url = new URL(item.downloadUrl);
  if (url.protocol !== 'https:') throw new Error('Для загрузки медиа требуется HTTPS.');
  await mkdir(dirname(target), { recursive: true });
  const temporary = `${target}.${process.pid}.part`;
  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), 180000);
  try {
    // Range requests return the public MP4 instead of Drive's download confirmation page.
    const response = await fetcher(url, { headers: { Range: 'bytes=0-' }, signal: abort.signal });
    const type = response.headers.get('content-type')?.split(';')[0];
    if (![200, 206].includes(response.status) || type !== 'video/mp4' || !response.body) {
      await response.body?.cancel();
      throw new Error(`Google Drive не вернул MP4: HTTP ${response.status}, ${type || 'нет Content-Type'}. Проверьте доступ к файлу.`);
    }
    const length = response.headers.get('content-length');
    if (length !== null && Number(length) !== item.bytes) {
      await response.body.cancel();
      throw new Error(`Размер ответа Google Drive не совпадает с ожидаемым: ${item.path}`);
    }

    let bytes = 0;
    let signature = Buffer.alloc(0);
    const hash = createHash('sha256');
    const validate = new Transform({
      transform(chunk, encoding, next) {
        bytes += chunk.length;
        if (bytes > item.bytes) return next(new Error('Размер загрузки превысил ожидаемый.'));
        if (signature.length < 32) signature = Buffer.concat([signature, chunk.subarray(0, 32 - signature.length)]);
        hash.update(chunk);
        next(null, chunk);
      },
    });
    await pipeline(Readable.fromWeb(response.body), validate, createWriteStream(temporary, { flags: 'wx' }));
    const actualHash = hash.digest('hex');
    if (bytes !== item.bytes || actualHash !== item.sha256 || !signature.includes(Buffer.from('ftyp'))) {
      throw new Error(`Проверка MP4 не пройдена: ${item.path}. Размер или SHA-256 не совпадает.`);
    }
    await rename(temporary, target);
    return { path: item.path, bytes, sha256: actualHash, downloaded: true };
  } finally {
    clearTimeout(timeout);
    abort.abort();
    try { await unlink(temporary); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const manifest = JSON.parse(await readFile(new URL('./remote-media.json', import.meta.url), 'utf8'));
    for (const item of manifest) {
      console.log(`Проверка медиа: ${item.path}`);
      const result = await ensureRemoteMedia(item);
      console.log(result.downloaded ? 'Ролик загружен с Google Drive, размер и SHA-256 проверены.' : 'Локальная копия проверена, скачивание не требуется.');
    }
  } catch (error) {
    console.error(`Подготовка медиа остановлена: ${error.message}`);
    process.exitCode = 1;
  }
}
