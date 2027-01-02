import { useState } from "react";
import { InputAdornment } from "@mui/material";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { AppButton } from "../../../../component/core/AppButton";
import { AppTextField } from "../../../../component/core/AppTextField";
import { InstrumentIcon, SearchIcon } from "../../drawerIcons";

function Instrument() {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const trimmedQuery = searchQuery.trim();

  const handleComingSoon = () => {
    toast.info(
      t("dashboard_coming_soon_toast", {
        feature: t("instrument_title"),
      })
    );
  };

  return (
    <div className="dashboard-master-script-tab-content">
      <div className="dashboard-toolbar-controls dashboard-master-script-toolbar">
        <AppTextField
          fullWidth
          size="small"
          id="instrument-search"
          name="instrument-search"
          label={t("instrument_search_label")}
          placeholder={t("instrument_search_placeholder")}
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
          {t("instrument_clear_button")}
        </AppButton>
        <AppButton
          variant="outlined"
          className="dashboard-btn-outlined"
          onClick={handleComingSoon}
        >
          {t("instrument_refresh_button")}
        </AppButton>
        <AppButton
          variant="contained"
          className="dashboard-btn-primary"
          onClick={handleComingSoon}
        >
          {t("instrument_add_button")}
        </AppButton>
      </div>

      <div className="dashboard-empty-state">
        <div className="dashboard-empty-icon" aria-hidden="true">
          <InstrumentIcon fontSize="medium" />
        </div>
        <h3>{t("instrument_empty_title")}</h3>
        <p>
          {trimmedQuery
            ? t("instrument_empty_filtered", {
                query: trimmedQuery,
              })
            : t("instrument_empty_desc")}
        </p>
      </div>
    </div>
  );
}

export default Instrument;
