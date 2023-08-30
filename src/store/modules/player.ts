import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import {
  defaultRateType,
  defaultSpeedType,
  getRateInfoByEmun,
  getSpeedInfoByValue,
  RATETYPE,
} from "src/config/playerInfo";
import { IRateType, ISpeedType } from "src/types/playerInfo";
import {
  EMaterialType,
  IBackground,
  IDigitalMan,
  IDraftInfo,
  IFinishVideo,
  IMaterialInstance,
  IMaterialKeyValue,
  TMateirals,
  TMaterialInstance,
} from "src/types/materialType";
import { enableMapSet } from "immer";
import { EEditState } from "src/types/enum";
import Picture from "src/view/video/mateiral/picture";
import Text from "src/view/video/mateiral/text";
import { ITemplateInfo } from "src/types/api";
enableMapSet();

// Define a type for the slice state
interface PlayerState {
  draftId: number | null;
  templateId: number | null;
  draftInfo: IDraftInfo;
  templateInfo: ITemplateInfo;
  editState: EEditState;
  currentFrame: number;
  totleFrame: number;
  rate: IRateType;
  speed: ISpeedType;
  isPause: boolean;
  materialMap: any;
  finishedVideo: IFinishVideo;
  selectMaterial: IMaterialKeyValue | undefined;
  selectInstance: IMaterialInstance | undefined;
  instanceMap: any;
}

// Define the initial state using that type
const initialState: PlayerState = {
  draftId: null,
  templateId: null,
  draftInfo: {
    draftId: 0,
    draftName: "未命名草稿",
    draftCover: "",
    materialMap: undefined,
    rate: defaultRateType,
    speed: defaultSpeedType,
  },
  templateInfo: {
    coverUrl: "",
    templateId: 0,
    templateName: "",
    templateType: 2, // 分辨率
  },
  editState: EEditState.EDIT,
  currentFrame: 0,
  totleFrame: 90,
  rate: defaultRateType,
  speed: defaultSpeedType,
  isPause: true,
  materialMap: new Map(),
  finishedVideo: {
    url: "",
    rate: 0,
    speed: defaultSpeedType.value,
  },
  selectMaterial: undefined,
  selectInstance: undefined,
  instanceMap: new Map(),
};

const reSetMaterial = (state: any, materialMap: any) => {
  const digitalMans = materialMap.get(EMaterialType.DIGITALMAN);
  const digitalManInstances = state.instanceMap.get(EMaterialType.DIGITALMAN);
  let tempDigitalMan;
  if (digitalMans && digitalMans.length > 0) {
    tempDigitalMan = {
      ...digitalMans[0],
    };
    if (digitalManInstances && digitalManInstances.length > 0) {
      const { x, y, scale, background } = digitalManInstances[0];
      tempDigitalMan = {
        ...tempDigitalMan,
        x,
        y,
        scale,
        background,
      };
    }
  }
  const pictures = materialMap.get(EMaterialType.PICTURE);
  const pictureInstances = state.instanceMap.get(EMaterialType.PICTURE);
  let tempPictures;
  if (pictures && pictures.length > 0 && pictureInstances && pictureInstances.length > 0) {
    tempPictures = [...pictures];
    for (let i = 0; i < tempPictures.length; i++) {
      const item = tempPictures[i];
      const tempPictureInstance = pictureInstances.find(
        (instance: Picture) => instance.uuid === item.uuid,
      );
      if (!tempPictureInstance) {
        continue;
      }
      const { x, y, scale, alpha } = tempPictureInstance;
      tempPictures[i] = {
        ...item,
        alpha,
        x,
        y,
        scale,
      };
    }
  }

  const texts = materialMap.get(EMaterialType.TEXT);
  const textInstances = state.instanceMap.get(EMaterialType.TEXT);
  let tempTexts;
  if (texts && texts.length > 0 && textInstances && textInstances.length > 0) {
    tempTexts = [...texts];
    for (let i = 0; i < tempTexts.length; i++) {
      const item = tempTexts[i];
      const tempTextInstance = textInstances.find((instance: Text) => instance.uuid === item.uuid);
      if (!tempTextInstance) {
        continue;
      }
      const { x, y, scale, fontName, fontSize, content, color } = tempTextInstance;
      tempTexts[i] = {
        ...item,
        x,
        y,
        scale,
        fontName,
        fontSize,
        content,
        color,
      };
    }
  }

  const materialMapData = new Map<EMaterialType, TMateirals[]>(materialMap);
  tempDigitalMan && materialMapData.set(EMaterialType.DIGITALMAN, [tempDigitalMan]);
  tempPictures && materialMapData.set(EMaterialType.PICTURE, tempPictures);
  tempTexts && materialMapData.set(EMaterialType.TEXT, tempTexts);
  return materialMapData;
};

