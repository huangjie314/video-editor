import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { RATETYPE, SPEEDTYPE } from "src/config/playerInfo";
import { IRateType, ISpeedType } from "src/types/playerInfo";
import { EMaterialType, IMaterialKeyValue, TMateirals } from "src/types/materialType";
// import { RootState } from ".."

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
  backgoundMaterial: IMaterialKeyValue | null;
  previewVideo: string;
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
  rate: RATETYPE[0],
  speed: SPEEDTYPE[2],
  isPause: true,
  materialMap: new Map(),
  backgoundMaterial: null,
  previewVideo: "",
  selectMaterial: null,
};

export const slice = createSlice({
  name: "player",
  initialState,
  reducers: {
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
    },
    setBackgoundMaterial: (state, action: PayloadAction<IMaterialKeyValue>) => {
      state.backgoundMaterial = action.payload;
    },
    setMaterialMap: (state, action: PayloadAction<Map<EMaterialType, Array<TMateirals>>>) => {
      state.materialMap = action.payload;
    },
    setPreviewVideo: (state, action: PayloadAction<string>) => {
      state.previewVideo = action.payload;
    },
  },
});

export const {
  setCurrentTime,
  setEndTime,
  setRate,
  setSpeed,
  setIsPause,
  setSelectMaterial,
  setMaterialMap,
  setBackgoundMaterial,
  setPreviewVideo,
} = slice.actions;
// export const selectRate = (state: RootState) => state.player.rate
// export const selectSpeed = (state: RootState) => state.player.speed

export default slice.reducer;
