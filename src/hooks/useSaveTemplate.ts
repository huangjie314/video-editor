import { ACCESS_TYPE, BIZ_ID_TYPE } from "@to8to/oss-uploader";
import { useCallback, useState } from "react";
import { saveTemplate } from "src/api/template";
import { postObject } from "src/components/t8t-upload/api";
import { RootState } from "src/store";
import { setTemplateId } from "src/store/modules/player";
import { dataURLtoFile } from "src/utils/utils";
import { synthesisData } from "src/view/video/playerDataUtil";
import { useAppDispatch, useAppSelector } from "./hooks";
import PubSub from "pubsub-js";

export function useSaveTemplate() {
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const instanceMap = useAppSelector((state: RootState) => state.player.instanceMap);
  const templateId = useAppSelector((state: RootState) => state.player.templateId);
  const currentRate = useAppSelector((state: RootState) => state.player.rate);
  const currentSpeedObj = useAppSelector((state: RootState) => state.player.speed);
  const dispatch = useAppDispatch();

  const [isSaving, setIsSaving] = useState(false);

  const saveTemplateFunc = useCallback(
    async (templateName: string) => {
      setIsSaving(true);

      const canvas = document.getElementsByClassName("video-player-canvas")[0] as any;
      const imgBase64 = canvas.toDataURL("image/jpg", 1);
      const uploadRes = await postObject({
        file: dataURLtoFile(imgBase64, "cover.jpg"),
        accessType: ACCESS_TYPE.PUBLIC,
        customPath: "draft",
        bizId: BIZ_ID_TYPE.VIDEO,
      });
      if (uploadRes && uploadRes.status === 200) {
        const url = uploadRes.result.url;
        const sendData = synthesisData(materialMap, instanceMap, currentRate, currentSpeedObj.value);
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
        setIsSaving(false);
      }
    },
    [templateId, materialMap, instanceMap, currentRate, currentSpeedObj.value, dispatch],
  );

  return { saveTemplate: saveTemplateFunc, isSaving };
}
