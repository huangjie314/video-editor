import http from "src/utils/http";
import { uuid } from "src/utils/utils";
import config from "src/config/config";

let modelName = "gpt-3.5-turbo";
let questionTemplate = "";

export const getQuestion = async (): Promise<{ question: string; modelName: string } | void> => {
  const res = await http.post("/mps/configuration/detail/byKey", {
    configKey: "aigc_script_generation",
    configModule: "common",
  });
  if (res.status === 200) {
    modelName = res.result.modelName;
    questionTemplate = res.result.question;
    return res.result;
  }
};

getQuestion();

export const putQuestion = async (question: string): Promise<any> => {
  if (questionTemplate) {
    question = question.replace(/[\n\t。；]/g, "");
    question = questionTemplate.replace(/{关键词}/g, question);
  }

  const res = await http.post(config.gptServiceUrl, {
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
  const res = await http.post(config.gptServiceUrl, {
    a: "g",
    id,
    modelName,
  });
  if (res.code === 200) {
    // queryStatus  0 未处理 1成功， 2失败了 要重推
    return JSON.parse(res.data);
  }
};

/**
 * 获取模型语言列表
 */
export async function getGPTModelList() {
  const res = await http.post("wxs/image/text/gptModelList");
  if (res.status === 200) {
    return res.result.map((item: Record<string, any>) => ({ label: item.name, value: item.value }));
  }
  return [];
}
