import { defineConfig } from 'vite';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const projectRoot = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
    root: resolve(projectRoot, 'frontend'),
    envDir: projectRoot,
    base: '/CrowdComputingGroup2/'
});