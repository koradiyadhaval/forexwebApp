import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { UserStateInterface } from "./userStoredata";
import type { DataInterfaceVerifyOtp } from "../../../types/response/interfaceVerifyOtp";

const initialState: UserStateInterface = {
  data: null,
};

export const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUserData: (
      state,
      action: PayloadAction<DataInterfaceVerifyOtp | null>
    ) => {
      state.data = action.payload;
    },
    clearUserData: (state) => {
      state.data = null;
    },
  },
});

export const { setUserData, clearUserData } = userSlice.actions;

export const userStore = userSlice.reducer;
