import type { SyntheticEvent } from "react";
import { Paper, Tab, Tabs } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import {
  DEFAULT_MANAGE_TAB,
  isManageTabId,
  manageTabs,
  type ManageTabId,
} from "./tabsConfig";

function Manage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawTab = searchParams.get("tab");
  const activeTabId: ManageTabId = isManageTabId(rawTab)
    ? rawTab
    : DEFAULT_MANAGE_TAB;

  const activeTab =
    manageTabs.find((tab) => tab.id === activeTabId) ?? manageTabs[0];
  const ActiveTabScreen = activeTab.component;

  const handleTabChange = (
    _event: SyntheticEvent,
    nextTabId: ManageTabId
  ) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("tab", nextTabId);
        return next;
      },
      { replace: true }
    );
  };

  return (
    <div className="dashboard-page">
      <Paper className="dashboard-page-header" elevation={0}>
        <div className="dashboard-page-header-copy">
          <p className="dashboard-eyebrow">{t("manage_eyebrow")}</p>
          <h2>{t("manage_title")}</h2>
          <p className="dashboard-subtitle">{t("manage_subtitle")}</p>
        </div>
      </Paper>

      <Paper className="dashboard-panel dashboard-manage-panel" elevation={0}>
        <div className="dashboard-tabs-bar">
          <Tabs
            value={activeTabId}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            aria-label={t("manage_tabs_aria_label")}
            className="dashboard-tabs"
          >
            {manageTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <Tab
                  key={tab.id}
                  value={tab.id}
                  id={`manage-tab-${tab.id}`}
                  aria-controls={`manage-tabpanel-${tab.id}`}
                  icon={<Icon fontSize="small" />}
                  iconPosition="start"
                  label={t(tab.labelKey)}
                  className="dashboard-tab"
                />
              );
            })}
          </Tabs>
        </div>

        <div
          role="tabpanel"
          id={`manage-tabpanel-${activeTab.id}`}
          aria-labelledby={`manage-tab-${activeTab.id}`}
          className="dashboard-tabpanel"
        >
          <ActiveTabScreen />
        </div>
      </Paper>
    </div>
  );
}

export default Manage;
