import React from 'react'
import { createRoot } from 'react-dom/client'
import './assets/base.less'
import 'antd/dist/antd.less'
import App from './App'
import checkLogin from 'src/utils/checkLogin'
import Config from 'src/config/config'

const container = document.getElementById('root') as HTMLElement
const root = createRoot(container)

checkLogin().then((accountRole: any) => {
	// 初始化当前角色权限类型
	Config.accountRole = accountRole
	root.render(
		<React.StrictMode>
			<App />
		</React.StrictMode>
	)
})
