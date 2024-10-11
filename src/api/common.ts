import http from "src/utils/http";

/**
 * 根据配置键获取配置信息
 *
 * @param key 配置键
 * @param module 配置模块，默认为'common'
 * @returns 返回与键对应的具体配置信息
 */
export async function getConfigByKey(key: string, module = "common") {
  const res = await http
    .post("mps/configuration/detail/byKey", {
      configKey: key,
      configModule: module,
    })
    .catch(() => ({}));
  if (res.status === 200) {
    return res.result || [];
  }
  return [];
}
