import type { ComponentType } from "react";
import type { SvgIconProps } from "@mui/material";
import {
  AccountIcon,
  HomeIcon,
  ManageIcon,
  MasterScriptIcon,
  ProfileIcon,
} from "./drawerIcons";

export interface NavItemConfig {
  id: string;
  labelKey: string;
  path: string;
  icon: ComponentType<SvgIconProps>;
  exact?: boolean;
}

export const primaryNavItems: NavItemConfig[] = [
  {
    id: "home",
    labelKey: "nav_home",
    path: "/home",
    icon: HomeIcon,
    exact: true,
  },
  {
    id: "master-script",
    labelKey: "nav_master_script",
    path: "/home/master-script",
    icon: MasterScriptIcon,
  },
  {
    id: "account",
    labelKey: "nav_account",
    path: "/home/account",
    icon: AccountIcon,
  },
  {
    id: "manage",
    labelKey: "nav_manage",
    path: "/home/manage",
    icon: ManageIcon,
  },
];

export const profileNavItem: NavItemConfig = {
  id: "my-profile",
  labelKey: "nav_my_profile",
  path: "/home/my-profile",
  icon: ProfileIcon,
};

export const allNavItems: NavItemConfig[] = [
  ...primaryNavItems,
  profileNavItem,
];
