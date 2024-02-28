import { IListResult, IPageParams } from "src/types/api";
import http from "src/utils/http";

export interface IOption {
  imgUrl: string;
  propertyName: string;
  propertyValue: string;
}

export enum EOptionType {
  /** 出图风格 */
  STYLE = 1,
  /** 空间类型 */
  SPACE = 2,
  /** 图片尺寸 */
  SIZE = 3,
}

export type TOptionsResponse = { options: IOption[]; configType: EOptionType }[];

export interface ITaskResult {
  progress: number;
  resultImgUrlList: { id: number; imgUrl: string }[];
  taskId: number;
}

export const getOptions = async (): Promise<TOptionsResponse> => {
  const res = await http.post("/vms/ai/image/generate/options");
  if (res.status === 200) {
    return res.result;
  }
  return [];
};

export const submitTask = async (params: Record<string, any>): Promise<number | undefined> => {
  const res = await http.post("/vms/ai/image/generate/submit", params);
  if (res.status === 200) {
    return res.result;
  }
};

export const getResult = async (taskId: number): Promise<ITaskResult | void> => {
  const res = await http.post("/vms/ai/image/generate/result", {
    taskId,
  });
  if (res.status === 200) {
    return res.result;
  }
};

export const fetchList = async (
  params: IPageParams,
): Promise<IListResult<ITaskResult["resultImgUrlList"][0]> | void> => {
  const res = await http.post("/vms/ai/image/generate/list", params);
  if (res.status === 200) {
    return res.result;
  }
};

export const deleteImage = async (id: number): Promise<number | void> => {
  const res = await http.post("/vms/ai/image/generate/delete", {
    id,
  });
  if (res.status === 200) {
    return res.result;
  }
};
