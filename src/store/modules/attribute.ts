import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { enableMapSet } from "immer";
enableMapSet();

// Define a type for the slice state
interface IAttribute {
  scale: number;
  x: number;
  y: number;
}

// Define the initial state using that type
const initialState: IAttribute = {
  scale: 1,
  x: 0,
  y: 0,
};

export const slice = createSlice({
  name: "player",
  initialState,
  reducers: {
    setScale: (state, action: PayloadAction<number>) => {
      state.scale = action.payload;
    },
    setX: (state, action: PayloadAction<number>) => {
      state.x = action.payload;
    },
    setY: (state, action: PayloadAction<number>) => {
      state.y = action.payload;
    },
  },
});

export const { setScale, setX, setY } = slice.actions;
// export const selectRate = (state: RootState) => state.player.rate
// export const selectSpeed = (state: RootState) => state.player.speed

export default slice.reducer;
