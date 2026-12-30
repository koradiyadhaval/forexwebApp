import { useState } from "react";
import {
  InputAdornment,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { AppButton } from "../../../component/core/AppButton";
import { AppTextField } from "../../../component/core/AppTextField";
import { AccountIcon, SearchIcon } from "../drawerIcons";

function Account() {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const trimmedQuery = searchQuery.trim();

  return (
    <div className="dashboard-page">
      <Paper className="dashboard-page-header" elevation={0}>
        <div className="dashboard-page-header-copy">
          <p className="dashboard-eyebrow">{t("account_eyebrow")}</p>
          <h2>{t("account_title")}</h2>
          <p className="dashboard-subtitle">{t("account_subtitle")}</p>
        </div>
        <div className="dashboard-page-header-actions">
          <AppButton
            variant="contained"
            className="dashboard-btn-primary"
            onClick={() =>
              toast.info(
                t("dashboard_coming_soon_toast", {
                  feature: t("account_title"),
                })
              )
            }
          >
            {t("account_add_button")}
          </AppButton>
        </div>
      </Paper>

      <section className="dashboard-stats-grid is-three-col">
        <Paper className="dashboard-stat-card" elevation={0}>
          <span className="dashboard-stat-label">
            {t("account_stat_total")}
          </span>
          <strong className="dashboard-stat-value">0</strong>
        </Paper>
        <Paper className="dashboard-stat-card" elevation={0}>
          <span className="dashboard-stat-label">
            {t("account_stat_active")}
          </span>
          <strong className="dashboard-stat-value">0</strong>
        </Paper>
        <Paper className="dashboard-stat-card" elevation={0}>
          <span className="dashboard-stat-label">
            {t("account_stat_pending")}
          </span>
          <strong className="dashboard-stat-value">0</strong>
        </Paper>
      </section>

      <Paper className="dashboard-panel" elevation={0}>
        <div className="dashboard-toolbar-controls">
          <AppTextField
            fullWidth
            size="small"
            id="account-search"
            name="account-search"
            label={t("account_search_label")}
            placeholder={t("account_search_placeholder")}
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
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
            onClick={() => setSearchQuery("")}
          >
            {t("account_clear_button")}
          </AppButton>
        </div>

        <TableContainer className="dashboard-table-wrap">
          <Table aria-label={t("account_title")}>
            <TableHead>
              <TableRow>
                <TableCell>{t("account_col_id")}</TableCell>
                <TableCell>{t("account_col_name")}</TableCell>
                <TableCell>{t("account_col_owner")}</TableCell>
                <TableCell align="right">{t("account_col_status")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell colSpan={4} className="dashboard-empty-cell">
                  <div className="dashboard-empty-state">
                    <div className="dashboard-empty-icon" aria-hidden="true">
                      <AccountIcon fontSize="medium" />
                    </div>
                    <h3>{t("account_empty_title")}</h3>
                    <p>
                      {trimmedQuery
                        ? t("account_empty_filtered", { query: trimmedQuery })
                        : t("account_empty_desc")}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </div>
  );
}

export default Account;
