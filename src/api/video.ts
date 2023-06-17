import http from "src/utils/http";
import { message } from "antd";
import { ISynthesis } from "src/types/api";
import user from "src/utils/user";

export const fetchVideoList = (page: number, size: number = 50) => {
  return http.post("/vms/user/video/page", {
    page: page,
    size: size,
  });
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
