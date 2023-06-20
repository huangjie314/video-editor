import http from "src/utils/http";

export const fetchDefaultconfig = async () => {
  const res = await http.post("/vms/user/default/config", {});
  if (res.status === 200) {
    return res.result;
  }
};
