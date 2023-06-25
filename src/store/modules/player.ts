import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { defaultRateType, defaultSpeedType } from "src/config/playerInfo";
import { IRateType, ISpeedType } from "src/types/playerInfo";
import {
  EMaterialType,
  IBackground,
  IDigitalMan,
  IMaterialKeyValue,
  TMateirals,
} from "src/types/materialType";
// import { RootState } from ".."
import { enableMapSet } from "immer";
enableMapSet();

// Define a type for the slice state
interface PlayerState {
  draftId: number;
  isEdit: boolean;
  currentFrame: number;
  totleFrame: number;
  rate: IRateType;
  speed: ISpeedType;
  isPause: boolean;
  materialMap: Map<EMaterialType, Array<TMateirals>>;
  finishedVideoUrl: string;
  selectMaterial: IMaterialKeyValue | undefined;
}

// Define the initial state using that type
const initialState: PlayerState = {
  draftId: 0,
  isEdit: true,
  currentFrame: 0,
  totleFrame: 90,
  rate: defaultRateType,
  speed: defaultSpeedType,
  isPause: true,
  materialMap: new Map(),
  finishedVideoUrl: "",
  selectMaterial: undefined,
};

// const setMapByMaterial = (state: PlayerState, material: IMaterialKeyValue) => {
//   state.finishedVideoUrl = "";
//   // state.selectMaterial = material;
//   const tempMaterialMap: Map<EMaterialType, TMateirals[]> = new Map(state.materialMap);
//   // TODO: 后台如果一个类型有多条数据，这里需要拓展
//   tempMaterialMap.set(material.type, [material.value]);
//   state.materialMap = tempMaterialMap;
// };

export const slice = createSlice({
  name: "player",
  initialState,
  reducers: {
    setDraftId: (state, action: PayloadAction<number>) => {
      state.draftId = action.payload;
    },
    setIsEdit: (state, action: PayloadAction<boolean>) => {
      state.isEdit = action.payload;
    },
    setCurrentFrame: (state, action: PayloadAction<number>) => {
      state.currentFrame = action.payload;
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
    setBackground: (state, action: PayloadAction<IBackground>) => {
      const materialMapData = new Map<EMaterialType, TMateirals[]>(state.materialMap);
      materialMapData.set(EMaterialType.BACKGROUND, [action.payload]);
      state.materialMap = materialMapData;
    },
    setDigitalMan: (state, action: PayloadAction<IDigitalMan>) => {
      const materialMapData = new Map<EMaterialType, TMateirals[]>(state.materialMap);
      materialMapData.set(EMaterialType.DIGITALMAN, [action.payload]);
      state.materialMap = materialMapData;
    },
    setSelectMaterial: (state, action: PayloadAction<IMaterialKeyValue | undefined>) => {
      state.selectMaterial = action.payload;
    },
    setMaterialMap: (state, action: PayloadAction<Map<EMaterialType, Array<TMateirals>>>) => {
      state.finishedVideoUrl = "";
      state.materialMap = action.payload;
    },
    playFinishedVideo: (state, action: PayloadAction<string>) => {
      state.finishedVideoUrl = action.payload;
    },
    recoverEditer: state => {
      state.finishedVideoUrl = "";
    },
  },
});

export const {
  setDraftId,
  setIsEdit,
  setCurrentFrame,
  setRate,
  setSpeed,
  setIsPause,
  setTotleFrame,
  setBackground,
  setDigitalMan,
  setSelectMaterial,
  setMaterialMap,
  playFinishedVideo, // 播放成品视频，传入url
  recoverEditer, // 从成品视频播放回到编辑状态
} = slice.actions;
// export const selectRate = (state: RootState) => state.player.rate
// export const selectSpeed = (state: RootState) => state.player.speed

export default slice.reducer;
