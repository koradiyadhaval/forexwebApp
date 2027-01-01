import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { UserStateInterface } from "./CommonDatadata";
import type { interfaceBrokerAllDaum } from "../../../types/response/broker/interfaceBrokerAll";
import type { interfaceCountryAllDaum } from "../../../types/response/Country/interfaceCountryAll";

const initialState: UserStateInterface = {
  dataBroker: [],
  dataCountry: [],
};

export const CommonDataSlice = createSlice({
  name: "CommonDataSlice",
  initialState,
  reducers: {
    setBrokerData: (
      state,
      action: PayloadAction<interfaceBrokerAllDaum[]>
    ) => {
      state.dataBroker = action.payload;
    },

     setCountryData: (
      state,
      action: PayloadAction<interfaceCountryAllDaum[]>
    ) => {
      state.dataCountry = action.payload;
    },
    clearUserData: (state) => {
      state.dataBroker = [];
      state.dataCountry = [];
    },
  },
});

export const { setBrokerData, setCountryData, clearUserData } = CommonDataSlice.actions;

export const CommonDataStore = CommonDataSlice.reducer;
