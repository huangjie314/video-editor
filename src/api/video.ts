import http from "src/utils/http";
import { message } from "antd";
import { ISynthesis } from "src/types/api";

export const fetchVideoList = () => {
  return http.post("/vms/user/video/page", {
    page: "",
    size: "",
  });
};

export const fetchSynthesis = async (params: ISynthesis) => {
  const res = await http.post("/vms/user/synthetic/video", params);
  if (res.status === 200) {
    message.success("合成成功");
    return res.result;
  } else {
    message.error(res.message || "合成失败");
  }
};
