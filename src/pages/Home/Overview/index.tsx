import { Chip, Divider, Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AppButton } from "../../../component/core/AppButton";
import { useAppSelector } from "../../../store";
import {
  AccountIcon,
  ManageIcon,
  MasterScriptIcon,
  ProfileIcon,
} from "../drawerIcons";

function DashboardOverview() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.userStore.data);

  const displayName = user?.fullname?.trim() || user?.username?.trim() || "";
  const isActive = Boolean(user?.active);

  const quickLinks = [
    {
      id: "master-script",
      title: t("home_card_master_script_title"),
      description: t("home_card_master_script_desc"),
      path: "/home/master-script",
      icon: MasterScriptIcon,
      accent: "teal",
    },
    {
      id: "account",
      title: t("home_card_account_title"),
      description: t("home_card_account_desc"),
      path: "/home/account",
      icon: AccountIcon,
      accent: "sage",
    },
    {
      id: "manage",
      title: t("home_card_manage_title"),
      description: t("home_card_manage_desc"),
      path: "/home/manage",
      icon: ManageIcon,
      accent: "teal",
    },
    {
      id: "my-profile",
      title: t("home_card_profile_title"),
      description: t("home_card_profile_desc"),
      path: "/home/my-profile",
      icon: ProfileIcon,
      accent: "sage",
    },
  ];

  return (
    <div className="dashboard-page">
      <Paper className="dashboard-hero-panel" elevation={0}>
        <div className="dashboard-hero-copy">
          <p className="dashboard-eyebrow">{t("home_eyebrow")}</p>
          <h2>
            {displayName
              ? t("home_welcome_title", { name: displayName })
              : t("home_welcome_fallback")}
          </h2>
          <p className="dashboard-subtitle">{t("home_welcome_subtitle")}</p>
        </div>
        <div className="dashboard-hero-status">
          <Chip
            label={
              isActive
                ? t("dashboard_status_active")
                : t("dashboard_status_inactive")
            }
            color={isActive ? "success" : "default"}
            variant="outlined"
            className="dashboard-status-chip"
          />
        </div>
      </Paper>

      <section className="dashboard-stats-grid">
        <Paper className="dashboard-stat-card" elevation={0}>
          <span className="dashboard-stat-label">
            {t("home_stat_modules")}
          </span>
          <strong className="dashboard-stat-value">
            {t("home_stat_modules_value")}
          </strong>
        </Paper>

        <Paper className="dashboard-stat-card" elevation={0}>
          <span className="dashboard-stat-label">
            {t("home_stat_session")}
          </span>
          <strong className="dashboard-stat-value">
            {isActive
              ? t("dashboard_status_active")
              : t("dashboard_status_inactive")}
          </strong>
        </Paper>

        <Paper className="dashboard-stat-card" elevation={0}>
          <span className="dashboard-stat-label">{t("home_stat_role")}</span>
          <strong className="dashboard-stat-value dashboard-stat-text">
            {user?.username || t("dashboard_default_user")}
          </strong>
        </Paper>

        <Paper className="dashboard-stat-card" elevation={0}>
          <span className="dashboard-stat-label">{t("home_stat_layout")}</span>
          <strong className="dashboard-stat-value dashboard-stat-text">
            {t("home_stat_layout_value")}
          </strong>
        </Paper>
      </section>

      <section className="dashboard-overview-grid">
        <div className="dashboard-section-block">
          <div className="dashboard-section-heading">
            <h3>{t("home_quick_actions_title")}</h3>
            <p>{t("home_quick_actions_subtitle")}</p>
          </div>

          <div className="dashboard-module-grid">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Paper
                  key={item.id}
                  className="dashboard-module-card"
                  elevation={0}
                >
                  <div
                    className={`dashboard-module-icon is-${item.accent}`}
                    aria-hidden="true"
                  >
                    <Icon fontSize="small" />
                  </div>
                  <div className="dashboard-module-body">
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>
                  <div className="dashboard-module-footer">
                    <AppButton
                      variant="outlined"
                      size="small"
                      className="dashboard-btn-outlined"
                      onClick={() => navigate(item.path)}
                    >
                      {t("home_open_module")}
                    </AppButton>
                  </div>
                </Paper>
              );
            })}
          </div>
        </div>

        <Paper className="dashboard-panel dashboard-session-panel" elevation={0}>
          <h3>{t("home_session_summary_title")}</h3>
          <Divider className="dashboard-divider" />
          <dl className="dashboard-detail-list">
            <div className="dashboard-detail-row">
              <dt>{t("home_session_user_id")}</dt>
              <dd>{user?.id ?? t("profile_not_available")}</dd>
            </div>
            <div className="dashboard-detail-row">
              <dt>{t("home_session_username")}</dt>
              <dd>{user?.username || t("profile_not_available")}</dd>
            </div>
            <div className="dashboard-detail-row">
              <dt>{t("home_session_fullname")}</dt>
              <dd>{user?.fullname || t("profile_not_available")}</dd>
            </div>
            <div className="dashboard-detail-row">
              <dt>{t("home_session_status")}</dt>
              <dd>
                <Chip
                  size="small"
                  label={
                    isActive
                      ? t("dashboard_status_active")
                      : t("dashboard_status_inactive")
                  }
                  color={isActive ? "success" : "default"}
                  variant="outlined"
                />
              </dd>
            </div>
          </dl>
          <div className="dashboard-panel-actions">
            <AppButton
              fullWidth
              variant="contained"
              className="dashboard-btn-primary"
              onClick={() => navigate("/home/my-profile")}
            >
              {t("nav_my_profile")}
            </AppButton>
          </div>
        </Paper>
      </section>
    </div>
  );
}

export default DashboardOverview;
