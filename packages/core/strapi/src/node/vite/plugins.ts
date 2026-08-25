import { promises as fs } from 'node:fs';
import { extname, join } from 'node:path';
import { promisify } from 'node:util';
import zlib from 'node:zlib';

import type { Plugin } from 'vite';

import { getDocumentHTML } from '../staticFiles';
import type { BuildContext } from '../create-build-context';

const gzip = promisify(zlib.gzip);
const brotli = promisify(zlib.brotliCompress);

/**
 * Text assets worth shipping precompressed. HTML is deliberately excluded: the
 * admin shell is tiny and is streamed by the SPA fallback with its own
 * no-cache headers, so a compressed sibling would bring no benefit.
 */
const COMPRESSIBLE_EXTENSIONS = ['.js', '.mjs', '.css', '.svg', '.json', '.txt'];
const MIN_COMPRESSIBLE_SIZE = 1024;

/**
 * Emit `.gz` and `.br` siblings for the compressible build assets. The static
 * file middleware (koa-send) automatically serves a precompressed sibling when
 * the client advertises support for it, so this turns compression on for the
 * admin panel without spending CPU compressing on every request.
 */
const precompressAssetsPlugin = (ctx: BuildContext): Plugin => {
  return {
    name: 'strapi/server/precompress-assets',
    apply: 'build',
    async writeBundle(options, bundle) {
      const outDir = options.dir ?? ctx.distPath;

      const targets = Object.values(bundle).filter((file) => {
        if (!COMPRESSIBLE_EXTENSIONS.includes(extname(file.fileName))) {
          return false;
        }

        const source = file.type === 'chunk' ? file.code : file.source;

        return typeof source === 'string' && Buffer.byteLength(source) >= MIN_COMPRESSIBLE_SIZE;
      });

      await Promise.all(
        targets.map(async (file) => {
          const filePath = join(outDir, file.fileName);
          const contents = await fs.readFile(filePath);

          const [gzipped, brotlied] = await Promise.all([
            gzip(contents, { level: zlib.constants.Z_BEST_COMPRESSION }),
            brotli(contents, {
              params: {
                [zlib.constants.BROTLI_PARAM_QUALITY]: zlib.constants.BROTLI_MAX_QUALITY,
                [zlib.constants.BROTLI_PARAM_SIZE_HINT]: contents.byteLength,
              },
            }),
          ]);

          await Promise.all([
            fs.writeFile(`${filePath}.gz`, gzipped),
            fs.writeFile(`${filePath}.br`, brotlied),
          ]);
        })
      );
    },
  };
};

const buildFilesPlugin = (ctx: BuildContext): Plugin => {
  const CHUNK_ID = '.strapi/client/app.js';

  return {
    name: 'strapi/server/build-files',
    apply: 'build',
    buildStart() {
      this.emitFile({
        type: 'chunk',
        id: CHUNK_ID,
        name: 'strapi',
      });
    },
    async generateBundle(_options, outputBundle) {
      const bundle = outputBundle;
      const entryFile = Object.values(bundle).find(
        (file) =>
          file.type === 'chunk' && file.name === 'strapi' && file.facadeModuleId?.endsWith(CHUNK_ID)
      );

      if (!entryFile) {
        throw new Error(`Failed to find entry file in bundle (${CHUNK_ID})`);
      }

      if (entryFile.type !== 'chunk') {
        throw new Error('Entry file is not a chunk');
      }

      const entryFileName = entryFile.fileName;
      const entryPath = [ctx.basePath.replace(/\/+$/, ''), entryFileName].join('/');

      this.emitFile({
        type: 'asset',
        fileName: 'index.html',
        source: getDocumentHTML({
          logger: ctx.logger,
          props: {
            entryPath,
          },
        }),
      });
    },
  };
};

export { buildFilesPlugin, precompressAssetsPlugin };
