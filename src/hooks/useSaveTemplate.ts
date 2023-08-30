import { ACCESS_TYPE, BIZ_ID_TYPE } from "@to8to/oss-uploader";
import { useCallback } from "react";
import { saveTemplate } from "src/api/template";
import { postObject } from "src/components/t8t-upload/api";
import { RootState } from "src/store";
import { setTemplateId } from "src/store/modules/player";
import { dataURLtoFile } from "src/utils/utils";
import { synthesisData } from "src/view/video/playerDataUtil";
import { useAppDispatch, useAppSelector } from "./hooks";
import PubSub from "pubsub-js";
import { ITemplateInfo } from "src/types/api";

export function useSaveTemplate(): [
  ITemplateInfo,
  (templateName: string) => Promise<string | undefined>,
] {
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const instanceMap = useAppSelector((state: RootState) => state.player.instanceMap);
  const templateInfo = useAppSelector((state: RootState) => state.player.templateInfo);
  const templateId = useAppSelector((state: RootState) => state.player.templateId);
  const currentRate = useAppSelector((state: RootState) => state.player.rate);

  const dispatch = useAppDispatch();

  const setSaveTemplate = useCallback(
    async (templateName: string) => {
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
        const { result } = (await saveTemplate({
          ...sendData,
          templateId: templateId,
          coverUrl: url,
          templateType: currentRate.value,
          templateName,
        })) as any;
        // 场景：创建草稿后，再次保存只会覆盖上次草稿，通过draftId标记
        result && result.templateId && dispatch(setTemplateId(result.templateId));

        // 通知update draft's list
        PubSub.publish("updateTemplateList");
        return url;
      }
    },
    [templateId, materialMap, instanceMap, currentRate, dispatch],
  );

  return [templateInfo, setSaveTemplate];
}
