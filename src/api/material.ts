import http from "src/utils/http";
import type { TUploadMaterialParams, TFetchMaterialParams } from "src/types/api";
import { message } from "antd";

export const fetchMaterialList = async (params: TFetchMaterialParams) => {
  const res = await http.post("/vms/user/material/page", params);
  if (res.status === 200) {
    return res.result;
  }
};

export const uploadMaterial = async (params: TUploadMaterialParams) => {
  const res = await http.post("/vms/user/upload/material", params);
  if (res.status === 200) {
    message.success("上传成功");
    return res;
  }
};
