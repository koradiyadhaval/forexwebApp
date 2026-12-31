import { useState } from "react";
import {
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { AppButton } from "../../../../component/core/AppButton";
import { AppTextField } from "../../../../component/core/AppTextField";
import { BrokerIcon, SearchIcon } from "../../drawerIcons";

function Broker() {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const trimmedQuery = searchQuery.trim();

  return (
    <div className="dashboard-manage-tab-content">
      <div className="dashboard-manage-tab-header">
        <div className="dashboard-section-heading">
          <h3>{t("manage_broker_title")}</h3>
          <p>{t("manage_broker_subtitle")}</p>
        </div>
        <AppButton
          variant="contained"
          className="dashboard-btn-primary"
          onClick={() =>
            toast.info(
              t("dashboard_coming_soon_toast", {
                feature: t("manage_broker_title"),
              })
            )
          }
        >
          {t("manage_broker_add_button")}
        </AppButton>
      </div>

      <div className="dashboard-toolbar-controls">
        <AppTextField
          fullWidth
          size="small"
          id="manage-broker-search"
          name="manage-broker-search"
          label={t("manage_broker_search_label")}
          placeholder={t("manage_broker_search_placeholder")}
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
          {t("manage_clear_button")}
        </AppButton>
      </div>

      <TableContainer className="dashboard-table-wrap">
        <Table aria-label={t("manage_broker_title")}>
          <TableHead>
            <TableRow>
              <TableCell>{t("manage_broker_col_id")}</TableCell>
              <TableCell>{t("manage_broker_col_name")}</TableCell>
              <TableCell>{t("manage_broker_col_fullname")}</TableCell>
              <TableCell>{t("manage_broker_col_email")}</TableCell>
              <TableCell>{t("manage_broker_col_status")}</TableCell>
              <TableCell align="right">{t("manage_col_actions")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell colSpan={6} className="dashboard-empty-cell">
                <div className="dashboard-empty-state">
                  <div className="dashboard-empty-icon" aria-hidden="true">
                    <BrokerIcon fontSize="medium" />
                  </div>
                  <h3>{t("manage_broker_empty_title")}</h3>
                  <p>
                    {trimmedQuery
                      ? t("manage_broker_empty_filtered", {
                          query: trimmedQuery,
                        })
                      : t("manage_broker_empty_desc")}
                  </p>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
}

export default Broker;
