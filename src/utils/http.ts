import axios from 'axios'
import cookie from 'js-cookie'
import Config from 'src/config/config'

const instance = axios.create({
	baseURL: Config.serviceUrl,
	timeout: 10000
})

export default {
	get: (url: string, data?: any): Promise<any> => {
		return new Promise((resolve) => {
			if (data === undefined) data = {}

			if (cookie.get(Config.ticketName) && cookie.get(Config.uidName) && cookie.get(Config.userName) && cookie.get(Config.userId)) {
				data.cookieTicket = cookie.get(Config.ticketName)   // oss ticket
				data.cookieUid = cookie.get(Config.uidName)         // oss uid
				data.cookieUserName = cookie.get(Config.userName)   // oss username
				data.cookieUserId = cookie.get(Config.userId)       // userid
			}

			if (data) {
				url += '?'
				for (const key in data) {
					url += `${key}=${data[key]}&`
				}
				url = url.substring(0, url.length - 1)
			}
			
			instance.get(url).then(res => {
				if (res.status === 200) {
					resolve(res.data)
				} else {
					resolve({
						code: 2000,
						data: {},
						message: '服务异常：' + url
					})
				}
			}).catch(() => {
				resolve({
					code: 3000,
					data: {},
					message: '服务异常：' + url
				})
			})
		})
	},
	post: (url: string, data: any): Promise<any> => {
		return new Promise((resolve) => {
			if (data === undefined) data = {}

			if (cookie.get(Config.ticketName) && cookie.get(Config.uidName) && cookie.get(Config.userName) && cookie.get(Config.userId)) {
				data.cookieTicket = cookie.get(Config.ticketName)
				data.cookieUid = cookie.get(Config.uidName)
				data.cookieUserName = cookie.get(Config.userName)
				data.cookieUserId = cookie.get(Config.userId)
			}

			instance.post(url, data).then(res => {				
				if (res.status === 200) {
					resolve(res.data)
				} else {
					resolve({
						code: 2000,
						data: {},
						message: '服务异常：' + url
					})
				}
			}).catch(() => {
				resolve({
					code: 3000,
					data: {},
					message: '服务异常：' + url
				})
			})
		})
	}
}
