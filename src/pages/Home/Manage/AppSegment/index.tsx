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
import { AddSegmentDialog } from "../../../../component/Dialog/AddSegmentDialog";
import { DeleteSegmentDialog } from "../../../../component/Dialog/DeleteSegmentDialog";
import { EditSegmentDialog } from "../../../../component/Dialog/EditSegmentDialog";
import { AppButton } from "../../../../component/core/AppButton";
import { AppTextField } from "../../../../component/core/AppTextField";
import { useGetAllSegment } from "../../../../services/Segment/useGetAllSegment";
import type { InterfaceFetchAllSegmentDatum } from "../../../../types/response/Segment/interfaceFetchAllSegment";
import { isStringArray } from "../../../../util";
import {
  DeleteIcon,
  EditIcon,
  SearchIcon,
  SegmentIcon,
} from "../../drawerIcons";

function AppSegment() {
  const { t } = useTranslation();
  const {
    getAllSegment,
    segmentfetchLoading,
    getsegmentResult,
    getsegmentError,
    setSegmentFetchAllError,
  } = useGetAllSegment();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingSegment, setEditingSegment] =
    useState<InterfaceFetchAllSegmentDatum | null>(null);
  const [segmentToDelete, setSegmentToDelete] =
    useState<InterfaceFetchAllSegmentDatum | null>(null);
  const trimmedQuery = searchQuery.trim();

  useEffect(() => {
    getAllSegment();
  }, [getAllSegment]);

  useEffect(() => {
    if (!getsegmentError) return;

    if (Array.isArray(getsegmentError) && isStringArray(getsegmentError)) {
      getsegmentError.forEach((err) => {
        toast.error(err, { toastId: err });
      });
    } else if (typeof getsegmentError === "string") {
      const message =
        getsegmentError === "error_something_wrong"
          ? t("error_something_wrong")
          : getsegmentError;
      toast.error(message, { toastId: message });
    } else {
      const fallback = t("error_something_wrong");
      toast.error(fallback, { toastId: fallback });
    }
    setSegmentFetchAllError(null);
  }, [getsegmentError, setSegmentFetchAllError, t]);

  useEffect(() => {
    if (!getsegmentResult || Array.isArray(getsegmentResult)) return;

    if (!getsegmentResult.status || getsegmentResult.code !== 200) {
      if (
        getsegmentResult.error &&
        isStringArray(getsegmentResult.error) &&
        getsegmentResult.error.length > 0
      ) {
        getsegmentResult.error.forEach((err) => {
          toast.error(err, { toastId: err });
        });
      } else if (
        typeof getsegmentResult.error === "string" &&
        getsegmentResult.error
      ) {
        toast.error(getsegmentResult.error, {
          toastId: getsegmentResult.error,
        });
      } else if (getsegmentResult.message) {
        toast.error(getsegmentResult.message, {
          toastId: getsegmentResult.message,
        });
      } else {
        const fallback = t("error_something_wrong");
        toast.error(fallback, { toastId: fallback });
      }
    } else if (
      getsegmentResult.status &&
      getsegmentResult.code === 200 &&
      getsegmentResult.message
    ) {
      toast.success(getsegmentResult.message, {
        toastId: getsegmentResult.message,
      });
    }
  }, [getsegmentResult, t]);

  const segments: InterfaceFetchAllSegmentDatum[] = useMemo(() => {
    if (Array.isArray(getsegmentResult)) {
      return getsegmentResult;
    }
    if (
      getsegmentResult &&
      getsegmentResult.status &&
      Array.isArray(getsegmentResult.data)
    ) {
      return getsegmentResult.data;
    }
    return [];
  }, [getsegmentResult]);

  const visibleSegments = useMemo(() => {
    if (!trimmedQuery) return segments;
    const lowered = trimmedQuery.toLowerCase();
    return segments.filter(
      (segment) =>
        segment.name?.toLowerCase().includes(lowered) ||
        String(segment.id).includes(lowered)
    );
  }, [segments, trimmedQuery]);

  const handleRefresh = () => {
    getAllSegment();
  };

  const handleOpenAddDialog = () => {
    setIsAddDialogOpen(true);
  };

  const handleCloseAddDialog = () => {
    setIsAddDialogOpen(false);
  };

  const handleAddSegmentSuccess = () => {
    setIsAddDialogOpen(false);
    getAllSegment();
  };

  const handleOpenEditDialog = (segment: InterfaceFetchAllSegmentDatum) => {
    setEditingSegment(segment);
  };

  const handleCloseEditDialog = () => {
    setEditingSegment(null);
  };

  const handleEditSegmentSuccess = () => {
    setEditingSegment(null);
    getAllSegment();
  };

  const handleOpenDeleteDialog = (segment: InterfaceFetchAllSegmentDatum) => {
    setSegmentToDelete(segment);
  };

  const handleCloseDeleteDialog = () => {
    setSegmentToDelete(null);
  };

  const handleDeleteSegmentSuccess = () => {
    setSegmentToDelete(null);
    getAllSegment();
  };

  return (
    <div className="dashboard-manage-tab-content">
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
          disabled={segmentfetchLoading}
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
          disabled={!trimmedQuery || segmentfetchLoading}
          onClick={() => setSearchQuery("")}
        >
          {t("manage_clear_button")}
        </AppButton>
        <AppButton
          variant="outlined"
          className="dashboard-btn-outlined"
          disabled={segmentfetchLoading}
          onClick={handleRefresh}
        >
          {t("manage_segment_refresh_button")}
        </AppButton>
        <AppButton
          variant="contained"
          className="dashboard-btn-primary"
          onClick={handleOpenAddDialog}
        >
          {t("manage_segment_add_button")}
        </AppButton>
      </div>

      <TableContainer className="dashboard-table-wrap">
        <Table aria-label={t("manage_segment_title")}>
          <TableHead>
            <TableRow>
              <TableCell>{t("manage_segment_col_id")}</TableCell>
              <TableCell>{t("manage_segment_col_name")}</TableCell>
              <TableCell>{t("manage_segment_col_status")}</TableCell>
              <TableCell align="right">{t("manage_col_actions")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {segmentfetchLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="dashboard-empty-cell">
                  <div
                    className="dashboard-loading-state"
                    role="status"
                    aria-live="polite"
                  >
                    <CircularProgress size={32} />
                    <p>{t("manage_segment_loading")}</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : visibleSegments.length > 0 ? (
              visibleSegments.map((segment) => (
                <TableRow key={segment.id} hover>
                  <TableCell>{segment.id}</TableCell>
                  <TableCell>{segment.name}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={
                        segment.active
                          ? t("dashboard_status_active")
                          : t("dashboard_status_inactive")
                      }
                      color={segment.active ? "success" : "default"}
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
                          aria-label={`${t("manage_action_edit")} ${segment.name}`}
                          onClick={() => handleOpenEditDialog(segment)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={t("manage_action_delete")}>
                        <IconButton
                          size="small"
                          className="dashboard-action-btn is-delete"
                          aria-label={`${t("manage_action_delete")} ${segment.name}`}
                          onClick={() => handleOpenDeleteDialog(segment)}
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
                <TableCell colSpan={4} className="dashboard-empty-cell">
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
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <AddSegmentDialog
        open={isAddDialogOpen}
        onClose={handleCloseAddDialog}
        onSuccess={handleAddSegmentSuccess}
      />

      <EditSegmentDialog
        open={Boolean(editingSegment)}
        segment={editingSegment}
        onClose={handleCloseEditDialog}
        onSuccess={handleEditSegmentSuccess}
      />

      <DeleteSegmentDialog
        open={Boolean(segmentToDelete)}
        segment={segmentToDelete}
        onClose={handleCloseDeleteDialog}
        onSuccess={handleDeleteSegmentSuccess}
      />
    </div>
  );
}

export default AppSegment;
