import http from "src/utils/http";
import type {
  TUploadMaterialParams,
  TFetchMaterialParams,
  IListResult,
  TFetchTemplateParams,
} from "src/types/api";
import { message } from "antd";

export const fetchUserMaterialList = async (
  params: TFetchMaterialParams,
): Promise<IListResult<Record<string, any>> | void> => {
  const res = await http.post("/vms/user/material/page", params);
  if (res.status === 200) {
    return res.result;
  }
};

export const fetchCommonMaterialList = async (
  params: TFetchMaterialParams,
): Promise<IListResult<Record<string, any>> | void> => {
  const res = await http.post("/vms/common/material/page", params);
  if (res.status === 200) {
    return res.result;
  }
};

export const uploadMaterial = async (params: TUploadMaterialParams) => {
  const res = await http.post("/vms/user/upload/material", params);
  if (res.status === 200) {
    message.success("上传成功");
    return true;
  }
};

export const deleteMaterial = async (id: number) => {
  const res = await http.post("/vms/user/material/delete", {
    id,
  });
  if (res.status === 200) {
    message.success("删除成功");
    return true;
  }
  message.error(res.message || "删除失败");
};

export const fetchTemplateList = async (
  params: TFetchTemplateParams,
): Promise<IListResult<Record<string, any>> | void> => {
  const res = await http.post("/vms/template/page", params);
  if (res.status === 200) {
    return res.result;
  }
};
