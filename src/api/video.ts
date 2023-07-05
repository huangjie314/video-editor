import http from "src/utils/http";
import { message } from "antd";
import type { ISynthesis, IListResult, IPageParams } from "src/types/api";
import user from "src/utils/user";

export const fetchVideoList = async ({
  page,
  size = 50,
}: IPageParams): Promise<IListResult<Record<string, any>> | undefined> => {
  const res = await http.post("/vms/user/video/page", {
    page: page,
    size: size,
  });
  if (res.status === 200) {
    return res.result;
  }
};

export const fetchSynthesis = async (params: ISynthesis) => {
  const res = await http.post("/vms/user/synthetic/video", {
    ...params,
    ticket: user.getTicket,
    accountId: user.getAccountId,
  });
  if (res.status === 200) {
    message.success("提交成功");
    return res.result;
  } else {
    message.error(res.message || "合成失败");
  }
};

export const fetchAuxiliaryData = async (key = "ai_man_video"): Promise<string | void> => {
  const res = await http.get(
    `https://www.to8to.com/api/v2/app.php?m=config&a=get&module=common&key=${key}`,
  );
  if (res.code === 0 && res.data) {
    return res.data.url;
  }
};

export const doRetry = async (videoId: number) => {
  const res = await http.post("/vms/user/synthetic/video/retry", {
    videoId,
  });
  if (res.status === 200) {
    return true;
  }
};
