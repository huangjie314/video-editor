import { createSlice } from "@reduxjs/toolkit";
export const slice = createSlice({
  name: "date",
  initialState: {
    position: {
      x: 0,
      y: 0,
    },
    scale: 1,
  },
  reducers: {
    setPosition: (state, action) => {
      state.position = action.payload;
    },
    setScale: (state, action) => {
      state.scale = action.payload;
    },
  },
});

export const { setPosition, setScale } = slice.actions;
export default slice.reducer;
