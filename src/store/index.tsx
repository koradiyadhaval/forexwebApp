import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { createAsyncStorage } from "@react-native-async-storage/async-storage";
import {
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
  persistReducer,
  persistStore,
} from "redux-persist";
import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook,
} from "react-redux";
import { userStore } from "./features/userStore";
import { CommonDataStore } from "./features/CommonData";
import { masterscriptStore } from "./features/MasterscriptSlice";

const rootReducer = combineReducers({
  userStore,
  CommonDataStore,
  MasterscriptSlice:masterscriptStore
});

export const storage = createAsyncStorage("ForexWebAppAsyncStorage");

const persistConfig = {
  key: "root",
  storage,
  whitelist: ["userStore"],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const persistor = persistStore(store);
