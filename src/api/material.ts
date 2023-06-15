import http from "src/utils/http";

// contentType 内容类型 0-背景图 1-背景视频 2-背景音乐 3-音频
// pictureRule 图片规则 0-横图 1-竖图
export const fetchMaterialList = async () => {
  const res = http.post("/vms/user/material/page", {
    contentType: 0,
    pictureRule: 0,
    page: 1,
    size: 10,
  });
  return res;
};

export const uploadMaterial = async () => {
  return http.post("/vms/user/upload/material", {
    contentType: 0,
    contentUrl: "",
    pictureRule: 0,
  });
};
