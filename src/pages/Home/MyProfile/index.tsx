import { Avatar, Chip, Divider, Paper } from "@mui/material";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AppButton } from "../../../component/core/AppButton";
import { AppTextField } from "../../../component/core/AppTextField";
import { useAppSelector } from "../../../store";
import type { HomeOutletContext } from "../index";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function MyProfile() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { openLogoutDialog } = useOutletContext<HomeOutletContext>();
  const user = useAppSelector((state) => state.userStore.data);

  const displayName =
    user?.fullname?.trim() ||
    user?.username?.trim() ||
    t("dashboard_default_user");
  const isActive = Boolean(user?.active);

  return (
    <div className="dashboard-page">
      <Paper className="dashboard-page-header" elevation={0}>
        <div className="dashboard-page-header-copy">
          <p className="dashboard-eyebrow">{t("profile_eyebrow")}</p>
          <h2>{t("profile_title")}</h2>
          <p className="dashboard-subtitle">{t("profile_subtitle")}</p>
        </div>
      </Paper>

      <Paper className="dashboard-panel dashboard-profile-panel" elevation={0}>
        <div className="dashboard-profile-banner">
          <Avatar className="dashboard-profile-avatar" alt={displayName}>
            {getInitials(displayName)}
          </Avatar>
          <div className="dashboard-profile-identity">
            <h3>{displayName}</h3>
            {user?.username && <p>@{user.username}</p>}
          </div>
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

        <Divider className="dashboard-divider" />

        <div className="dashboard-profile-grid">
          <AppTextField
            fullWidth
            id="profile-fullname"
            name="profile-fullname"
            label={t("profile_fullname_label")}
            value={user?.fullname || t("profile_not_available")}
            slotProps={{ input: { readOnly: true } }}
          />
          <AppTextField
            fullWidth
            id="profile-username"
            name="profile-username"
            label={t("profile_username_label")}
            value={user?.username || t("profile_not_available")}
            slotProps={{ input: { readOnly: true } }}
          />
          <AppTextField
            fullWidth
            id="profile-user-id"
            name="profile-user-id"
            label={t("profile_user_id_label")}
            value={
              user?.id !== undefined && user?.id !== null
                ? String(user.id)
                : t("profile_not_available")
            }
            slotProps={{ input: { readOnly: true } }}
          />
          <AppTextField
            fullWidth
            id="profile-status"
            name="profile-status"
            label={t("profile_status_label")}
            value={
              isActive
                ? t("dashboard_status_active")
                : t("dashboard_status_inactive")
            }
            slotProps={{ input: { readOnly: true } }}
          />
        </div>

        <p className="dashboard-profile-note">{t("profile_note")}</p>

        <div className="dashboard-profile-actions">
          <AppButton
            variant="outlined"
            className="dashboard-btn-outlined"
            onClick={() => navigate("/home")}
          >
            {t("profile_back_home")}
          </AppButton>
          <AppButton
            variant="contained"
            color="error"
            className="dashboard-btn-danger"
            onClick={openLogoutDialog}
          >
            {t("profile_logout_button")}
          </AppButton>
        </div>
      </Paper>
    </div>
  );
}

export default MyProfile;
