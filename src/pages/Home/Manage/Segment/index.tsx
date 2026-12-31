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
import { SearchIcon, SegmentIcon } from "../../drawerIcons";

function Segment() {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const trimmedQuery = searchQuery.trim();

  return (
    <div className="dashboard-manage-tab-content">
      <div className="dashboard-manage-tab-header">
        <div className="dashboard-section-heading">
          <h3>{t("manage_segment_title")}</h3>
          <p>{t("manage_segment_subtitle")}</p>
        </div>
        <AppButton
          variant="contained"
          className="dashboard-btn-primary"
          onClick={() =>
            toast.info(
              t("dashboard_coming_soon_toast", {
                feature: t("manage_segment_title"),
              })
            )
          }
        >
          {t("manage_segment_add_button")}
        </AppButton>
      </div>

      <div className="dashboard-toolbar-controls">
        <AppTextField
          fullWidth
          size="small"
          id="manage-segment-search"
          name="manage-segment-search"
          label={t("manage_segment_search_label")}
          placeholder={t("manage_segment_search_placeholder")}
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
        <Table aria-label={t("manage_segment_title")}>
          <TableHead>
            <TableRow>
              <TableCell>{t("manage_segment_col_id")}</TableCell>
              <TableCell>{t("manage_segment_col_name")}</TableCell>
              <TableCell>{t("manage_segment_col_code")}</TableCell>
              <TableCell>{t("manage_segment_col_status")}</TableCell>
              <TableCell align="right">{t("manage_col_actions")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell colSpan={5} className="dashboard-empty-cell">
                <div className="dashboard-empty-state">
                  <div className="dashboard-empty-icon" aria-hidden="true">
                    <SegmentIcon fontSize="medium" />
                  </div>
                  <h3>{t("manage_segment_empty_title")}</h3>
                  <p>
                    {trimmedQuery
                      ? t("manage_segment_empty_filtered", {
                          query: trimmedQuery,
                        })
                      : t("manage_segment_empty_desc")}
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

export default Segment;
