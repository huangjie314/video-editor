import { ACCESS_TYPE, BIZ_ID_TYPE } from "@to8to/oss-uploader";
import { useCallback } from "react";
import { saveDraft } from "src/api/draft";
import { postObject } from "src/components/t8t-upload/api";
import { RootState } from "src/store";
import { setDraftId } from "src/store/modules/player";
import { IDraftInfo } from "src/types/materialType";
import { dataURLtoFile } from "src/utils/utils";
import { synthesisData } from "src/view/video/playerDataUtil";
import { useAppDispatch, useAppSelector } from "./hooks";
import PubSub from "pubsub-js";
import { setSelectInstance } from "src/store/modules/player";

export function useSaveDraft(): [IDraftInfo, () => Promise<string | undefined>] {
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const instanceMap = useAppSelector((state: RootState) => state.player.instanceMap);
  const draftInfo = useAppSelector((state: RootState) => state.player.draftInfo);
  const draftId = useAppSelector((state: RootState) => state.player.draftId);
  const currentRate = useAppSelector((state: RootState) => state.player.rate);
  const currentSpeedObj = useAppSelector((state: RootState) => state.player.speed);
  const dispatch = useAppDispatch();

  const setSaveDraft = useCallback(async () => {
    // 保存草稿，截图需要先去除选区效果，先这样处理吧，暂时没想到好的处理方式
    dispatch(setSelectInstance());
    await new Promise(resolve => {
      requestAnimationFrame(resolve);
    });
    const canvas = document.getElementsByClassName("video-player-canvas")[0] as HTMLCanvasElement;
    const imgBase64 = canvas.toDataURL("image/jpg", 1);
    const uploadRes = await postObject({
      file: dataURLtoFile(imgBase64, "nihao.jpg"),
      accessType: ACCESS_TYPE.PUBLIC,
      customPath: "draft",
      bizId: BIZ_ID_TYPE.TC,
    });
    if (uploadRes && uploadRes.status === 200) {
      const url = uploadRes.result.url;
      const sendData = synthesisData(materialMap, instanceMap, currentRate, currentSpeedObj.value);
      const { result } = await saveDraft({
        ...sendData,
        videoCover: url,
        draftId: draftId,
      });
      result && result.draftId && dispatch(setDraftId(result.draftId));

      // 通知update draft's list
      PubSub.publish("updateDraftList");
      return url;
    }
  }, [draftId, materialMap, instanceMap, currentRate, currentSpeedObj.value, dispatch]);

  return [draftInfo, setSaveDraft];
}
