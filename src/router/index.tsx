import React from 'react'
import { Navigate, useRoutes } from 'react-router-dom'
import { RouteObject, AuthMenu } from './types'
import routes from './routes'

interface SideItem {
	title?: string,
	path?: string,
	icon?: string,
}
interface SideMenu {
	meta: SideItem,
	list: SideItem[],
}

// 需要隐藏菜单等模块的页面
export const hideLayoutPaths: string[] = [
	'/403',
	'/404'
]

export const getMenuList = (): AuthMenu[] => {
	const menuList: AuthMenu[] = []
	for (let i = 0; i < routes.length; i++) {
		const routerItem = routes[i]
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

export default () => useRoutes(routes)
