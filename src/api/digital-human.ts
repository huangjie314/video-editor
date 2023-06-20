import http from "src/utils/http";

export const fetchDigitalHumanList = async (page: number, size = 50) => {
  const res = await http.post("/vms/anchor/page", {
    page: page,
    size: size,
  });
  if (res.status === 200) {
    return res.result;
  }
};

export const fetchDubList = async (page: number, size = 50) => {
  const res = await http.post("/vms/timbre/page", {
    page: page,
    size: size,
  });
  if (res.status === 200) {
    return res.result;
  }
};

export const generateAudio = async (textContent: string, timbreId: number) => {
  const res = await http.post("/vms/user/synthetic/audio", {
    textContent,
    timbreId,
  });
  if (res.status === 200) {
    return res.result;
  }
};
