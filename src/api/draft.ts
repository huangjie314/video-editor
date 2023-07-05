import http from "src/utils/http";
import { message } from "antd";
import type { TSaveDraftParams, IListResult, IPageParams } from "src/types/api";

export const fetchDraftList = async ({
  page,
  size = 50,
}: IPageParams): Promise<IListResult<Record<string, any>> | void> => {
  const res = await http.post("/vms/user/draft/page", {
    page: page,
    size: size,
  });
  if (res.status === 200) {
    return res.result;
  }
};

export const fetchDraftDetail = async (draftId: number) => {
  const res = await http.post("/vms/user/draft/detail", {
    draftId,
  });
  if (res.status === 200) {
    return res.result;
  }
};

export const saveDraft = async (params: TSaveDraftParams) => {
  const res = await http.post("/vms/user/save/draft", params);
  if (res.status === 200) {
    message.success("保存成功");
    return res;
  } else {
    message.error("保存失败");
  }
};

export const delDraft = async (draftId: number) => {
  const res = await http.post("/vms/user/draft/delete", {
    draftId,
  });
  if (res.status === 200) {
    message.success("删除成功");
    return true;
  } else {
    message.error("删除失败");
  }
};

export const renameDraft = async (draftId: string, draftName: string) => {
  const res = await http.post("/vms/user/draft/rename", {
    draftId,
    draftName,
  });
  if (res.status === 200) {
    message.success("重命名成功");
    return true;
  }
  message.error("重命名失败");
};

export const fetchDefaultconfig = async () => {
  const res = await http.post("/vms/user/default/config", {});
  if (res.status === 200) {
    return res.result;
  }
};
