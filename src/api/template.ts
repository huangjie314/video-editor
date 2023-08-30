import http from "src/utils/http";
import { message } from "antd";
import type { TTemplateParams } from "src/types/api";

export const saveTemplate = async (params: TTemplateParams) => {
  const res = await http.post("/vms/synthetic/template", params);
  if (res.status === 200) {
    message.success("保存成功");
    return res;
  } else {
    message.error("保存失败");
  }
};

export const getTemplateDetail = async (templateId: number) => {
  const res = await http.post("/vms/template/detail", { templateId });
  if (res.status === 200) {
    return res.result;
  }
};
