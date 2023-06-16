import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { defaultRateType, defaultSpeedType } from "src/config/playerInfo";
import { IRateType, ISpeedType } from "src/types/playerInfo";
import {
  EMaterialType,
  IBackground,
  IBackgroundMusic,
  IDigitalMan,
  IDigitalManVoice,
  IMaterialKeyValue,
  TMateirals,
} from "src/types/materialType";
// import { RootState } from ".."
import { enableMapSet } from "immer";
enableMapSet();

// Define a type for the slice state
interface PlayerState {
  currentFrame: number;
  currentTime: number;
  currentTimeStr: string;
  totleFrame: number;
  endTime: number;
  endTimeStr: string;
  rate: IRateType;
  speed: ISpeedType;
  isPause: boolean;
  materialMap: Map<EMaterialType, Array<TMateirals>>;
  backgoundMaterial: IBackground | null;
  finishedVideoUrl: string;
  selectMaterial: IMaterialKeyValue | null;
}

// Define the initial state using that type
const initialState: PlayerState = {
  currentFrame: 0,
  currentTime: 0,
  currentTimeStr: "00:00:00",
  totleFrame: 90,
  endTime: 3 * 30,
  endTimeStr: "00:03:00",
  rate: defaultRateType,
  speed: defaultSpeedType,
  isPause: true,
  materialMap: new Map(),
  backgoundMaterial: null,
  finishedVideoUrl: "",
  selectMaterial: null,
};

export const slice = createSlice({
  name: "player",
  initialState,
  reducers: {
    setCurrentFrame: (state, action: PayloadAction<number>) => {
      state.currentFrame = action.payload;
      // 设置currentTime字符串
    },
    setCurrentTime: (state, action: PayloadAction<number>) => {
      state.currentTime = action.payload;
      // 设置currentTime字符串
    },
    setEndTime: (state, action: PayloadAction<number>) => {
      state.endTime = action.payload;
      // 设置currentTime字符串
    },
    setRate: (state, action: PayloadAction<IRateType>) => {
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
    setSelectMaterial: (state, action: PayloadAction<IMaterialKeyValue>) => {
      state.selectMaterial = action.payload;
      const tempMaterialMap = new Map(state.materialMap);
      tempMaterialMap.set(action.payload.type, [action.payload.value]);
      state.materialMap = tempMaterialMap;
    },
    setMaterialMap: (state, action: PayloadAction<Map<EMaterialType, Array<TMateirals>>>) => {
      state.materialMap = action.payload;
    },
    setFinishedVideoUrl: (state, action: PayloadAction<string>) => {
      state.finishedVideoUrl = action.payload;
    },
    setBackgoundMaterial: (state, action: PayloadAction<IBackground>) => {
      state.backgoundMaterial = action.payload;
    },
    setBackgoundMusic: (state, action: PayloadAction<IBackgroundMusic>) => {
      const tempMaterialMap: Map<EMaterialType, TMateirals[]> = new Map(state.materialMap);
      tempMaterialMap.set(EMaterialType.BACKGROUNDMUSIC, [action.payload]);
      state.materialMap = tempMaterialMap;
    },
    playFinishedVideo: (state, action: PayloadAction<string>) => {
      state.finishedVideoUrl = action.payload;
    },
    recoverEditer: state => {
      state.finishedVideoUrl = "";
    },
    // setDraft: (state, action: PayloadAction<any>) => {

    // },
    setDigitalMan: (state, action: PayloadAction<IDigitalMan>) => {
      const tempMaterialMap: Map<EMaterialType, TMateirals[]> = new Map(state.materialMap);
      tempMaterialMap.set(EMaterialType.DIGITALMAN, [action.payload]);
      state.materialMap = tempMaterialMap;
    },
    setDigitalManVoice: (state, action: PayloadAction<IDigitalManVoice>) => {
      const tempMaterialMap: Map<EMaterialType, TMateirals[]> = new Map(state.materialMap);
      tempMaterialMap.set(EMaterialType.DIGITALMANVOICE, [action.payload]);
      state.materialMap = tempMaterialMap;
    },
  },
});

export const {
  setCurrentTime,
  setEndTime,
  setCurrentFrame,
  setRate,
  setSpeed,
  setIsPause,
  setTotleFrame,
  setSelectMaterial,
  setMaterialMap,
  setFinishedVideoUrl,
  setBackgoundMaterial, // 设置背景图
  setBackgoundMusic, // 设置背景音乐
  playFinishedVideo, // 播放成品视频，传入url
  recoverEditer, // 从成品视频播放回到编辑状态
  // setDraft, // 编辑草稿
  setDigitalMan, // 添加或者替换数字人
  setDigitalManVoice, // 添加或者替换数字人音频
} = slice.actions;
// export const selectRate = (state: RootState) => state.player.rate
// export const selectSpeed = (state: RootState) => state.player.speed

export default slice.reducer;
