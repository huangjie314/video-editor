import http from "src/utils/http";

export const fetchVideoList = () => {
  return http.post("/vms/user/video/page", {
    page: "",
    size: "",
  });
};
