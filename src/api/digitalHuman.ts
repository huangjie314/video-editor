import type { IListResult, IPageParams } from "src/types/api";
import { ISpeedType } from "src/types/playerInfo";
import http from "src/utils/http";

export const fetchDigitalHumanList = async ({
  page,
  size = 50,
}: IPageParams): Promise<IListResult<Record<string, any>> | void> => {
  const res = await http.post("/vms/anchor/page", {
    page: page,
    size: size,
  });
  if (res.status === 200) {
    return res.result;
  }
};

export const fetchDubList = async ({ page, size = 50 }: IPageParams) => {
  const res = await http.post("/vms/timbre/page", {
    page: page,
    size: size,
  });
  if (res.status === 200) {
    return res.result;
  }
};

export const generateAudio = async (
  textContent: string,
  timbreId: number,
  speed: ISpeedType["value"],
): Promise<{
  userMaterialId: number;
} | void> => {
  const res = await http.post("/vms/user/synthetic/audio", {
    textContent,
    timbreId,
    speed,
  });
  if (res.status === 200) {
    return res.result;
  }
};

export const fetchAudioResult = async (
  audioId: number,
): Promise<{
  audioDuration?: number;
  audioUrl?: string;
  userMaterialId?: number;
} | void> => {
  const res = await http.post("/vms/user/synthetic/audio/result", {
    userMaterialId: audioId,
  });
  if (res.status === 200) {
    return res.result;
  }
};
