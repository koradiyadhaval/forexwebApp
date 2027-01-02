import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Box, CircularProgress, InputAdornment } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { DeleteInstrumentDialog } from "../../../../component/Dialog/DeleteInstrumentDialog";
import { AppButton } from "../../../../component/core/AppButton";
import {
  AppTableView,
  type Action,
  type Column,
} from "../../../../component/core/AppTableView";
import { AppTextField } from "../../../../component/core/AppTextField";
import { useGetAllBrokers } from "../../../../services/Broker/useGetAllBrokers";
import { useGetInstruments } from "../../../../services/Instrument/useGetInstruments";
import { useAppSelector } from "../../../../store";
import type { InterfaceFetchInstrumentDatum } from "../../../../types/response/instruments/interfaceFetchInstrument";
import { isStringArray } from "../../../../util";
import {
  DeleteIcon,
  EditIcon,
  InstrumentIcon,
  SearchIcon,
} from "../../drawerIcons";

function Instrument() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    getAllInstruments,
    instrumentsfetchLoading,
    getinstrumentsResult,
    getinstrumentsError,
    setInstrumentsFetchAllError,
  } = useGetInstruments();
  const { getAllBrokers, getAllBrokerError } = useGetAllBrokers();

  const brokers = useAppSelector(
    (state) => state.CommonDataStore.dataBroker ?? []
  );

  const [dismissedErrorKey, setDismissedErrorKey] = useState("");
  const [instrumentToDelete, setInstrumentToDelete] =
    useState<InterfaceFetchInstrumentDatum | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const trimmedQuery = searchQuery.trim();

  const extractErrorMessages = useCallback(
    (rawError: unknown, fallbackMessage?: string): string[] => {
      if (typeof rawError === "string") {
        const trimmed = rawError.trim();
        if (trimmed) {
          return [
            trimmed === "error_something_wrong"
              ? t("error_something_wrong")
              : trimmed,
          ];
        }
      }

      if (Array.isArray(rawError) && isStringArray(rawError)) {
        const cleaned = rawError
          .map((item) => item.trim())
          .filter(Boolean)
          .map((item) =>
            item === "error_something_wrong" ? t("error_something_wrong") : item
          );
        if (cleaned.length > 0) {
          return cleaned;
        }
      }

      if (fallbackMessage && fallbackMessage.trim()) {
        return [fallbackMessage.trim()];
      }

      return [t("error_something_wrong")];
    },
    [t]
  );

  useEffect(() => {
    getAllInstruments();
    getAllBrokers();
  }, [getAllInstruments, getAllBrokers]);

  const brokerNameMap = useMemo(() => {
    const map = new Map<number, string>();
    brokers.forEach((broker) => {
      if (broker?.id !== undefined && broker?.name) {
        map.set(broker.id, broker.name);
      }
    });
    return map;
  }, [brokers]);

  const getBrokerName = useCallback(
    (brokerId: number | null | undefined): string => {
      if (brokerId === null || brokerId === undefined) return "-";
      return brokerNameMap.get(brokerId) ?? String(brokerId);
    },
    [brokerNameMap]
  );

  const isFetchSuccess = Boolean(
    getinstrumentsResult &&
      !Array.isArray(getinstrumentsResult) &&
      getinstrumentsResult.status &&
      getinstrumentsResult.code === 200
  );

  const instruments = useMemo<InterfaceFetchInstrumentDatum[]>(() => {
    if (Array.isArray(getinstrumentsResult)) {
      return getinstrumentsResult;
    }
    if (isFetchSuccess && Array.isArray(getinstrumentsResult?.data)) {
      return getinstrumentsResult.data;
    }
    return [];
  }, [getinstrumentsResult, isFetchSuccess]);

  const fetchErrors = useMemo<string[]>(() => {
    if (getinstrumentsError) {
      return extractErrorMessages(getinstrumentsError);
    }

    if (
      getinstrumentsResult &&
      !Array.isArray(getinstrumentsResult) &&
      !isFetchSuccess
    ) {
      return extractErrorMessages(
        getinstrumentsResult.error,
        getinstrumentsResult.message
      );
    }

    return [];
  }, [
    getinstrumentsError,
    getinstrumentsResult,
    isFetchSuccess,
    extractErrorMessages,
  ]);

  const errorKey = fetchErrors.join("||");
  const showErrorAlert = fetchErrors.length > 0 && dismissedErrorKey !== errorKey;

  useEffect(() => {
    if (fetchErrors.length === 0) return;
    fetchErrors.forEach((msg) => {
      toast.error(msg, { toastId: msg });
    });
  }, [fetchErrors]);

  useEffect(() => {
    if (!getAllBrokerError) return;
    const messages = extractErrorMessages(getAllBrokerError);
    messages.forEach((msg) => {
      toast.error(msg, { toastId: msg });
    });
  }, [getAllBrokerError, extractErrorMessages]);

  useEffect(() => {
    if (!isFetchSuccess || !getinstrumentsResult?.message) return;
    toast.success(getinstrumentsResult.message, {
      toastId: getinstrumentsResult.message,
    });
  }, [isFetchSuccess, getinstrumentsResult]);

  const visibleInstruments = useMemo(() => {
    if (!trimmedQuery) return instruments;
    const lowered = trimmedQuery.toLowerCase();
    return instruments.filter(
      (item) =>
        item.instrument?.toLowerCase().includes(lowered) ||
        item.Masterscript?.name?.toLowerCase().includes(lowered) ||
        item.SegmentMaster?.name?.toLowerCase().includes(lowered) ||
        item.ExchangeMaster?.name?.toLowerCase().includes(lowered) ||
        getBrokerName(item.Broker).toLowerCase().includes(lowered) ||
        String(item.id).includes(lowered) ||
        String(item.Broker ?? "").includes(lowered) ||
        String(item.masterscriptid ?? "").includes(lowered) ||
        String(item.segmentid ?? "").includes(lowered) ||
        String(item.exchangeid ?? "").includes(lowered)
    );
  }, [instruments, trimmedQuery, getBrokerName]);

  const handleRefresh = useCallback(() => {
    setDismissedErrorKey("");
    setInstrumentsFetchAllError(null);
    getAllInstruments();
    getAllBrokers();
  }, [getAllInstruments, getAllBrokers, setInstrumentsFetchAllError]);

  const handleAddInstrument = useCallback(() => {
    navigate("/home/master-script/instrument/add");
  }, [navigate]);

  const handleEditInstrument = useCallback(
    (row: InterfaceFetchInstrumentDatum) => {
      toast.info(
        t("instrument_edit_coming_soon", {
          name: row.instrument,
        })
      );
    },
    [t]
  );

  const handleOpenDeleteDialog = useCallback(
    (row: InterfaceFetchInstrumentDatum) => {
      setInstrumentToDelete(row);
    },
    []
  );

  const handleCloseDeleteDialog = useCallback(() => {
    setInstrumentToDelete(null);
  }, []);

  const handleDeleteInstrumentSuccess = useCallback(() => {
    setInstrumentToDelete(null);
    getAllInstruments();
  }, [getAllInstruments]);

  const columns: Column[] = useMemo(
    () => [
      {
        field: "id",
        header: t("instrument_col_id"),
        sortable: true,
        width: 80,
      },
      {
        field: "instrument",
        header: t("instrument_col_instrument"),
        sortable: true,
        ellipsis: true,
        render: (row: InterfaceFetchInstrumentDatum) => row.instrument || "-",
      },
      {
        field: "Masterscript",
        header: t("instrument_col_master_script"),
        sortable: true,
        sortValue: (row: InterfaceFetchInstrumentDatum) =>
          row.Masterscript?.name ?? "",
        render: (row: InterfaceFetchInstrumentDatum) =>
          row.Masterscript?.name ??
          (row.masterscriptid ? String(row.masterscriptid) : "-"),
      },
      {
        field: "SegmentMaster",
        header: t("instrument_col_segment"),
        sortable: true,
        sortValue: (row: InterfaceFetchInstrumentDatum) =>
          row.SegmentMaster?.name ?? "",
        render: (row: InterfaceFetchInstrumentDatum) =>
          row.SegmentMaster?.name ??
          (row.segmentid ? String(row.segmentid) : "-"),
      },
      {
        field: "ExchangeMaster",
        header: t("instrument_col_exchange"),
        sortable: true,
        sortValue: (row: InterfaceFetchInstrumentDatum) =>
          row.ExchangeMaster?.name ?? "",
        render: (row: InterfaceFetchInstrumentDatum) =>
          row.ExchangeMaster?.name ??
          (row.exchangeid ? String(row.exchangeid) : "-"),
      },
      {
        field: "Broker",
        header: t("instrument_col_broker"),
        sortable: true,
        sortValue: (row: InterfaceFetchInstrumentDatum) =>
          row.Broker !== null && row.Broker !== undefined
            ? getBrokerName(row.Broker)
            : "",
        render: (row: InterfaceFetchInstrumentDatum) =>
          getBrokerName(row.Broker),
      },
    ],
    [t, getBrokerName]
  );

  const actions: Action[] = useMemo(
    () => [
      {
        icon: <EditIcon fontSize="small" />,
        label: t("manage_action_edit"),
        color: "success",
        onClick: handleEditInstrument,
      },
      {
        icon: <DeleteIcon fontSize="small" />,
        label: t("manage_action_delete"),
        color: "error",
        onClick: handleOpenDeleteDialog,
      },
    ],
    [handleEditInstrument, handleOpenDeleteDialog, t]
  );

  const emptyContent = instrumentsfetchLoading ? (
    <div className="dashboard-loading-state" role="status" aria-live="polite">
      <CircularProgress size={32} />
      <p>{t("instrument_loading")}</p>
    </div>
  ) : (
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
  );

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
          disabled={instrumentsfetchLoading}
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
          disabled={!trimmedQuery || instrumentsfetchLoading}
          onClick={() => setSearchQuery("")}
        >
          {t("instrument_clear_button")}
        </AppButton>
        <AppButton
          variant="outlined"
          className="dashboard-btn-outlined"
          disabled={instrumentsfetchLoading}
          onClick={handleRefresh}
        >
          {t("instrument_refresh_button")}
        </AppButton>
        <AppButton
          variant="contained"
          className="dashboard-btn-primary"
          onClick={handleAddInstrument}
        >
          {t("instrument_add_button")}
        </AppButton>
      </div>

      {showErrorAlert && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => setDismissedErrorKey(errorKey)}
          action={
            <AppButton
              type="button"
              size="small"
              color="inherit"
              disabled={instrumentsfetchLoading}
              onClick={handleRefresh}
            >
              {t("instrument_retry_button")}
            </AppButton>
          }
        >
          {fetchErrors.length === 1 ? (
            fetchErrors[0]
          ) : (
            <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
              {fetchErrors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </Box>
          )}
        </Alert>
      )}

      <AppTableView
        aria-label={t("instrument_title")}
        columns={columns}
        data={visibleInstruments}
        showToolbar={false}
        showPagination={false}
        showActions={true}
        actionsAlign="right"
        actions={actions}
        sortable={true}
        stickyHeader={true}
        loading={instrumentsfetchLoading}
        emptyContent={emptyContent}
        sx={{
          flex: 1,
          minHeight: 0,
        }}
        tableContainerSx={{
          borderColor: "rgba(23, 32, 38, 0.1)",
          overflow: "auto",
          maxHeight: {
            xs: "60vh",
            sm: "calc(100vh - 272px)",
            xl: "calc(100vh - 292px)",
          },
        }}
        className="dashboard-master-script-table"
      />

      <DeleteInstrumentDialog
        open={Boolean(instrumentToDelete)}
        instrument={instrumentToDelete}
        onClose={handleCloseDeleteDialog}
        onSuccess={handleDeleteInstrumentSuccess}
      />
    </div>
  );
}

export default Instrument;
