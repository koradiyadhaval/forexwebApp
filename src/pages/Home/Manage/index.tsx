import { useMemo, useState } from "react";
import { InputAdornment, Paper } from "@mui/material";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { AppButton } from "../../../component/core/AppButton";
import { AppTextField } from "../../../component/core/AppTextField";
import {
  AccountIcon,
  ManageIcon,
  MasterScriptIcon,
  ProfileIcon,
  SearchIcon,
} from "../drawerIcons";

function Manage() {
  const { t } = useTranslation();
  const [filterQuery, setFilterQuery] = useState("");
  const trimmedQuery = filterQuery.trim();

  const manageSections = useMemo(
    () => [
      {
        id: "access",
        title: t("manage_card_access_title"),
        description: t("manage_card_access_desc"),
        icon: ProfileIcon,
        accent: "teal",
      },
      {
        id: "config",
        title: t("manage_card_config_title"),
        description: t("manage_card_config_desc"),
        icon: ManageIcon,
        accent: "sage",
      },
      {
        id: "notifications",
        title: t("manage_card_notifications_title"),
        description: t("manage_card_notifications_desc"),
        icon: AccountIcon,
        accent: "teal",
      },
      {
        id: "audit",
        title: t("manage_card_audit_title"),
        description: t("manage_card_audit_desc"),
        icon: MasterScriptIcon,
        accent: "sage",
      },
    ],
    [t]
  );

  const visibleSections = useMemo(() => {
    if (!trimmedQuery) return manageSections;
    const lowered = trimmedQuery.toLowerCase();
    return manageSections.filter(
      (section) =>
        section.title.toLowerCase().includes(lowered) ||
        section.description.toLowerCase().includes(lowered)
    );
  }, [manageSections, trimmedQuery]);

  return (
    <div className="dashboard-page">
      <Paper className="dashboard-page-header" elevation={0}>
        <div className="dashboard-page-header-copy">
          <p className="dashboard-eyebrow">{t("manage_eyebrow")}</p>
          <h2>{t("manage_title")}</h2>
          <p className="dashboard-subtitle">{t("manage_subtitle")}</p>
        </div>
      </Paper>

      <Paper className="dashboard-panel" elevation={0}>
        <div className="dashboard-toolbar-controls">
          <AppTextField
            fullWidth
            size="small"
            id="manage-filter"
            name="manage-filter"
            label={t("manage_search_label")}
            placeholder={t("manage_search_placeholder")}
            value={filterQuery}
            onChange={(event) => setFilterQuery(event.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
              },
            }}
          />
          <AppButton
            variant="outlined"
            className="dashboard-btn-outlined"
            disabled={!trimmedQuery}
            onClick={() => setFilterQuery("")}
          >
            {t("manage_clear_button")}
          </AppButton>
        </div>

        {visibleSections.length > 0 ? (
          <div className="dashboard-module-grid is-manage">
            {visibleSections.map((section) => {
              const Icon = section.icon;
              return (
                <Paper
                  key={section.id}
                  className="dashboard-module-card is-bordered"
                  elevation={0}
                >
                  <div
                    className={`dashboard-module-icon is-${section.accent}`}
                    aria-hidden="true"
                  >
                    <Icon fontSize="small" />
                  </div>
                  <div className="dashboard-module-body">
                    <h4>{section.title}</h4>
                    <p>{section.description}</p>
                  </div>
                  <div className="dashboard-module-footer">
                    <AppButton
                      variant="contained"
                      size="small"
                      className="dashboard-btn-secondary"
                      onClick={() =>
                        toast.info(
                          t("dashboard_coming_soon_toast", {
                            feature: section.title,
                          })
                        )
                      }
                    >
                      {t("manage_action_configure")}
                    </AppButton>
                  </div>
                </Paper>
              );
            })}
          </div>
        ) : (
          <div className="dashboard-empty-state">
            <div className="dashboard-empty-icon" aria-hidden="true">
              <ManageIcon fontSize="medium" />
            </div>
            <p>{t("manage_empty_filtered", { query: trimmedQuery })}</p>
          </div>
        )}
      </Paper>
    </div>
  );
}

export default Manage;
