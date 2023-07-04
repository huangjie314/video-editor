import { ACCESS_TYPE, BIZ_ID_TYPE } from "@to8to/oss-uploader";
import { useCallback } from "react";
import { saveDraft } from "src/api/draft";
import { postObject } from "src/components/t8t-upload/api";
import { RootState } from "src/store";
import { setDraftInfo } from "src/store/modules/player";
import { IDraftInfo } from "src/types/materialType";
import { dataURLtoFile } from "src/utils/utils";
import { synthesisData } from "src/view/video/playerDataUtil";
import { useAppDispatch, useAppSelector } from "./hooks";
import PubSub from "pubsub-js";

export function useSaveDraft(): [
  IDraftInfo,
  () => Promise<string | undefined>,
  (name: string) => void,
] {
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const instanceMap = useAppSelector((state: RootState) => state.player.instanceMap);
  const draftInfo = useAppSelector((state: RootState) => state.player.draftInfo);
  const currentRate = useAppSelector((state: RootState) => state.player.rate);

  const dispatch = useAppDispatch();

  const setSaveDraft = useCallback(async () => {
    const canvas = document.getElementsByClassName("video-player-canvas")[0] as any;
    const imgBase64 = canvas.toDataURL("image/jpg", 1);
    const uploadRes = await postObject({
      file: dataURLtoFile(imgBase64, "nihao.jpg"),
      accessType: ACCESS_TYPE.PUBLIC,
      customPath: "draft",
      bizId: BIZ_ID_TYPE.TC,
    });
    if (uploadRes && uploadRes.status === 200) {
      const url = uploadRes.result.url;
      const sendData = synthesisData(materialMap, instanceMap, currentRate);
      const { result } = (await saveDraft({
        ...sendData,
        videoCover: url,
        draftId: draftInfo.draftId,
      })) as any;
      result &&
        result.draftId &&
        dispatch(setDraftInfo({ ...draftInfo, draftId: result.draftId, draftCover: url }));

      // 通知update draft's list
      PubSub.publish("updateDraftList");
      return url;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [materialMap, instanceMap, draftInfo]);

  const fixDraftName = useCallback(
    (name: string) => {
      dispatch(setDraftInfo({ ...draftInfo, draftName: name }));
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [draftInfo],
  );
  return [draftInfo, setSaveDraft, fixDraftName];
}
