import { fileURLToPath, URL } from 'url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
	server: {
		host: true,
		port: 8888,
		open: false
	},
	plugins: [react()],
	resolve: {
		alias: {
			// src: resolveApp('src'),
			'src': fileURLToPath(new URL('./src', import.meta.url))
		}
	},
	css: {
		preprocessorOptions: {
			less: {
				javascriptEnabled: true,
				modifyVars: {
					hack: `true; @import (reference) "${path.resolve('src/assets/theme.less')}";`
				}
			}
		}
	}
})
