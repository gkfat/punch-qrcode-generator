import {
    fileURLToPath, URL, 
} from 'node:url';

import { 
    defineConfig,
    loadEnv, 
} from 'vite';
import vue from '@vitejs/plugin-vue';
import vueDevTools from 'vite-plugin-vue-devtools';
import vuetify from 'vite-plugin-vuetify';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
    // 載入環境變數
    const env = loadEnv(mode, process.cwd(), '');
    
    return {
        plugins: [
            vue(),
            vueDevTools(),
            vuetify({ autoImport: true }),
        ],
        resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
        // 定義全域變數（可選）
        define: { __APP_VERSION__: JSON.stringify(env.VITE_APP_VERSION || '1.0.0') },
    };
});
