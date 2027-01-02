import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { UserStateInterface } from "./CommonDatadata";
import type { interfaceBrokerAllDaum } from "../../../types/response/broker/interfaceBrokerAll";
import type { interfaceCountryAllDaum } from "../../../types/response/Country/interfaceCountryAll";
import type { interfaceGetAllExchangeDaum } from "../../../types/response/exchange/interfaceGetAllExchange";
import type { InterfaceFetchAllSegmentDatum } from "../../../types/response/Segment/interfaceFetchAllSegment";

const initialState: UserStateInterface = {
  dataBroker: [],
  dataCountry: [],
  dataExchange: [],
  dataSegment:[]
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
        setSegmentData: (
      state,
      action: PayloadAction<InterfaceFetchAllSegmentDatum[]>
    ) => {
      state.dataSegment = action.payload;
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
  setSegmentData,
  clearUserData,
} = CommonDataSlice.actions;

export const CommonDataStore = CommonDataSlice.reducer;
