import { readdir, realpath, unlink } from 'node:fs/promises';
import { isAbsolute, relative, resolve } from 'node:path';

const inside = (parent, child) => {
  const path = relative(parent, child);
  return path !== '' && !path.startsWith('..') && !isAbsolute(path);
};

export function omitHostedVideoCopies() {
  let config;
  return {
    name: 'portfolio-drive-video-delivery',
    apply: 'build',
    configResolved(resolved) { config = resolved; },
    async closeBundle() {
      if (!config.build.write || !config.publicDir) return;
      const root = await realpath(config.root);
      const source = await realpath(config.publicDir);
      const output = await realpath(resolve(config.root, config.build.outDir));
      if (!inside(root, output) || output === source || inside(source, output) || inside(output, source)) {
        throw new Error('Video output must be a separate build directory inside the project.');
      }
      let omitted = 0;
      async function visit(directory) {
        for (const entry of await readdir(directory, { withFileTypes: true })) {
          const original = resolve(directory, entry.name);
          if (entry.isDirectory()) await visit(original);
          else if (entry.isFile() && /\.(?:mp4|webm|mov)$/i.test(entry.name)) {
            const copy = resolve(output, relative(source, original));
            let target;
            try { target = await realpath(copy); }
            catch (error) { if (error.code === 'ENOENT') continue; throw error; }
            if (!inside(output, target)) throw new Error('Video copy resolves outside the build directory.');
            // Only the generated copy is removed; source recordings remain untouched.
            await unlink(copy);
            omitted++;
          }
        }
      }
      await visit(source);
      config.logger.info(`Google Drive delivery: ${omitted} local video copies omitted from publication.`);
    },
  };
}
