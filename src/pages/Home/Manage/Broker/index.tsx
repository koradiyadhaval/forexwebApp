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
import { useGetAllBrokers } from "../../../../services/Broker/useGetAllBrokers";
import type { interfaceBrokerAllDaum } from "../../../../types/response/broker/interfaceBrokerAll";
import { isStringArray } from "../../../../util";
import {
  BrokerIcon,
  DeleteIcon,
  EditIcon,
  SearchIcon,
  ViewIcon,
} from "../../drawerIcons";

function Broker() {
  const { t } = useTranslation();
  const { getAllBrokers, loading, result, error } = useGetAllBrokers();
  const [searchQuery, setSearchQuery] = useState("");
  const trimmedQuery = searchQuery.trim();

  useEffect(() => {
    getAllBrokers();
  }, [getAllBrokers]);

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

  const visibleBrokers = useMemo(() => {
    if (!trimmedQuery) return result?.data ?? [];
    const lowered = trimmedQuery.toLowerCase();
    return result?.data?.filter(
      (broker) =>
        broker.name?.toLowerCase().includes(lowered) ||
        broker.fullname?.toLowerCase().includes(lowered) ||
        broker.support_email?.toLowerCase().includes(lowered) ||
        String(broker.id).includes(lowered)
    );
  }, [result, trimmedQuery]);

  const handleAction = (actionLabel: string, broker: interfaceBrokerAllDaum) => {
    toast.info(
      t("dashboard_coming_soon_toast", {
        feature: `${actionLabel} ${broker.name}`,
      })
    );
  };

  return (
    <div className="dashboard-manage-tab-content">
      <div className="dashboard-manage-tab-header">
        <div className="dashboard-section-heading">
          <h3>{t("manage_broker_title")}</h3>
          <p>{t("manage_broker_subtitle")}</p>
        </div>
        <div className="dashboard-manage-header-actions">
          <AppButton
            variant="outlined"
            className="dashboard-btn-outlined"
            disabled={loading}
            onClick={getAllBrokers}
          >
            {t("manage_broker_refresh_button")}
          </AppButton>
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
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="dashboard-empty-cell">
                  <div
                    className="dashboard-loading-state"
                    role="status"
                    aria-live="polite"
                  >
                    <CircularProgress size={32} />
                    <p>{t("manage_broker_loading")}</p>
                  </div>
                </TableCell>
              </TableRow>
            ) :visibleBrokers && visibleBrokers.length > 0 ? (
              visibleBrokers.map((broker) => (
                <TableRow key={broker.id} hover>
                  <TableCell>{broker.id}</TableCell>
                  <TableCell>{broker.name}</TableCell>
                  <TableCell>{broker.fullname}</TableCell>
                  <TableCell>{broker.support_email}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={
                        broker.active
                          ? t("dashboard_status_active")
                          : t("dashboard_status_inactive")
                      }
                      color={broker.active ? "success" : "default"}
                      variant="outlined"
                      className="dashboard-status-chip"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <div className="dashboard-table-actions">
                      <Tooltip title={t("manage_action_view")}>
                        <IconButton
                          size="small"
                          className="dashboard-action-btn is-view"
                          aria-label={`${t("manage_action_view")} ${broker.name}`}
                          onClick={() =>
                            handleAction(t("manage_action_view"), broker)
                          }
                        >
                          <ViewIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={t("manage_action_edit")}>
                        <IconButton
                          size="small"
                          className="dashboard-action-btn is-edit"
                          aria-label={`${t("manage_action_edit")} ${broker.name}`}
                          onClick={() =>
                            handleAction(t("manage_action_edit"), broker)
                          }
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={t("manage_action_delete")}>
                        <IconButton
                          size="small"
                          className="dashboard-action-btn is-delete"
                          aria-label={`${t("manage_action_delete")} ${broker.name}`}
                          onClick={() =>
                            handleAction(t("manage_action_delete"), broker)
                          }
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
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
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
}

export default Broker;
