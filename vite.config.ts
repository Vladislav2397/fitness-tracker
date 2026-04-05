import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import vueDevTools from 'vite-plugin-vue-devtools'

/** GitHub Pages: репозиторий по адресу https://<user>.github.io/fitness-tracker/ */
const BASE = '/fitness-tracker/'

// https://vite.dev/config/
export default defineConfig({
    base: BASE,
    plugins: [
        vue(),
        vueDevTools(),
        VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['favicon.ico', 'pwa-192x192.png', 'pwa-512x512.png'],
            manifest: {
                name: 'Трекер тренировок',
                short_name: 'Тренировки',
                description: 'Подходы и повторения под метроном 60 уд/мин',
                theme_color: '#0f1419',
                background_color: '#0f1419',
                display: 'standalone',
                start_url: BASE,
                scope: BASE,
                lang: 'ru',
                orientation: 'portrait',
                icons: [
                    {
                        src: 'pwa-192x192.png',
                        sizes: '192x192',
                        type: 'image/png',
                        purpose: 'any',
                    },
                    {
                        src: 'pwa-512x512.png',
                        sizes: '512x512',
                        type: 'image/png',
                        purpose: 'any maskable',
                    },
                ],
            },
            workbox: {
                globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
            },
        }),
    ],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
})
