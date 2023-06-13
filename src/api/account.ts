// import http from 'utils/http'
// import type { CommonResult, ListResult } from 'src/types/apiCommonType'

// // 检查账号信息，有就没返回，没有就先创建再返回
// export const checkAccount = async (data: CheckAccountType): Promise<CommonResult<object>> => {
// 	return await http.get('checkAccount', data)
// }

// // 查询账号列表
// export const queryAccountList = async (data: QueryAccountListType): Promise<CommonResult<ListResult<Account>>> => {
// 	return await http.get('queryAccountList', data)
// }

// // 设置账号角色
// export const setAccountRule = async (data: SetRoleParam): Promise<CommonResult<object>> => {
// 	return await http.post('setAccountRule', data)
// }

// // 设置账号角色
// export const setAccountStatus = async (data: SetAccountParam): Promise<CommonResult<object>> => {
// 	return await http.post('setAccountStatus', data)
// }
