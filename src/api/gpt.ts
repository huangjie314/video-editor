import http from "src/utils/http";
import { uuid } from "src/utils/utils";

let modelName = "gpt-3.5-turbo";

export const getQuestion = async (): Promise<{ question: string; modelName: string } | void> => {
  const res = await http.post("/mps/configuration/detail/byKey", {
    configKey: "aigc_script_generation",
    configModule: "common",
  });
  if (res.status === 200) {
    modelName = res.result.modelName;
    return res.result;
  }
};

export const putQuestion = async (question: string): Promise<any> => {
  const res = await http.post("https://www.to8to.com/api/seo/gpt.php", {
    a: "p",
    id: uuid(10, 16),
    modelName,
    content: question,
  });
  if (res.code === 200) {
    return JSON.parse(res.data);
  }
};

export const getAnswer = async (id: string): Promise<any> => {
  const res = await http.post("https://www.to8to.com/api/seo/gpt.php", {
    a: "g",
    id,
    modelName,
  });
  if (res.code === 200) {
    // queryStatus  0 未处理 1成功， 2失败了 要重推
    return JSON.parse(res.data);
  }
};
