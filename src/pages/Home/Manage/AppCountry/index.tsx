import { useEffect, useMemo, useState } from "react";
import {
  Chip,
  CircularProgress,
  IconButton,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { AppButton } from "../../../../component/core/AppButton";
import { AppTextField } from "../../../../component/core/AppTextField";
import { useGetAllCountry } from "../../../../services/Country/useGetAllCountry";
import type { interfaceCountryAllDaum } from "../../../../types/response/Country/interfaceCountryAll";
import { isStringArray } from "../../../../util";
import {
  CountryIcon,
  EditIcon,
  SearchIcon,
} from "../../drawerIcons";
import {
  UpdateCountryDialog,
  type UpdateCountryValues,
} from "./UpdateCountryDialog";

function AppCountry() {
  const { t } = useTranslation();
  const { getAllCountries, loading, result, error } = useGetAllCountry();
  const [searchQuery, setSearchQuery] = useState("");
  const [editingCountry, setEditingCountry] =
    useState<interfaceCountryAllDaum | null>(null);
  const [updatedCountries, setUpdatedCountries] = useState<
    Record<number, Pick<interfaceCountryAllDaum, "name" | "active">>
  >({});
  const trimmedQuery = searchQuery.trim();

  useEffect(() => {
    getAllCountries();
  }, [getAllCountries]);

  useEffect(() => {
    if (!error) return;

    if (Array.isArray(error) && isStringArray(error)) {
      error.forEach((err) => {
        toast.error(err, { toastId: err });
      });
    } else if (typeof error === "string") {
      const message =
        error === "error_something_wrong" ? t("error_something_wrong") : error;
      toast.error(message, { toastId: message });
    } else {
      const fallback = t("error_something_wrong");
      toast.error(fallback, { toastId: fallback });
    }
  }, [error, t]);

  useEffect(() => {
    if (!result || Array.isArray(result)) return;

    if (!result.status || result.code !== 200) {
      if (result.error && isStringArray(result.error) && result.error.length > 0) {
        result.error.forEach((err) => {
          toast.error(err, { toastId: err });
        });
      } else if (typeof result.error === "string" && result.error) {
        toast.error(result.error, { toastId: result.error });
      } else if (result.message) {
        toast.error(result.message, { toastId: result.message });
      } else {
        const fallback = t("error_something_wrong");
        toast.error(fallback, { toastId: fallback });
      }
    }
  }, [result, t]);

  const countries: interfaceCountryAllDaum[] = useMemo(() => {
    let baseCountries: interfaceCountryAllDaum[] = [];
    if (Array.isArray(result)) {
      baseCountries = result;
    } else if (result && result.status && Array.isArray(result.data)) {
      baseCountries = result.data;
    }
    return baseCountries.map((country) => {
      const override = updatedCountries[country.id];
      return override ? { ...country, ...override } : country;
    });
  }, [result, updatedCountries]);

  const visibleCountries = useMemo(() => {
    if (!trimmedQuery) return countries;
    const lowered = trimmedQuery.toLowerCase();
    return countries.filter(
      (country) =>
        country.name?.toLowerCase().includes(lowered) ||
        String(country.id).includes(lowered)
    );
  }, [countries, trimmedQuery]);

  const handleRefresh = () => {
    setUpdatedCountries({});
    getAllCountries();
  };

  const handleOpenEditDialog = (country: interfaceCountryAllDaum) => {
    setEditingCountry(country);
  };

  const handleCloseEditDialog = () => {
    setEditingCountry(null);
  };

  const handleUpdateCountry = (values: UpdateCountryValues) => {
    setUpdatedCountries((prev) => ({
      ...prev,
      [values.id]: {
        name: values.name,
        active: values.active,
      },
    }));
    setEditingCountry(null);
    toast.success(
      t("manage_country_updated_toast", {
        name: values.name,
      })
    );
  };

  return (
    <div className="dashboard-manage-tab-content">
      <div className="dashboard-manage-tab-header">
        <div className="dashboard-section-heading">
          <h3>{t("manage_country_title")}</h3>
          <p>{t("manage_country_subtitle")}</p>
        </div>
        <div className="dashboard-manage-header-actions">
          <AppButton
            variant="outlined"
            className="dashboard-btn-outlined"
            disabled={loading}
            onClick={handleRefresh}
          >
            {t("manage_country_refresh_button")}
          </AppButton>
          <AppButton
            variant="contained"
            className="dashboard-btn-primary"
            onClick={() =>
              toast.info(
                t("dashboard_coming_soon_toast", {
                  feature: t("manage_country_title"),
                })
              )
            }
          >
            {t("manage_country_add_button")}
          </AppButton>
        </div>
      </div>

      <div className="dashboard-toolbar-controls">
        <AppTextField
          fullWidth
          size="small"
          id="manage-country-search"
          name="manage-country-search"
          label={t("manage_country_search_label")}
          placeholder={t("manage_country_search_placeholder")}
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          disabled={loading}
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
          disabled={!trimmedQuery || loading}
          onClick={() => setSearchQuery("")}
        >
          {t("manage_clear_button")}
        </AppButton>
      </div>

      <TableContainer className="dashboard-table-wrap">
        <Table aria-label={t("manage_country_title")}>
          <TableHead>
            <TableRow>
              <TableCell>{t("manage_country_col_id")}</TableCell>
              <TableCell>{t("manage_country_col_name")}</TableCell>
              <TableCell>{t("manage_country_col_status")}</TableCell>
              <TableCell align="right">{t("manage_col_actions")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="dashboard-empty-cell">
                  <div
                    className="dashboard-loading-state"
                    role="status"
                    aria-live="polite"
                  >
                    <CircularProgress size={32} />
                    <p>{t("manage_country_loading")}</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : visibleCountries.length > 0 ? (
              visibleCountries.map((country) => (
                <TableRow key={country.id} hover>
                  <TableCell>{country.id}</TableCell>
                  <TableCell>{country.name}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={
                        country.active
                          ? t("dashboard_status_active")
                          : t("dashboard_status_inactive")
                      }
                      color={country.active ? "success" : "default"}
                      variant="outlined"
                      className="dashboard-status-chip"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <div className="dashboard-table-actions">
                      <Tooltip title={t("manage_action_edit")}>
                        <IconButton
                          size="small"
                          className="dashboard-action-btn is-edit"
                          aria-label={`${t("manage_action_edit")} ${country.name}`}
                          onClick={() => handleOpenEditDialog(country)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="dashboard-empty-cell">
                  <div className="dashboard-empty-state">
                    <div className="dashboard-empty-icon" aria-hidden="true">
                      <CountryIcon fontSize="medium" />
                    </div>
                    <h3>{t("manage_country_empty_title")}</h3>
                    <p>
                      {trimmedQuery
                        ? t("manage_country_empty_filtered", {
                            query: trimmedQuery,
                          })
                        : t("manage_country_empty_desc")}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <UpdateCountryDialog
        open={Boolean(editingCountry)}
        country={editingCountry}
        onClose={handleCloseEditDialog}
        onSubmit={handleUpdateCountry}
      />
    </div>
  );
}

export default AppCountry;
