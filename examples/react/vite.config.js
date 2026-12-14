import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// dedupe: only needed because this example links the package from a folder.
export default defineConfig({ plugins: [react()], resolve: { dedupe: ['react', 'react-dom'] } });
