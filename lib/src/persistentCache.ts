import fs from 'node:fs';
import path from 'node:path';
import type { App } from 'electron';
import resolve from 'resolve';

export type PersistentCache = {
    /** Absolute path of the `cacheHandler` to give Next.js. */
    handler: string;
    /** Whether the image optimizer now caches into the folder, otherwise images must be served as they are. */
    images: boolean;
};

/** `true` is Electron's `userData` folder of the app. */
export function resolveCacheDir(option: string | true): string {
    if (option !== true) return path.resolve(option);
    // Only when asked for: the tests and non-Electron callers never load Electron
    const { app } = require('electron') as { app: App };
    return path.join(app.getPath('userData'), 'next');
}

/**
 * The image optimizer's folder is fixed to `<distDir>/cache/images`, without an option, and it is set in the
 * constructor. An accessor on the prototype takes that assignment and answers with our folder. A probe checks the patch
 * took, so a Next.js that changes the class falls back to serving images as they are.
 */
function persistImages(dir: string, imagesDir: string): boolean {
    let proto: object | undefined;
    try {
        const { ImageOptimizerCache } = require(resolve.sync('next/dist/server/image-optimizer', { basedir: dir }));
        proto = ImageOptimizerCache.prototype;
        Object.defineProperty(proto, 'cacheDir', { configurable: true, get: () => imagesDir, set: () => {} });
        const probe = new ImageOptimizerCache({ distDir: '', nextConfig: { images: {}, experimental: {} } });
        if (probe.cacheDir === imagesDir) return true;
    } catch {
        // falls through to the warning
    }
    if (proto) delete (proto as { cacheDir?: unknown }).cacheDir;
    console.warn(
        '[next-electron-rsc] experimental_cacheDir: cannot move the image cache, images are served as they are',
    );
    return false;
}

/** Prepares the cache folder for the `cacheHandler` and the image optimizer, see `createHandler`'s `experimental_cacheDir`. */
export function persistCache({ dir, cacheDir }: { dir: string; cacheDir: string }): PersistentCache {
    fs.mkdirSync(cacheDir, { recursive: true });
    process.env.__NEXT_ELECTRON_RSC_CACHE = JSON.stringify({ dir, cacheDir });
    return {
        handler: path.join(__dirname, 'cacheHandler.js'),
        images: persistImages(dir, path.join(cacheDir, 'images')),
    };
}
