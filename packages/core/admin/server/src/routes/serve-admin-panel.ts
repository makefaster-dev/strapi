import type { ServerResponse } from 'http';
import type { Context, Next } from 'koa';
import { resolve, join, extname, basename } from 'path';
import fse from 'fs-extra';
import koaStatic from 'koa-static';
import type { Core } from '@strapi/types';

const ADMIN_SHELL_CACHE_CONTROL = 'no-cache';
const ADMIN_SHELL_SURROGATE_CONTROL = 'no-store';
const HASHED_ASSET_CACHE_CONTROL = 'public, max-age=31536000, immutable';

const applyAdminShellCacheHeaders = (setHeader: (name: string, value: string) => void) => {
  setHeader('Cache-Control', ADMIN_SHELL_CACHE_CONTROL);
  setHeader('Surrogate-Control', ADMIN_SHELL_SURROGATE_CONTROL);
};

/**
 * The client needs these public payloads before it can render anything, but it
 * can only request them once the entry bundle has downloaded and executed.
 * Inlining them into the HTML shell removes those blocking round trips. The
 * responses are computed per request (the shell is served with no-cache), so
 * the data is as fresh as the endpoints themselves.
 */
const getBootData = async (strapi: Core.Strapi): Promise<string> => {
  try {
    const adminController = strapi.controller('admin::admin' as never) as unknown as {
      init: () => Promise<{ data: unknown }>;
      getProjectType: () => Promise<{ data: unknown }> | { data: unknown };
    };

    const [init, projectType] = await Promise.all([
      adminController.init(),
      adminController.getProjectType(),
    ]);

    const bootData = { init: init.data, projectType: projectType.data };

    // `<` is escaped so user-influenced values (e.g. logo URLs) cannot close the script tag.
    return `<script>window.__STRAPI_BOOT_DATA__ = ${JSON.stringify(bootData).replace(/</g, '\\u003c')};</script>`;
  } catch {
    // The client falls back to fetching the endpoints itself.
    return '';
  }
};

const registerAdminPanelRoute = ({ strapi }: { strapi: Core.Strapi }) => {
  let buildDir = resolve(strapi.dirs.dist.root, 'build');

  if (!fse.pathExistsSync(buildDir)) {
    buildDir = resolve(__dirname, '../../build');
  }

  let indexTemplate: string | undefined;

  const serveAdminMiddleware = async (ctx: Context, next: Next) => {
    await next();

    if (ctx.method !== 'HEAD' && ctx.method !== 'GET') {
      return;
    }

    if (ctx.body != null || ctx.status !== 404) {
      return;
    }

    if (indexTemplate === undefined) {
      indexTemplate = await fse.readFile(join(buildDir, 'index.html'), 'utf8');
    }

    const bootDataScript = await getBootData(strapi);

    applyAdminShellCacheHeaders((name, value) => {
      ctx.set(name, value);
    });
    ctx.type = 'html';
    ctx.body = bootDataScript
      ? indexTemplate.replace('</head>', `${bootDataScript}</head>`)
      : indexTemplate;
  };

  strapi.server.routes([
    {
      method: 'GET',
      path: `${strapi.config.admin.path}/:path*`,
      handler: [
        serveAdminMiddleware,
        serveStatic(buildDir, {
          maxage: 0,
          defer: false,
          index: 'index.html',
          setHeaders(res: ServerResponse, path: string) {
            const ext = extname(path);
            if (ext === '.html') {
              applyAdminShellCacheHeaders((name, value) => {
                res.setHeader(name, value);
              });
              return;
            }

            res.setHeader('Cache-Control', HASHED_ASSET_CACHE_CONTROL);
          },
        }),
      ],
      config: { auth: false },
    },
  ]);
};

// serveStatic is not supposed to be used to serve a folder that have sub-folders
export const serveStatic = (filesDir: any, koaStaticOptions = {}) => {
  const serve = koaStatic(filesDir, koaStaticOptions);

  return async (ctx: Context, next: Next) => {
    if (!extname(ctx.path)) {
      await next();
      return;
    }

    const prev = ctx.path;
    const newPath = `/${basename(ctx.path)}`;

    ctx.path = newPath;
    await serve(ctx, async () => {
      ctx.path = prev;
      await next();
      ctx.path = newPath;
    });
    ctx.path = prev;
  };
};

export default registerAdminPanelRoute;
