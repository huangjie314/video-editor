import { AnyObject } from "antd/es/_util/type";
import http from "src/utils/http";

export async function fetchList(params: AnyObject) {
  const res = await http.post("/vms/user/ad/material/human/template/list", params);
  return res.status === 200 ? res.result : { rows: [], total: 0 };
}

/**
 * 获取任务详情
 * @param id
 * @returns
 */
export function getTaskDetail(id: number) {
  return http.post("/vms/user/ad/material/human/system/template/detail", { id });
}

/**
 * 查看更多素材
 */
export async function fetchMoreMaterial(keyFrameId: number) {
  return http.post("/vms/human/template/material/more/material", {
    keyFrameId,
  });
}

/**
 * 打标注
 * @param params
 * @returns
 */
export function postLabels(params: AnyObject) {
  return http.post("/vms/ad/material/human/template/label", params);
}

/**
 * 模板提交
 * @param params
 * @returns
 */
export function submitTemplate(id: number) {
  return http.post("/vms/user/ad/material/human/template/label/submit", { id });
}

/**
 * 获取数字人列表
 * @param params
 * @returns
 */
export async function fetchAnchorList(params = {}) {
  const res = await http.post("vms/anchor/list", {
    page: 1,
    size: 200,
    ...params,
  });
  return res.status === 200 ? res.result?.rows || [] : [];
}
