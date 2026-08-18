import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
    plugins: [react()],
    build: {
        // Build straight into Quarkus's static resources folder —
        // no Dockerfile changes needed, Maven just packages this as-is.
        outDir: path.resolve(__dirname, '../src/main/resources/META-INF/resources'),
        emptyOutDir: true,
    },
    server: {
        // Dev-mode only: proxy API calls to your running Quarkus backend
        proxy: {
            '/api': 'http://localhost:8080',
        },
    },
});