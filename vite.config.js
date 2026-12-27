import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { crx } from '@crxjs/vite-plugin'
import VueI18nPlugin from '@intlify/unplugin-vue-i18n/vite'
import manifest from './manifest.json'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [
    vue(),
    crx({ manifest }),
    // 预编译语言包，避免运行时编译消息（MV3 CSP 禁止 new Function）
    VueI18nPlugin({
      runtimeOnly: true,
      compositionOnly: true,
      include: [fileURLToPath(new URL('./src/newtab/i18n/locales/**', import.meta.url))],
    }),
  ],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  server: {
    port: 9130,
    strictPort: true,
    hmr: {
      port: 9130,
    },
    cors: true,
  },
})
