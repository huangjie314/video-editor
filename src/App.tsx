import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import { ConfigProvider } from 'antd'
import locale from 'antd/lib/locale/zh_CN'
import Router from 'src/router/index'

const App: React.FC = () => {
	return (
		<ConfigProvider locale={locale}>
			<BrowserRouter>
				<Router />
			</BrowserRouter>
		</ConfigProvider>
	)
}

export default App
