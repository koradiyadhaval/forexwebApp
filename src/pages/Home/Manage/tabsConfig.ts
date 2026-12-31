import type { ComponentType } from "react";
import type { SvgIconProps } from "@mui/material";
import {
  BrokerIcon,
  CountryIcon,
  ExchangeIcon,
  SegmentIcon,
} from "../drawerIcons";
import AppCountry from "./AppCountry";
import Broker from "./Broker";
import Exchange from "./Exchange";
import Segment from "./Segment";

export type ManageTabId = "country" | "broker" | "exchange" | "segment";

export interface ManageTabConfig {
  id: ManageTabId;
  labelKey: string;
  icon: ComponentType<SvgIconProps>;
  component: ComponentType;
}

export const manageTabs: ManageTabConfig[] = [
  {
    id: "country",
    labelKey: "manage_tab_country",
    icon: CountryIcon,
    component: AppCountry,
  },
  {
    id: "broker",
    labelKey: "manage_tab_broker",
    icon: BrokerIcon,
    component: Broker,
  },
  {
    id: "exchange",
    labelKey: "manage_tab_exchange",
    icon: ExchangeIcon,
    component: Exchange,
  },
  {
    id: "segment",
    labelKey: "manage_tab_segment",
    icon: SegmentIcon,
    component: Segment,
  },
];

export const DEFAULT_MANAGE_TAB: ManageTabId = "country";

export function isManageTabId(value: string | null): value is ManageTabId {
  return manageTabs.some((tab) => tab.id === value);
}