export const slice = createSlice({
  name: "player",
  initialState,
  reducers: {
    setDraftId(state, action) {
      state.draftId = action.payload;
    },
    setTemplateId(state, action) {
      state.templateId = action.payload;
    },
    setDraftInfo: (state, action: PayloadAction<IDraftInfo>) => {
      state.selectMaterial = undefined;
      state.selectInstance = undefined;
      state.draftInfo = action.payload;
      // 同步draftId
      state.draftId = action.payload.draftId;
      state.materialMap = action.payload.materialMap;
      state.instanceMap = new Map();
      state.rate = action.payload.rate;
      state.speed = action.payload.speed;
      state.finishedVideo = {
        url: "",
        rate: 0,
        speed: defaultSpeedType.value,
      };
    },
    setTemplateInfo: (state, action: PayloadAction<any>) => {
      state.selectMaterial = undefined;
      state.selectInstance = undefined;
      state.templateInfo = action.payload;
      // 同步templateId
      state.templateId = action.payload.templateId;
      state.materialMap = action.payload.materialMap;
      state.instanceMap = new Map();
      state.rate = action.payload.templateType;
      state.finishedVideo = {
        url: "",
        rate: 0,
        speed: defaultSpeedType.value,
      };
    },
    setEditState: (state, action: PayloadAction<EEditState>) => {
      state.editState = action.payload;
    },
    setCurrentFrame: (state, action: PayloadAction<number>) => {
      state.currentFrame = action.payload;
    },
    setRate: (state, action: PayloadAction<IRateType>) => {
      const materialMapData = new Map<EMaterialType, TMateirals[]>(state.materialMap);
      state.materialMap = reSetMaterial(state, materialMapData);
      state.selectInstance = undefined;
      state.rate = action.payload;
    },
    setSpeed: (state, action: PayloadAction<ISpeedType>) => {
      state.speed = action.payload;
    },
    setIsPause: (state, action: PayloadAction<boolean>) => {
      state.isPause = action.payload;
    },
    setTotleFrame: (state, action: PayloadAction<number>) => {
      state.totleFrame = action.payload;
    },
    setBackground: (state, action: PayloadAction<IBackground>) => {
      const materialMapData = new Map<EMaterialType, TMateirals[]>(state.materialMap);
      materialMapData.set(EMaterialType.BACKGROUND, [action.payload]);
      state.materialMap = reSetMaterial(state, materialMapData);
    },
    setDigitalMan: (state, action: PayloadAction<IDigitalMan>) => {
      const materialMapData = new Map<EMaterialType, TMateirals[]>(state.materialMap);
      materialMapData.set(EMaterialType.DIGITALMAN, [action.payload]);
      state.materialMap = reSetMaterial(state, materialMapData);
    },
    setSelectMaterial: (state, action: PayloadAction<IMaterialKeyValue | undefined>) => {
      state.selectMaterial = action.payload;
    },
    setSelectInstance: (state, action: PayloadAction<IMaterialInstance | undefined>) => {
      state.selectInstance = action.payload;
    },
    setMaterialMap: (state, action: PayloadAction<Map<EMaterialType, Array<TMateirals>>>) => {
      state.finishedVideo = {
        url: "",
        rate: 0,
        speed: defaultSpeedType.value,
      };
      state.materialMap = reSetMaterial(state, action.payload);
    },
    setInstanceMap: (
      state,
      action: PayloadAction<Map<EMaterialType, Array<TMaterialInstance>>>,
    ) => {
      state.instanceMap = action.payload;
    },
    playFinishedVideo: (state, action: PayloadAction<IFinishVideo>) => {
      const { rate, speed } = action.payload;
      state.rate = getRateInfoByEmun(rate) || RATETYPE[0];
      state.speed = getSpeedInfoByValue(speed) || defaultSpeedType;
      state.selectInstance = undefined;
      state.finishedVideo = { ...action.payload };
    },
    recoverEditer: state => {
      state.finishedVideo = {
        url: "",
        rate: 0,
        speed: defaultSpeedType.value,
      };
    },
  },
});

export const {
  setDraftId,
  setTemplateId,
  setDraftInfo,
  setTemplateInfo,
  setEditState,
  setCurrentFrame,
  setRate,
  setSpeed,
  setIsPause,
  setTotleFrame,
  setBackground,
  setDigitalMan,
  setSelectMaterial,
  setSelectInstance,
  setMaterialMap,
  setInstanceMap,
  playFinishedVideo, // 播放成品视频，传入url
  recoverEditer, // 从成品视频播放回到编辑状态
} = slice.actions;
// export const selectRate = (state: RootState) => state.player.rate
// export const selectSpeed = (state: RootState) => state.player.speed

export default slice.reducer;
