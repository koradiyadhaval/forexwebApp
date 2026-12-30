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
import { MasterScriptIcon, SearchIcon } from "../drawerIcons";

function MasterScript() {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const trimmedQuery = searchQuery.trim();

  return (
    <div className="dashboard-page">
      <Paper className="dashboard-page-header" elevation={0}>
        <div className="dashboard-page-header-copy">
          <p className="dashboard-eyebrow">{t("master_script_eyebrow")}</p>
          <h2>{t("master_script_title")}</h2>
          <p className="dashboard-subtitle">{t("master_script_subtitle")}</p>
        </div>
        <div className="dashboard-page-header-actions">
          <AppButton
            variant="contained"
            className="dashboard-btn-primary"
            onClick={() =>
              toast.info(
                t("dashboard_coming_soon_toast", {
                  feature: t("master_script_title"),
                })
              )
            }
          >
            {t("master_script_add_button")}
          </AppButton>
        </div>
      </Paper>

      <Paper className="dashboard-panel" elevation={0}>
        <div className="dashboard-toolbar-controls">
          <AppTextField
            fullWidth
            size="small"
            id="master-script-search"
            name="master-script-search"
            label={t("master_script_search_label")}
            placeholder={t("master_script_search_placeholder")}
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
            {t("master_script_clear_button")}
          </AppButton>
        </div>

        <TableContainer className="dashboard-table-wrap">
          <Table aria-label={t("master_script_title")}>
            <TableHead>
              <TableRow>
                <TableCell>{t("master_script_col_name")}</TableCell>
                <TableCell>{t("master_script_col_code")}</TableCell>
                <TableCell>{t("master_script_col_category")}</TableCell>
                <TableCell align="right">
                  {t("master_script_col_status")}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell colSpan={4} className="dashboard-empty-cell">
                  <div className="dashboard-empty-state">
                    <div className="dashboard-empty-icon" aria-hidden="true">
                      <MasterScriptIcon fontSize="medium" />
                    </div>
                    <h3>{t("master_script_empty_title")}</h3>
                    <p>
                      {trimmedQuery
                        ? t("master_script_empty_filtered", {
                            query: trimmedQuery,
                          })
                        : t("master_script_empty_desc")}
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

export default MasterScript;
