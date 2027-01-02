import type { SyntheticEvent } from "react";
import { Paper, Tab, Tabs } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import {
  DEFAULT_MASTER_SCRIPT_TAB,
  isMasterScriptTabId,
  masterScriptTabs,
  type MasterScriptTabId,
} from "./tabsConfig";

function MasterScript() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawTab = searchParams.get("tab");
  const activeTabId: MasterScriptTabId = isMasterScriptTabId(rawTab)
    ? rawTab
    : DEFAULT_MASTER_SCRIPT_TAB;

  const activeTab =
    masterScriptTabs.find((tab) => tab.id === activeTabId) ??
    masterScriptTabs[0];
  const ActiveTabScreen = activeTab.component;

  const handleTabChange = (
    _event: SyntheticEvent,
    nextTabId: MasterScriptTabId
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
      <Paper
        className="dashboard-panel dashboard-manage-panel dashboard-master-script-shell"
        elevation={0}
      >
        <div className="dashboard-tabs-bar dashboard-master-script-tabs-bar">
          <Tabs
            value={activeTabId}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            aria-label={t("master_script_tabs_aria_label")}
            className="dashboard-tabs"
          >
            {masterScriptTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <Tab
                  key={tab.id}
                  value={tab.id}
                  id={`master-script-tab-${tab.id}`}
                  aria-controls={`master-script-tabpanel-${tab.id}`}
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
          id={`master-script-tabpanel-${activeTab.id}`}
          aria-labelledby={`master-script-tab-${activeTab.id}`}
          className="dashboard-tabpanel dashboard-master-script-tabpanel"
        >
          <ActiveTabScreen />
        </div>
      </Paper>
    </div>
  );
}

export default MasterScript;
