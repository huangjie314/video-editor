import { RouteObject } from './types'
import lazyLoad from './lazyLoad'
import React from 'react'

const routers: RouteObject[] = [
	{
		path: '/workSpace',
		element: lazyLoad(() => import('src/view/home/index')),
		meta: {
			key: 'home',
			path: '/home',
			title: '',
			auth: ['root', 'develop', 'test', 'read']
		},
		children: [
			{
				path: '',
				element: lazyLoad(() => import('src/view/workSpace/index')),
				meta: {
					key: 'workSpace',
					path: '/home/workSpace',
					title: '创作空间',
					auth: ['root', 'develop', 'test', 'read'],
					icon: 'CodeOutlined'
				}
			}
		]
	},
]

export default routers
