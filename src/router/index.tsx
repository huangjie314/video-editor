import React from 'react'
import { Navigate, useRoutes } from 'react-router-dom'
import { RouteObject, AuthMenu } from './types'
import AllRouters from './routers'
import Page403 from 'src/view/403/index'
import Page404 from 'src/view/404/index'
import Home from "src/view/home/index"

interface SideItem {
	title?: string,
	path?: string,
	icon?: string,
}
interface SideMenu {
	meta: SideItem,
	list: SideItem[],
}

// 全局路由配置
const routers: RouteObject[] = [
	{
		path: '/',
		element: <Home />,
	},
	{
		path: '/403',
		element: <Page403 />
	},
	{
		path: '*',
		element: <Page404 />
	},
	...AllRouters
]

// 需要隐藏菜单等模块的页面
export const hideLayoutPaths: string[] = [
	'/403',
	'/404'
]

export const getMenuList = (): AuthMenu[] => {
	const menuList: AuthMenu[] = []
	for (let i = 0; i < AllRouters.length; i++) {
		const routerItem = AllRouters[i]
		if (routerItem.meta) {
			const { title, key = "", path = "", icon = "" } = routerItem.meta
			let menuItem: AuthMenu = {
				title,
				key,
				path,
				icon
			}

			routerItem?.children?.map(item => {
				let menuChild: AuthMenu = {
					title: item.meta?.title || "",
					key: item.meta?.key || "",
					path: item.meta?.path || "",
					icon: item.meta?.icon || "",
				}
				menuItem.children?.push(menuChild)
			})
		}
	}
	return menuList
}

// 程序入口router配置
const Router = () => {
	return useRoutes(routers)
}

export default Router
