import { useCallback, useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { RootState } from "src/store";
import {
  playFinishedVideo,
  recoverEditer,
  // setDigitalMan,
  // setBackground,
  setMaterialMap,
  setSelectMaterial,
  setDraftInfo,
  setSelectInstance,
  setRate,
  setTemplateInfo,
} from "src/store/modules/player";
import {
  EMaterialType,
  IBackgroundMusic,
  TMateirals,
  IDigitalMan,
  IDigitalManVoice,
  IBackground,
  IFinishVideo,
  IText,
  IPicture,
  IMaterialInstance,
} from "src/types/materialType";
import { analyzeData } from "src/view/video/playerDataUtil";
import { useAppDispatch, useAppSelector } from "./hooks";
import { EDriveMode, ESubtitlesMode } from "src/types/enum";
import DigitalMan from "src/view/video/mateiral/digitalMan";
import { IRateType } from "src/types/playerInfo";
import {
  defaultRateType,
  defaultSpeedType,
  getRateInfoByEmun,
  getSpeedInfoByValue,
  RATETYPE,
} from "src/config/playerInfo";

export function useMaterialMapByDraft(): [
  Map<EMaterialType, TMateirals[]> | undefined,
  (draft: any) => Promise<void>,
] {
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const dispatch = useAppDispatch();
  const [mM, setMM] = useState<Map<EMaterialType, TMateirals[]>>();
  useEffect(() => {
    setMM(materialMap);
  }, [materialMap]);

  const setMateiralMapDataByDraft = useCallback(
    async (draft: any) => {
      const rateInfo = getRateInfoByEmun(draft.videoSpecification) || defaultRateType;
      const tempMaterialMap = analyzeData(draft, rateInfo);
      const speedInfo = getSpeedInfoByValue(draft.speed) || defaultSpeedType;
      dispatch(
        setDraftInfo({
          draftId: draft.draftId,
          draftName: draft.videoName,
          draftCover: draft.videoCover,
          materialMap: tempMaterialMap,
          rate: rateInfo,
          speed: speedInfo,
        }),
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mM],
  );
  return [mM, setMateiralMapDataByDraft];
}

export function useBackground(): [IBackground | undefined, (bg: IBackground) => void] {
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const dispatch = useAppDispatch();
  const [background, setBackgroundData] = useState<IBackground>();
  useEffect(() => {
    const backgroundMaterial = materialMap.get(EMaterialType.BACKGROUND) as IBackground[];
    if (!backgroundMaterial || backgroundMaterial.length <= 0) {
      return;
    }
    setBackgroundData(backgroundMaterial[0]);
  }, [materialMap]);

  const setBackgroundHook = useCallback(
    (bg: IBackground) => {
      const materialMapData = new Map<EMaterialType, TMateirals[]>(materialMap);
      materialMapData.set(EMaterialType.BACKGROUND, [bg]);
      dispatch(
        setSelectMaterial({
          type: EMaterialType.BACKGROUND,
          value: bg,
        }),
      );
      dispatch(setMaterialMap(materialMapData));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [materialMap],
  );
  return [background, setBackgroundHook];
}

export function useBackgroundMusic(): [IBackgroundMusic | void, (p: IBackgroundMusic) => void] {
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const dispatch = useAppDispatch();
  const [mM, setMM] = useState<Map<EMaterialType, TMateirals[]>>();
  const [backgroundMusic, setBackgroundMusicData] = useState<IBackgroundMusic>();
  useEffect(() => {
    setMM(materialMap);
    const backgroundMusicMaterial = materialMap.get(
      EMaterialType.BACKGROUNDMUSIC,
    ) as IBackgroundMusic[];
    if (!backgroundMusicMaterial || backgroundMusicMaterial.length <= 0) {
      return;
    }
    setBackgroundMusicData(backgroundMusicMaterial[0]);
  }, [materialMap]);

  const setBackgroundMusic = useCallback(
    (music: IBackgroundMusic) => {
      const materialMapData = new Map<EMaterialType, TMateirals[]>(mM);
      materialMapData.set(EMaterialType.BACKGROUNDMUSIC, [music]);
      dispatch(
        setSelectMaterial({
          type: EMaterialType.BACKGROUNDMUSIC,
          value: music,
        }),
      );
      dispatch(setMaterialMap(materialMapData));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mM],
  );
  return [backgroundMusic, setBackgroundMusic];
}

export function useDigitalMan(): [IDigitalMan | undefined, (dm: IDigitalMan) => void] {
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const currentRate = useAppSelector((state: RootState) => state.player.rate);
  const dispatch = useAppDispatch();
  const [digitalMan, setDm] = useState<IDigitalMan>();
  useEffect(() => {
    const digitalManMaterial = materialMap.get(EMaterialType.DIGITALMAN) as IDigitalMan[];
    if (!digitalManMaterial || digitalManMaterial.length <= 0) {
      return;
    }
    setDm(digitalManMaterial[0]);
  }, [materialMap]);

  return [
    digitalMan,
    useCallback(
      (dm: IDigitalMan) => {
        setDm(dm);
        dispatch(
          setSelectMaterial({
            type: EMaterialType.DIGITALMAN,
            value: dm,
          }),
        );
        const materialMapData = new Map<EMaterialType, TMateirals[]>(materialMap);
        materialMapData.set(EMaterialType.DIGITALMAN, [dm]);
        dispatch(setMaterialMap(materialMapData));
      },
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [materialMap, currentRate],
    ),
  ];
}

// 添加贴图
export function useAddPicture(): (picture: IPicture) => void {
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const dispatch = useAppDispatch();
  return useCallback(
    (picture: IPicture) => {
      dispatch(
        setSelectMaterial({
          type: EMaterialType.PICTURE,
          value: picture,
        }),
      );
      const pictureList = materialMap.get(EMaterialType.PICTURE) || [];
      const materialMapData = new Map<EMaterialType, TMateirals[]>(materialMap);
      materialMapData.set(EMaterialType.PICTURE, [...pictureList, picture]);
      dispatch(setMaterialMap(materialMapData));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [materialMap],
  );
}

export function useAddText(): (dm: IText) => void {
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const dispatch = useAppDispatch();

  return useCallback(
    (text: IText) => {
      dispatch(
        setSelectMaterial({
          type: EMaterialType.TEXT,
          value: text,
        }),
      );
      const textList = materialMap.get(EMaterialType.TEXT) || [];
      const materialMapData = new Map<EMaterialType, TMateirals[]>(materialMap);
      materialMapData.set(EMaterialType.TEXT, [...textList, text]);
      dispatch(setMaterialMap(materialMapData));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [materialMap],
  );
}

export function useDigitalManVoice(
  dMV?: IDigitalManVoice,
): [IDigitalManVoice | undefined, (dm: IDigitalManVoice) => Promise<void>] {
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const dispatch = useAppDispatch();
  const [digitalManVoice, setDigitalManVoiceData] = useState<IDigitalManVoice | undefined>(dMV);
  useEffect(() => {
    const digitalVoiceMaterial = materialMap.get(
      EMaterialType.DIGITALMANVOICE,
    ) as IDigitalManVoice[];
    if (!digitalVoiceMaterial || digitalVoiceMaterial.length <= 0) {
      return;
    }
    setDigitalManVoiceData(digitalVoiceMaterial[0]);
  }, [materialMap]);

  return [
    digitalManVoice,
    useCallback(
      async (dm: IDigitalManVoice) => {
        const materialMapData = new Map<EMaterialType, TMateirals[]>(materialMap);
        let tempDm: IDigitalManVoice[] | IDigitalManVoice = materialMapData.get(
          EMaterialType.DIGITALMANVOICE,
        ) as IDigitalManVoice[];
        if (tempDm && tempDm.length > 0) {
          tempDm = tempDm[0];
        }
        materialMapData.set(EMaterialType.DIGITALMANVOICE, [{ ...tempDm, ...dm }]);
        dispatch(
          setSelectMaterial({
            type: EMaterialType.DIGITALMANVOICE,
            value: { ...tempDm, ...dm },
          }),
        );
        dispatch(setMaterialMap(materialMapData));
      },
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [materialMap, digitalManVoice],
    ),
  ];
}

export function useIsOpenEnableSubtitle() {
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);
  const dMV = materialMap.get(EMaterialType.DIGITALMANVOICE);
  const [digitalManVoice, setDigitalManVoiceData] = useState<IDigitalManVoice | undefined>(dMV);
  const dispatch = useAppDispatch();

  useEffect(() => {
    const digitalVoiceMaterial = materialMap.get(
      EMaterialType.DIGITALMANVOICE,
    ) as IDigitalManVoice[];
    if (!digitalVoiceMaterial || digitalVoiceMaterial.length <= 0) {
      return;
    }
    setDigitalManVoiceData(digitalVoiceMaterial[0]);
  }, [materialMap]);

  return useCallback(
    async (enableSubtitle: boolean) => {
      let voiceData: IDigitalManVoice = {
        drivingMode: EDriveMode.TEXT, // 驱动模式
        drivingInput: "", // 文本驱动的文本、音频驱动的音频链接都放在drivingInput字段
      };
      if (digitalManVoice) {
        voiceData = {
          ...digitalManVoice,
        };
      }
      voiceData = {
        ...voiceData,
        enableSubtitle: enableSubtitle ? ESubtitlesMode.OPENTEXTD : ESubtitlesMode.NOTOPENTEXT,
      };

      const materialMapData = new Map<EMaterialType, TMateirals[]>(materialMap);
      materialMapData.set(EMaterialType.DIGITALMANVOICE, [voiceData]);
      dispatch(
        setSelectMaterial({
          type: EMaterialType.DIGITALMANVOICE,
          value: voiceData,
        }),
      );
      dispatch(setMaterialMap(materialMapData));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [materialMap, digitalManVoice],
  );
}

export function useCheckSynthesis() {
  const materialMap = useAppSelector((state: RootState) => state.player.materialMap);

  return useCallback(() => {
    const backgroundMaterial = materialMap.get(EMaterialType.BACKGROUND) as IBackground[];
    if (!backgroundMaterial || backgroundMaterial.length <= 0) {
      return "请选择背景图";
    }
    const digitalManMaterial = materialMap.get(EMaterialType.DIGITALMAN) as IDigitalMan[];
    if (!digitalManMaterial || digitalManMaterial.length <= 0) {
      return "请选择数字人";
    }
    const digitalManVoiceMaterial = materialMap.get(
      EMaterialType.DIGITALMANVOICE,
    ) as IDigitalManVoice[];
    if (!digitalManVoiceMaterial || digitalManVoiceMaterial.length <= 0) {
      return "请确定是否已生成音频或已选择音频文件";
    }
    const { drivingMode, textAudioUrl, drivingInput } = digitalManVoiceMaterial[0];
    const url = drivingMode === EDriveMode.TEXT ? textAudioUrl : drivingInput;
    if (!url) {
      return "请确定是否已生成音频或已选择音频文件";
    }
    return "";
  }, [materialMap]);
}

export function useVideo(): [IFinishVideo, (video: IFinishVideo | undefined) => void] {
  const finishedVideo = useAppSelector((state: RootState) => state.player.finishedVideo);
  const dispatch = useAppDispatch();
  const setFinishedVideoData = (video?: IFinishVideo) => {
    if (video?.url) {
      dispatch(playFinishedVideo(video));
      return;
    }
    dispatch(recoverEditer());
  };
  return [finishedVideo, setFinishedVideoData];
}

// 点击数字人背景图的时候，选中数字人
export function useSelectDigitalMan() {
  const instanceMap = useAppSelector((state: RootState) => state.player.instanceMap);
  const dispatch = useAppDispatch();
  return useCallback(() => {
    const digitalManMaterial = instanceMap.get(EMaterialType.DIGITALMAN) as DigitalMan[];
    if (digitalManMaterial && digitalManMaterial.length > 0) {
      dispatch(
        setSelectInstance({
          type: EMaterialType.DIGITALMAN,
          value: digitalManMaterial[0],
        }),
      );
      return digitalManMaterial[0];
    }
    return null;
  }, [instanceMap, dispatch]);
}

// 设置分辨率
export function useSetRate(): (rate: number) => void {
  const dispatch = useAppDispatch();
  return (rate: number) => {
    const rateType = RATETYPE.find((item: IRateType) => {
      return item.value === rate;
    });
    rateType && dispatch(setRate(rateType));
  };
}

export function useTemplate(): (template: any) => void {
  const dispatch = useAppDispatch();
  return (template: any) => {
    const rateInfo = getRateInfoByEmun(template.templateType) || defaultRateType;
    const tempMaterialMap = analyzeData(template, rateInfo);
    dispatch(
      setTemplateInfo({
        templateId: template.templateId,
        templateName: template.templateName,
        coverUrl: template.coverUrl,
        materialMap: tempMaterialMap,
        templateType: rateInfo,
      }),
    );
  };
}

/**
 * useInstance 获取文字、图片、数字人的实例
 * 修改数字人背景eg:
 *   const {instance} = useInstance()
 *   if(instance instanceOf DigitalMan){
 *     instance.setBackground(bg)
 *   }
 * 修改图片属性
 * x:      instance.setX
 * y:      instance.setY
 * 缩放:   instance.setScale
 * 透明度: instance.setOpacity
 * 修改文字属性
 * 内容：  instance.setContent
 * 字体：  instance.setFontName
 * 字号：  instance.setFontSize
 * 颜色：  instance.setColor
 * 字距：  instance.setLetterSpacing
 * 行距：  instance.setLineHeight
 * 粗体：  instance.setBold
 * 斜体：  instance.setItalics
 * 文字位置：instance.setTextAlign
 * 位置缩放同上
 *
 * @returns
 */

// TODO: 这里用的是action.payload，即便是同一个元素实例，ui监听也会有变化，因为action.payload是新的
export function useInstance(): [
  IMaterialInstance | undefined,
  Dispatch<SetStateAction<IMaterialInstance | undefined>>,
] {
  const selectInstance = useAppSelector((state: RootState) => state.player.selectInstance);
  const [instance, setInstance] = useState(selectInstance);
  useEffect(() => {
    setInstance(selectInstance);
  }, [selectInstance]);
  return [instance, setInstance];
}
