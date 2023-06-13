import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { RATETYPE, SPEEDTYPE } from "src/config/playerInfo";
import { IRateType, ISpeedType } from "src/types/playerInfo";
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
}

// Define the initial state using that type
const initialState: PlayerState = {
  currentFrame: 0,
  currentTime: 0,
  currentTimeStr: "00:00:00:00",
  totleFrame: 90,
  endTime: 3 * 30,
  endTimeStr: "00:00:03:00",
  rate: RATETYPE[0],
  speed: SPEEDTYPE[2],
  isPause: true,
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
    setTotleFrame: (state, action: PayloadAction<boolean>) => {
      state.isPause = action.payload;
    },
  },
});

export const { setCurrentTime, setEndTime, setRate, setSpeed, setIsPause } = slice.actions;

// export const selectRate = (state: RootState) => state.player.rate
// export const selectSpeed = (state: RootState) => state.player.speed

export default slice.reducer;
