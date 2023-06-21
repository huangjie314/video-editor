import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { enableMapSet } from "immer";
import { IMyStore, IUserEquity } from "src/types/my";
import { EEquity } from "src/types/enum";
enableMapSet();

// Define the initial state using that type
const initialState: IMyStore = {
  userEquityList: [
    {
      enableStatus: EEquity.ON,
      equityDetailList: {} as any,
      equityId: 0,
      equityName: "",
      failureTimeStr: "",
    },
  ],
  userInformation: {
    accountId: 0,
    headImgUrl: "",
    phone: "",
  },
};

export const slice = createSlice({
  name: "player",
  initialState,
  reducers: {
    setUserEquityList: (state, action: PayloadAction<IUserEquity[]>) => {
      state.userEquityList = action.payload;
    },
  },
});

export const { setUserEquityList } = slice.actions;

export default slice.reducer;
