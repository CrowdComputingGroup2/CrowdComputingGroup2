import { defineConfig } from 'vite';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const projectRoot = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
    root: resolve(projectRoot, 'frontend'),
    envDir: projectRoot,
    base: '/CrowdComputingGroup2/',

    build: {
        outDir: 'dist',
        rollupOptions: {
            input: {
                index: resolve(__dirname, 'frontend/index.html'),
                instructions: resolve(__dirname, 'frontend/instructions.html'),
                practice: resolve(__dirname, 'frontend/practice.html'),
                task: resolve(__dirname, 'frontend/task.html'),
                final: resolve(__dirname, 'frontend/final.html'),
            },
        },
    },
});