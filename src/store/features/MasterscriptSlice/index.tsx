import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { UserStateInterface } from "./Masterscriptdata";

import type { InterfaceMasterScriptresponseDatum } from "../../../types/response/Masterscript/interfaceMasterScriptresponse";

const initialState: UserStateInterface = {
 
  dataMasterscript:[]
};

export const MasterscriptSlice = createSlice({
  name: "MasterscriptSlice",
  initialState,
  reducers: {
    setDataMasterScript: (
      state,
      action: PayloadAction<InterfaceMasterScriptresponseDatum[]>
    ) => {
      state.dataMasterscript = action.payload;
    },

  },
});

export const {
  setDataMasterScript
} = MasterscriptSlice.actions;

export const masterscriptStore = MasterscriptSlice.reducer;
