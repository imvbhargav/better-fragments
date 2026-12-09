import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export default function offlineArchive() {
  return {
    name: 'offline-archive',
    hooks: {
      async 'astro:build:done'({ dir, logger }) {
        const output = fileURLToPath(dir);
        const worker = await readFile(new URL('./worker.js', import.meta.url), 'utf8');
        const version = createHash('sha256').update(worker);
        const pages = [];
        const assets = [];
        for (const file of (await readdir(output, { recursive: true, withFileTypes: true }))
          .filter((entry) => entry.isFile())
          .map((entry) => relative(output, join(entry.parentPath, entry.name)))
          .sort()) {
          const path = '/' + file.split(sep).map(encodeURIComponent).join('/');
          if (path.endsWith('/index.html')) {
            pages.push(path.slice(0, -'index.html'.length));
          } else if (/\.(?:css|m?js|woff2?|ttf|otf|avif|gif|ico|jpe?g|png|svg|webp|webmanifest)$/i.test(path)) {
            assets.push(path);
          } else {
            continue;
          }
          version.update(path).update(await readFile(join(output, file)));
        }

        const config = { version: version.digest('hex').slice(0, 16), pages, assets };
        await writeFile(new URL('sw.js', dir), `const build = ${JSON.stringify(config)};\n${worker}`);
        logger.info(`Prepared ${pages.length} pages and ${assets.length} assets for offline use.`);
      }
    }
  };
}
