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
  IPositionAndScale,
  TMateirals,
  TMaterialInstance,
} from "src/types/materialType";
// import { RootState } from ".."
import { enableMapSet } from "immer";
enableMapSet();

// Define a type for the slice state
interface PlayerState {
  draftInfo: IDraftInfo;
  isEdit: boolean;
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
  digitalManPositionAndScale: IPositionAndScale | undefined;
}

// Define the initial state using that type
const initialState: PlayerState = {
  draftInfo: {
    draftId: 0,
    draftName: "未命名草稿",
    draftCover: "",
    materialMap: undefined,
    rate: defaultRateType,
    speed: defaultSpeedType,
  },
  isEdit: true,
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
  digitalManPositionAndScale: undefined,
};

const reSetMaterial = (state: any, materialMap: any) => {
  const digitalMans = materialMap.get(EMaterialType.DIGITALMAN);
  if (digitalMans && digitalMans.length > 0) {
    const tempDigitalMan = {
      ...digitalMans[0],
      ...state.digitalManPositionAndScale,
    };
    const materialMapData = new Map<EMaterialType, TMateirals[]>(materialMap);
    materialMapData.set(EMaterialType.DIGITALMAN, [tempDigitalMan]);
    return materialMapData;
  }
  return materialMap;
};

export const slice = createSlice({
  name: "player",
  initialState,
  reducers: {
    setDraftInfo: (state, action: PayloadAction<IDraftInfo>) => {
      state.selectMaterial = undefined;
      state.selectInstance = undefined;
      state.draftInfo = action.payload;
      state.materialMap = action.payload.materialMap;
      state.rate = action.payload.rate;
      state.speed = action.payload.speed;
      state.finishedVideo = {
        url: "",
        rate: 0,
        speed: defaultSpeedType.value,
      };

      const digitalMans = action.payload.materialMap.get(EMaterialType.DIGITALMAN) as IDigitalMan[];
      if (digitalMans && digitalMans.length > 0) {
        state.digitalManPositionAndScale = {
          x: digitalMans[0].x,
          y: digitalMans[0].y,
          scale: digitalMans[0].scale,
        };
      }
    },
    setIsEdit: (state, action: PayloadAction<boolean>) => {
      state.isEdit = action.payload;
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
    setDigitalManPositionAndScale: (state, action: PayloadAction<IPositionAndScale>) => {
      state.digitalManPositionAndScale = action.payload;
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
      const tempRate = getRateInfoByEmun(rate) || RATETYPE[0];
      state.rate = tempRate;
      state.speed = getSpeedInfoByValue(speed) || defaultSpeedType;
      state.selectInstance = undefined;
      const videoInfo = { ...action.payload, rate: rate };
      state.finishedVideo = videoInfo;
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
  setDraftInfo,
  setIsEdit,
  setCurrentFrame,
  setRate,
  setSpeed,
  setIsPause,
  setTotleFrame,
  setBackground,
  setDigitalMan,
  setDigitalManPositionAndScale,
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
