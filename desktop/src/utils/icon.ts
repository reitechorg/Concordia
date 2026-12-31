import { fileURLToPath } from 'node:url';

// Resolved relative to this module (dist/utils), so it works regardless of the
// working directory, both in development and inside the packaged app.asar
export const iconPath = fileURLToPath(new URL('../../build/icon.png', import.meta.url));
