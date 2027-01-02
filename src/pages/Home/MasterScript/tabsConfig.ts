import type { ComponentType } from "react";
import type { SvgIconProps } from "@mui/material";
import { InstrumentIcon, MasterScriptIcon } from "../drawerIcons";
import Instrument from "./Instrument";
import MasterScriptList from "./MasterScriptList";

export type MasterScriptTabId = "masterscript" | "instrument";

export interface MasterScriptTabConfig {
  id: MasterScriptTabId;
  labelKey: string;
  icon: ComponentType<SvgIconProps>;
  component: ComponentType;
}

export const masterScriptTabs: MasterScriptTabConfig[] = [
  {
    id: "masterscript",
    labelKey: "master_script_tab_masterscript",
    icon: MasterScriptIcon,
    component: MasterScriptList,
  },
  {
    id: "instrument",
    labelKey: "master_script_tab_instrument",
    icon: InstrumentIcon,
    component: Instrument,
  },
];

export const DEFAULT_MASTER_SCRIPT_TAB: MasterScriptTabId = "masterscript";

export function isMasterScriptTabId(
  value: string | null
): value is MasterScriptTabId {
  return masterScriptTabs.some((tab) => tab.id === value);
}
