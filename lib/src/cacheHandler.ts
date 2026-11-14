import path from 'node:path';
import resolve from 'resolve';

/**
 * Next.js `cacheHandler` that keeps the ISR and fetch cache on disk outside the app (see `experimental_cacheDir`).
 *
 * It is Next.js's own file system cache with its folder moved: the fetch cache goes to `<cacheDir>/cache/fetch-cache`,
 * rendered pages to `<cacheDir>/server`. Prerendered pages of the build are not read from the packaged app, they render
 * once on first request.
 *
 * Next.js loads this file by path, so the folders come in through the environment `createHandler` sets.
 */
const { dir, cacheDir } = JSON.parse(process.env.__NEXT_ELECTRON_RSC_CACHE!) as { dir: string; cacheDir: string };

// The `FileSystemCache` of the Next.js the app runs, not of the one this package was installed beside
const FileSystemCache: new (ctx: Record<string, unknown>) => object = require(
    resolve.sync('next/dist/server/lib/incremental-cache/file-system-cache', { basedir: dir }),
).default;

// oxlint-disable-next-line import/no-default-export -- Next.js loads a cacheHandler by its default export
export default class CacheHandler extends FileSystemCache {
    constructor(ctx: Record<string, unknown>) {
        super({ ...ctx, serverDistDir: path.join(cacheDir, 'server'), flushToDisk: true });
    }
}
