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
import { AddExchangeDialog } from "../../../../component/core/AddExchangeDialog";
import { DeleteExchangeDialog } from "../../../../component/core/DeleteExchangeDialog";
import { AppButton } from "../../../../component/core/AppButton";
import { AppTextField } from "../../../../component/core/AppTextField";
import { useGetAllExchange } from "../../../../services/Exchange/useGetAllExchange";
import type { interfaceGetAllExchangeDaum } from "../../../../types/response/exchange/interfaceGetAllExchange";
import { isStringArray } from "../../../../util";
import {
  DeleteIcon,
  EditIcon,
  ExchangeIcon,
  SearchIcon,
  ViewIcon,
} from "../../drawerIcons";

function Exchange() {
  const { t } = useTranslation();
  const {
    getAlExchange,
    ExchnageLoadingGe,
    ExchangeAllGetresult,
    ExchnageGetError,
    setExchangeGetError,
  } = useGetAllExchange();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [exchangeToDelete, setExchangeToDelete] =
    useState<interfaceGetAllExchangeDaum | null>(null);
  const trimmedQuery = searchQuery.trim();

  useEffect(() => {
    getAlExchange();
  }, [getAlExchange]);

  useEffect(() => {
    if (!ExchnageGetError) return;

    if (Array.isArray(ExchnageGetError) && isStringArray(ExchnageGetError)) {
      ExchnageGetError.forEach((err) => {
        toast.error(err, { toastId: err });
      });
    } else if (typeof ExchnageGetError === "string") {
      const message =
        ExchnageGetError === "error_something_wrong"
          ? t("error_something_wrong")
          : ExchnageGetError;
      toast.error(message, { toastId: message });
    } else {
      const fallback = t("error_something_wrong");
      toast.error(fallback, { toastId: fallback });
    }
    setExchangeGetError(null);
  }, [ExchnageGetError, setExchangeGetError, t]);

  useEffect(() => {
    if (!ExchangeAllGetresult || Array.isArray(ExchangeAllGetresult)) return;

    if (!ExchangeAllGetresult.status || ExchangeAllGetresult.code !== 200) {
      if (
        ExchangeAllGetresult.error &&
        isStringArray(ExchangeAllGetresult.error) &&
        ExchangeAllGetresult.error.length > 0
      ) {
        ExchangeAllGetresult.error.forEach((err) => {
          toast.error(err, { toastId: err });
        });
      } else if (
        typeof ExchangeAllGetresult.error === "string" &&
        ExchangeAllGetresult.error
      ) {
        toast.error(ExchangeAllGetresult.error, {
          toastId: ExchangeAllGetresult.error,
        });
      } else if (ExchangeAllGetresult.message) {
        toast.error(ExchangeAllGetresult.message, {
          toastId: ExchangeAllGetresult.message,
        });
      } else {
        const fallback = t("error_something_wrong");
        toast.error(fallback, { toastId: fallback });
      }
    } else if (
      ExchangeAllGetresult.status &&
      ExchangeAllGetresult.code === 200 &&
      ExchangeAllGetresult.message
    ) {
      toast.success(ExchangeAllGetresult.message, {
        toastId: ExchangeAllGetresult.message,
      });
    }
  }, [ExchangeAllGetresult, t]);

  const exchanges: interfaceGetAllExchangeDaum[] = useMemo(() => {
    if (Array.isArray(ExchangeAllGetresult)) {
      return ExchangeAllGetresult;
    }
    if (
      ExchangeAllGetresult &&
      ExchangeAllGetresult.status &&
      Array.isArray(ExchangeAllGetresult.data)
    ) {
      return ExchangeAllGetresult.data;
    }
    return [];
  }, [ExchangeAllGetresult]);

  const visibleExchanges = useMemo(() => {
    if (!trimmedQuery) return exchanges;
    const lowered = trimmedQuery.toLowerCase();
    return exchanges.filter(
      (exchange) =>
        exchange.name?.toLowerCase().includes(lowered) ||
        exchange.Country?.name?.toLowerCase().includes(lowered) ||
        String(exchange.country).includes(lowered) ||
        String(exchange.id).includes(lowered)
    );
  }, [exchanges, trimmedQuery]);

  const handleRefresh = () => {
    getAlExchange();
  };

  const handleOpenAddDialog = () => {
    setIsAddDialogOpen(true);
  };

  const handleCloseAddDialog = () => {
    setIsAddDialogOpen(false);
  };

  const handleAddExchangeSuccess = () => {
    setIsAddDialogOpen(false);
    getAlExchange();
  };

  const handleOpenDeleteDialog = (exchange: interfaceGetAllExchangeDaum) => {
    setExchangeToDelete(exchange);
  };

  const handleCloseDeleteDialog = () => {
    setExchangeToDelete(null);
  };

  const handleDeleteExchangeSuccess = () => {
    setExchangeToDelete(null);
    getAlExchange();
  };

  const handleAction = (
    actionLabel: string,
    exchange: interfaceGetAllExchangeDaum
  ) => {
    toast.info(
      t("dashboard_coming_soon_toast", {
        feature: `${actionLabel} ${exchange.name}`,
      })
    );
  };

  return (
    <div className="dashboard-manage-tab-content">
      <div className="dashboard-toolbar-controls">
        <AppTextField
          fullWidth
          size="small"
          id="manage-exchange-search"
          name="manage-exchange-search"
          label={t("manage_exchange_search_label")}
          placeholder={t("manage_exchange_search_placeholder")}
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          disabled={ExchnageLoadingGe}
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
          disabled={!trimmedQuery || ExchnageLoadingGe}
          onClick={() => setSearchQuery("")}
        >
          {t("manage_clear_button")}
        </AppButton>
        <AppButton
          variant="outlined"
          className="dashboard-btn-outlined"
          disabled={ExchnageLoadingGe}
          onClick={handleRefresh}
        >
          {t("manage_exchange_refresh_button")}
        </AppButton>
        <AppButton
          variant="contained"
          className="dashboard-btn-primary"
          onClick={handleOpenAddDialog}
        >
          {t("manage_exchange_add_button")}
        </AppButton>
      </div>

      <TableContainer className="dashboard-table-wrap">
        <Table aria-label={t("manage_exchange_title")}>
          <TableHead>
            <TableRow>
              <TableCell>{t("manage_exchange_col_id")}</TableCell>
              <TableCell>{t("manage_exchange_col_name")}</TableCell>
              <TableCell>{t("manage_exchange_col_country")}</TableCell>
              <TableCell>{t("manage_exchange_col_status")}</TableCell>
              <TableCell align="right">{t("manage_col_actions")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ExchnageLoadingGe ? (
              <TableRow>
                <TableCell colSpan={5} className="dashboard-empty-cell">
                  <div
                    className="dashboard-loading-state"
                    role="status"
                    aria-live="polite"
                  >
                    <CircularProgress size={32} />
                    <p>{t("manage_exchange_loading")}</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : visibleExchanges.length > 0 ? (
              visibleExchanges.map((exchange) => (
                <TableRow key={exchange.id} hover>
                  <TableCell>{exchange.id}</TableCell>
                  <TableCell>{exchange.name}</TableCell>
                  <TableCell>
                    {exchange.Country?.name ??
                      (exchange.country ? String(exchange.country) : "-")}
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={
                        exchange.active
                          ? t("dashboard_status_active")
                          : t("dashboard_status_inactive")
                      }
                      color={exchange.active ? "success" : "default"}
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
                          aria-label={`${t("manage_action_view")} ${exchange.name}`}
                          onClick={() =>
                            handleAction(t("manage_action_view"), exchange)
                          }
                        >
                          <ViewIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={t("manage_action_edit")}>
                        <IconButton
                          size="small"
                          className="dashboard-action-btn is-edit"
                          aria-label={`${t("manage_action_edit")} ${exchange.name}`}
                          onClick={() =>
                            handleAction(t("manage_action_edit"), exchange)
                          }
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={t("manage_action_delete")}>
                        <IconButton
                          size="small"
                          className="dashboard-action-btn is-delete"
                          aria-label={`${t("manage_action_delete")} ${exchange.name}`}
                          onClick={() => handleOpenDeleteDialog(exchange)}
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
                <TableCell colSpan={5} className="dashboard-empty-cell">
                  <div className="dashboard-empty-state">
                    <div className="dashboard-empty-icon" aria-hidden="true">
                      <ExchangeIcon fontSize="medium" />
                    </div>
                    <h3>{t("manage_exchange_empty_title")}</h3>
                    <p>
                      {trimmedQuery
                        ? t("manage_exchange_empty_filtered", {
                            query: trimmedQuery,
                          })
                        : t("manage_exchange_empty_desc")}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <AddExchangeDialog
        open={isAddDialogOpen}
        onClose={handleCloseAddDialog}
        onSuccess={handleAddExchangeSuccess}
      />

      <DeleteExchangeDialog
        open={Boolean(exchangeToDelete)}
        exchange={exchangeToDelete}
        onClose={handleCloseDeleteDialog}
        onSuccess={handleDeleteExchangeSuccess}
      />
    </div>
  );
}

export default Exchange;
