import { useCallback, useEffect, useMemo, useState } from "react";
import { Chip, CircularProgress, InputAdornment } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { DeleteMasterScriptDialog } from "../../../../component/Dialog/DeleteMasterScriptDialog";
import { AppButton } from "../../../../component/core/AppButton";
import {
  AppTableView,
  type Action,
  type Column,
} from "../../../../component/core/AppTableView";
import { AppTextField } from "../../../../component/core/AppTextField";
import { useGetAllMasterscript } from "../../../../services/Masterscript/useGetAllMasterscript";
import { useAppSelector } from "../../../../store";
import { setDataMasterScript } from "../../../../store/features/MasterscriptSlice";
import type { InterfaceMasterScriptresponseDatum } from "../../../../types/response/Masterscript/interfaceMasterScriptresponse";
import { isStringArray } from "../../../../util";
import {
  DeleteIcon,
  EditIcon,
  MasterScriptIcon,
  SearchIcon,
} from "../../drawerIcons";

function parseNumericSortValue(
  value: string | number | null | undefined
): number | string | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? String(value) : parsed;
}

function formatUpdatedTime(value: string | null | undefined): string {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

function MasterScriptList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    getAllMasterscript,
    masterscriptfetchLoading,
    getmasterscriptResult,
    getmasterscriptError,
    setMasterscriptFetchAllError,
  } = useGetAllMasterscript();
  const [searchQuery, setSearchQuery] = useState("");
  const [masterScriptToDelete, setMasterScriptToDelete] =
    useState<InterfaceMasterScriptresponseDatum | null>(null);
  const trimmedQuery = searchQuery.trim();

  const dispatch = useDispatch();
  const stateMasterScripts = useAppSelector(
    (state) => state.MasterscriptSlice.dataMasterscript
  );

  useEffect(() => {
    getAllMasterscript();
  }, [getAllMasterscript]);

  useEffect(() => {
    if (!getmasterscriptError) return;

    if (
      Array.isArray(getmasterscriptError) &&
      isStringArray(getmasterscriptError)
    ) {
      getmasterscriptError.forEach((err) => {
        toast.error(err, { toastId: err });
      });
    } else if (typeof getmasterscriptError === "string") {
      const message =
        getmasterscriptError === "error_something_wrong"
          ? t("error_something_wrong")
          : getmasterscriptError;
      toast.error(message, { toastId: message });
    } else {
      const fallback = t("error_something_wrong");
      toast.error(fallback, { toastId: fallback });
    }
    setMasterscriptFetchAllError(null);
  }, [getmasterscriptError, setMasterscriptFetchAllError, t]);

  useEffect(() => {
    if (!getmasterscriptResult || Array.isArray(getmasterscriptResult)) {
      dispatch(setDataMasterScript([]));
      return;
    }

    if (!getmasterscriptResult.status || getmasterscriptResult.code !== 200) {
      dispatch(setDataMasterScript([]));
      if (
        getmasterscriptResult.error &&
        isStringArray(getmasterscriptResult.error) &&
        getmasterscriptResult.error.length > 0
      ) {
        getmasterscriptResult.error.forEach((err) => {
          toast.error(err, { toastId: err });
        });
      } else if (
        typeof getmasterscriptResult.error === "string" &&
        getmasterscriptResult.error
      ) {
        toast.error(getmasterscriptResult.error, {
          toastId: getmasterscriptResult.error,
        });
      } else if (getmasterscriptResult.message) {
        toast.error(getmasterscriptResult.message, {
          toastId: getmasterscriptResult.message,
        });
      } else {
        const fallback = t("error_something_wrong");
        toast.error(fallback, { toastId: fallback });
      }
    } else if (
      getmasterscriptResult.status &&
      getmasterscriptResult.code === 200 &&
      getmasterscriptResult.message
    ) {
      toast.success(getmasterscriptResult.message, {
        toastId: getmasterscriptResult.message,
      });
      dispatch(setDataMasterScript(getmasterscriptResult.data ?? []));
    }
  }, [getmasterscriptResult, dispatch, t]);

  const masterScripts = stateMasterScripts;

  const visibleMasterScripts = useMemo(() => {
    if (!trimmedQuery) return masterScripts;
    const lowered = trimmedQuery.toLowerCase();
    return masterScripts.filter(
      (script) =>
        script.name?.toLowerCase().includes(lowered) ||
        script.segmentMaster?.name?.toLowerCase().includes(lowered) ||
        script.exchangeMaster?.name?.toLowerCase().includes(lowered) ||
        script.countryTable?.name?.toLowerCase().includes(lowered) ||
        String(script.id).includes(lowered) ||
        String(script.lpt ?? "").toLowerCase().includes(lowered) ||
        String(script.ask ?? "").toLowerCase().includes(lowered) ||
        String(script.bid ?? "").toLowerCase().includes(lowered)
    );
  }, [masterScripts, trimmedQuery]);

  const handleRefresh = useCallback(() => {
    getAllMasterscript();
  }, [getAllMasterscript]);

  const handleAddScript = useCallback(() => {
    navigate("/home/master-script/insert");
  }, [navigate]);

  const handleEditScript = useCallback(
    (row: InterfaceMasterScriptresponseDatum) => {
      navigate(`/home/master-script/update/${row.id}`, {
        state: { masterScript: row },
      });
    },
    [navigate]
  );

  const handleOpenDeleteDialog = useCallback(
    (row: InterfaceMasterScriptresponseDatum) => {
      setMasterScriptToDelete(row);
    },
    []
  );

  const handleCloseDeleteDialog = useCallback(() => {
    setMasterScriptToDelete(null);
  }, []);

  const handleDeleteMasterScriptSuccess = useCallback(() => {
    setMasterScriptToDelete(null);
    getAllMasterscript();
  }, [getAllMasterscript]);

  const columns: Column[] = useMemo(
    () => [
      {
        field: "id",
        header: t("master_script_col_id"),
        sortable: true,
        width: 80,
      },
      {
        field: "name",
        header: t("master_script_col_name"),
        sortable: true,
        ellipsis: true,
      },
      {
        field: "segmentMaster",
        header: t("master_script_col_segment"),
        sortable: true,
        sortValue: (row: InterfaceMasterScriptresponseDatum) =>
          row.segmentMaster?.name ?? "",
        render: (row: InterfaceMasterScriptresponseDatum) =>
          row.segmentMaster?.name ?? (row.segment ? String(row.segment) : "-"),
      },
      {
        field: "exchangeMaster",
        header: t("master_script_col_exchange"),
        sortable: true,
        sortValue: (row: InterfaceMasterScriptresponseDatum) =>
          row.exchangeMaster?.name ?? "",
        render: (row: InterfaceMasterScriptresponseDatum) =>
          row.exchangeMaster?.name ??
          (row.exchange ? String(row.exchange) : "-"),
      },
      {
        field: "countryTable",
        header: t("master_script_col_country"),
        sortable: true,
        sortValue: (row: InterfaceMasterScriptresponseDatum) =>
          row.countryTable?.name ?? "",
        render: (row: InterfaceMasterScriptresponseDatum) =>
          row.countryTable?.name ?? (row.country ? String(row.country) : "-"),
      },
      {
        field: "lpt",
        header: t("master_script_col_lpt"),
        align: "right",
        sortable: true,
        sortValue: (row: InterfaceMasterScriptresponseDatum) =>
          parseNumericSortValue(row.lpt),
        render: (row: InterfaceMasterScriptresponseDatum) => row.lpt ?? "-",
      },
      {
        field: "ask",
        header: t("master_script_col_ask"),
        align: "right",
        sortable: true,
        sortValue: (row: InterfaceMasterScriptresponseDatum) =>
          parseNumericSortValue(row.ask),
        render: (row: InterfaceMasterScriptresponseDatum) => row.ask ?? "-",
      },
      {
        field: "bid",
        header: t("master_script_col_bid"),
        align: "right",
        sortable: true,
        sortValue: (row: InterfaceMasterScriptresponseDatum) =>
          parseNumericSortValue(row.bid),
        render: (row: InterfaceMasterScriptresponseDatum) => row.bid ?? "-",
      },
      {
        field: "allow_trade",
        header: t("master_script_col_allow_trade"),
        align: "center",
        sortable: true,
        sortValue: (row: InterfaceMasterScriptresponseDatum) =>
          Boolean(row.allow_trade),
        render: (row: InterfaceMasterScriptresponseDatum) => (
          <Chip
            size="small"
            label={
              row.allow_trade
                ? t("master_script_yes")
                : t("master_script_no")
            }
            color={row.allow_trade ? "success" : "default"}
            variant="outlined"
            className="dashboard-status-chip"
          />
        ),
      },
      {
        field: "active",
        header: t("master_script_col_status"),
        align: "center",
        sortable: true,
        sortValue: (row: InterfaceMasterScriptresponseDatum) =>
          Boolean(row.active),
        render: (row: InterfaceMasterScriptresponseDatum) => (
          <Chip
            size="small"
            label={
              row.active
                ? t("dashboard_status_active")
                : t("dashboard_status_inactive")
            }
            color={row.active ? "success" : "default"}
            variant="outlined"
            className="dashboard-status-chip"
          />
        ),
      },
      {
        field: "updatedTime",
        header: t("master_script_col_updated_time"),
        sortable: true,
        sortValue: (row: InterfaceMasterScriptresponseDatum) => {
          if (!row.updatedTime) return null;
          const time = new Date(row.updatedTime).getTime();
          return Number.isNaN(time) ? null : time;
        },
        render: (row: InterfaceMasterScriptresponseDatum) =>
          formatUpdatedTime(row.updatedTime),
      },
    ],
    [t]
  );

  const actions: Action[] = useMemo(
    () => [
      {
        icon: <EditIcon fontSize="small" />,
        label: t("manage_action_edit"),
        color: "success",
        onClick: handleEditScript,
      },
      {
        icon: <DeleteIcon fontSize="small" />,
        label: t("manage_action_delete"),
        color: "error",
        onClick: handleOpenDeleteDialog,
      },
    ],
    [handleEditScript, handleOpenDeleteDialog, t]
  );

  const emptyContent = masterscriptfetchLoading ? (
    <div className="dashboard-loading-state" role="status" aria-live="polite">
      <CircularProgress size={32} />
      <p>{t("master_script_loading")}</p>
    </div>
  ) : (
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
  );

  return (
    <div className="dashboard-master-script-tab-content">
      <div className="dashboard-toolbar-controls dashboard-master-script-toolbar">
        <AppTextField
          fullWidth
          size="small"
          id="master-script-search"
          name="master-script-search"
          label={t("master_script_search_label")}
          placeholder={t("master_script_search_placeholder")}
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          disabled={masterscriptfetchLoading}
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
          disabled={!trimmedQuery || masterscriptfetchLoading}
          onClick={() => setSearchQuery("")}
        >
          {t("master_script_clear_button")}
        </AppButton>
        <AppButton
          variant="outlined"
          className="dashboard-btn-outlined"
          disabled={masterscriptfetchLoading}
          onClick={handleRefresh}
        >
          {t("master_script_refresh_button")}
        </AppButton>
        <AppButton
          variant="contained"
          className="dashboard-btn-primary"
          onClick={handleAddScript}
        >
          {t("master_script_add_button")}
        </AppButton>
      </div>

      <AppTableView
        aria-label={t("master_script_title")}
        columns={columns}
        data={visibleMasterScripts}
        showToolbar={false}
        showPagination={false}
        showActions={true}
        actionsAlign="right"
        actions={actions}
        sortable={true}
        stickyHeader={true}
        loading={masterscriptfetchLoading}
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

      <DeleteMasterScriptDialog
        open={Boolean(masterScriptToDelete)}
        masterScript={masterScriptToDelete}
        onClose={handleCloseDeleteDialog}
        onSuccess={handleDeleteMasterScriptSuccess}
      />
    </div>
  );
}

export default MasterScriptList;
