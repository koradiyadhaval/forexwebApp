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
import { AddBrokerDialog } from "../../../../component/Dialog/AddBrokerDialog";
import { DeleteBrokerDialog } from "../../../../component/Dialog/DeleteBrokerDialog";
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
  const { getAllBrokers, loading, result, getAllBrokerError ,setMyBrokerError } = useGetAllBrokers();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [brokerToDelete, setBrokerToDelete] =
    useState<interfaceBrokerAllDaum | null>(null);
  const trimmedQuery = searchQuery.trim();

  useEffect(() => {
    getAllBrokers();
  }, [getAllBrokers]);

  useEffect(() => {
    if (!getAllBrokerError) return;

    if (Array.isArray(getAllBrokerError) && isStringArray(getAllBrokerError)) {
      getAllBrokerError.forEach((err) => {
        toast.error(err, { toastId: err });
      });
    } else if (typeof getAllBrokerError === "string") {
      const message =
        getAllBrokerError === "error_something_wrong" ? t("error_something_wrong") : getAllBrokerError;
      toast.error(message, { toastId: message });
    } else {
      const fallback = t("error_something_wrong");
      toast.error(fallback, { toastId: fallback });
    }
    setMyBrokerError(null)
  }, [getAllBrokerError, t]);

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

  const handleOpenAddDialog = () => {
    setIsAddDialogOpen(true);
  };

  const handleCloseAddDialog = () => {
    setIsAddDialogOpen(false);
  };

  const handleAddBrokerSuccess = () => {
    setIsAddDialogOpen(false);
    getAllBrokers();
  };

  const handleOpenDeleteDialog = (broker: interfaceBrokerAllDaum) => {
    setBrokerToDelete(broker);
  };

  const handleCloseDeleteDialog = () => {
    setBrokerToDelete(null);
  };

  const handleDeleteBrokerSuccess = () => {
    setBrokerToDelete(null);
    getAllBrokers();
  };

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
    }else if(result.status && result.code === 200 && result.message){
      toast.success(result.message, { toastId: result.message +new Date().getTime() });
    }
  }, [result, t]);

  return (
    <div className="dashboard-manage-tab-content">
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
          onClick={handleOpenAddDialog}
        >
          {t("manage_broker_add_button")}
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
                          onClick={() => handleOpenDeleteDialog(broker)}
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

      <AddBrokerDialog
        open={isAddDialogOpen}
        onClose={handleCloseAddDialog}
        onSuccess={handleAddBrokerSuccess}
      />

      <DeleteBrokerDialog
        open={Boolean(brokerToDelete)}
        broker={brokerToDelete}
        onClose={handleCloseDeleteDialog}
        onSuccess={handleDeleteBrokerSuccess}
      />
    </div>
  );
}

export default Broker;
