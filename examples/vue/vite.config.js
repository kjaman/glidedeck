import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

// dedupe: only needed because this example links the package from a folder.
export default defineConfig({ plugins: [vue()], resolve: { dedupe: ['vue'] } });
