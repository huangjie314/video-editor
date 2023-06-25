import { fileURLToPath, URL } from 'url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import commonjs from '@rollup/plugin-commonjs';

// https://vitejs.dev/config/
export default defineConfig({
	server: {
		host: true,
		port: 8888,
		open: false
	},
	plugins: [
		react(), 
		commonjs(), 
		],
	resolve: {
		alias: {
			'src': fileURLToPath(new URL('./src', import.meta.url)),
			'utils': fileURLToPath(new URL('./src/utils', import.meta.url)),
			'config': fileURLToPath(new URL('./src/config', import.meta.url))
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
	},
	define: {
		'import.meta.env.BOSS_ENV': JSON.stringify(process.env.BOSS_ENV || 'dev')
	},
	build: {
		rollupOptions: {
			// external: ['react', 'react-dom'],
			output: {
				// globals: {
				// 	'react': 'React',
				// 	'react-dom': 'ReactDOM'
				// },
				// paths: {
				// 	'react': 'https://unpkg.com/react@18.2.0/umd/react.production.min.js',
				// 	'react-dom': 'https://unpkg.com/react-dom@18.2.0/umd/react-dom.production.min.js'
				// }
			}
		}
	}
})
