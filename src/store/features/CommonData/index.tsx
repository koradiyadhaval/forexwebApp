import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { UserStateInterface } from "./CommonDatadata";
import type { interfaceBrokerAllDaum } from "../../../types/response/broker/interfaceBrokerAll";
import type { interfaceCountryAllDaum } from "../../../types/response/Country/interfaceCountryAll";
import type { interfaceGetAllExchangeDaum } from "../../../types/response/exchange/interfaceGetAllExchange";

const initialState: UserStateInterface = {
  dataBroker: [],
  dataCountry: [],
  dataExchange: [],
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

    setExchangeData: (
      state,
      action: PayloadAction<interfaceGetAllExchangeDaum[]>
    ) => {
      state.dataExchange = action.payload;
    },

    clearUserData: (state) => {
      state.dataBroker = [];
      state.dataCountry = [];
      state.dataExchange = [];
    },
  },
});

export const {
  setBrokerData,
  setCountryData,
  setExchangeData,
  clearUserData,
} = CommonDataSlice.actions;

export const CommonDataStore = CommonDataSlice.reducer;
