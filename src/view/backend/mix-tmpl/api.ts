import { AnyObject } from "antd/es/_util/type";
import http from "src/utils/http";

/**
 * 获取列表
 * @param params
 * @returns
 */
export async function fetchList(params: AnyObject) {
  const res = await http.post("/vms/user/ad/material/human/mix/template/list", params);
  return res.status === 200 ? res.result : { rows: [], total: 0 };
}

/**
 * 获取任务详情
 * @param id
 * @returns
 */
export function getTaskDetail(id: number) {
  return http.post("/vms/user/ad/material/human/mix/template/detail", { id });
}

/**
 * 打标注
 * @param params
 * @returns
 */
export function postLabels(params: AnyObject) {
  return http.post("/vms/user/ad/material/human/mix/template/label", params);
}

/**
 * 模板提交
 * @param params
 * @returns
 */
export function submitTemplate(params: AnyObject) {
  return http.post("/vms/user/ad/material/human/mix/template/label", params);
}
