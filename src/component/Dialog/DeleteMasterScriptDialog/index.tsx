import {
  Alert,
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
} from "@mui/material";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { AppButton } from "../../core/AppButton";
import { useDeleteMasterscript } from "../../../services/Masterscript/useDeleteMasterscript";
import type { InterfaceMasterScriptresponseDatum } from "../../../types/response/Masterscript/interfaceMasterScriptresponse";
import { isStringArray } from "../../../util";
import { CloseIcon } from "../../../pages/Home/drawerIcons";

export interface DeleteMasterScriptDialogProps {
  open: boolean;
  masterScript: InterfaceMasterScriptresponseDatum | null;
  onClose: () => void;
  onSuccess: (deleted: InterfaceMasterScriptresponseDatum) => void;
}

export function DeleteMasterScriptDialog({
  open,
  masterScript,
  onClose,
  onSuccess,
}: DeleteMasterScriptDialogProps) {
  const { t } = useTranslation();
  const {
    onDeleteSegment,
    SegmentLoadingDelete,
    SegmentDeleteresult,
    setSegmentDeleteResult,
    SegmentDeleteError,
    setSegmentDeleteError,
  } = useDeleteMasterscript();

  const lastDeletedRef = useRef<InterfaceMasterScriptresponseDatum | null>(
    null
  );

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

  const isDeleteSuccess = Boolean(
    SegmentDeleteresult &&
      SegmentDeleteresult.status &&
      (SegmentDeleteresult.code === 200 ||
        SegmentDeleteresult.code === 201 ||
        SegmentDeleteresult.code === 204)
  );

  const deleteErrors = useMemo<string[]>(() => {
    if (SegmentDeleteError) {
      return extractErrorMessages(SegmentDeleteError);
    }

    if (SegmentDeleteresult && !isDeleteSuccess) {
      return extractErrorMessages(
        SegmentDeleteresult.error,
        SegmentDeleteresult.message
      );
    }

    return [];
  }, [
    SegmentDeleteError,
    SegmentDeleteresult,
    isDeleteSuccess,
    extractErrorMessages,
  ]);

  useEffect(() => {
    if (!open || deleteErrors.length === 0) return;
    deleteErrors.forEach((msg) => {
      toast.error(msg, { toastId: msg });
    });
  }, [open, deleteErrors]);

  useEffect(() => {
    if (!SegmentDeleteresult || !isDeleteSuccess) return;

    const deletedRecord = lastDeletedRef.current ?? masterScript;
    const successMessage =
      SegmentDeleteresult.message?.trim() ||
      t("master_script_deleted_toast", {
        name: deletedRecord?.name ?? "",
      });

    toast.success(successMessage, { toastId: successMessage });
    setSegmentDeleteResult(null);
    setSegmentDeleteError(null);
    lastDeletedRef.current = null;

    if (deletedRecord) {
      onSuccess(deletedRecord);
    } else {
      onClose();
    }
  }, [
    SegmentDeleteresult,
    isDeleteSuccess,
    masterScript,
    onClose,
    onSuccess,
    setSegmentDeleteError,
    setSegmentDeleteResult,
    t,
  ]);

  const handleDismissErrors = () => {
    setSegmentDeleteError(null);
    setSegmentDeleteResult(null);
  };

  const handleClose = () => {
    if (SegmentLoadingDelete) return;
    lastDeletedRef.current = null;
    setSegmentDeleteError(null);
    setSegmentDeleteResult(null);
    onClose();
  };

  const handleConfirmDelete = () => {
    if (SegmentLoadingDelete) return;

    if (!masterScript || typeof masterScript.id !== "number") {
      const fallback = t("error_something_wrong");
      toast.error(fallback, { toastId: fallback });
      return;
    }

    lastDeletedRef.current = masterScript;
    onDeleteSegment({ id: masterScript.id });
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby="delete-master-script-dialog-title"
      aria-describedby="delete-master-script-dialog-description"
      fullWidth
      maxWidth="xs"
      className="dashboard-master-script-dialog"
    >
      <DialogTitle
        id="delete-master-script-dialog-title"
        className="dashboard-dialog-title-row"
      >
        <div className="dashboard-dialog-title-copy">
          <span>{t("master_script_delete_title")}</span>
          {masterScript ? (
            <small>
              {t("master_script_delete_subtitle", { id: masterScript.id })}
            </small>
          ) : null}
        </div>
        <IconButton
          size="small"
          disabled={SegmentLoadingDelete}
          onClick={handleClose}
          aria-label={t("master_script_delete_cancel_button")}
          className="dashboard-dialog-close-btn"
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers className="dashboard-dialog-form">
        {deleteErrors.length > 0 && (
          <Alert severity="error" onClose={handleDismissErrors}>
            {deleteErrors.length === 1 ? (
              deleteErrors[0]
            ) : (
              <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                {deleteErrors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </Box>
            )}
          </Alert>
        )}

        <DialogContentText id="delete-master-script-dialog-description">
          {t("master_script_delete_message", {
            name: masterScript?.name ?? "",
          })}
        </DialogContentText>
      </DialogContent>

      <DialogActions className="dashboard-dialog-actions">
        <AppButton
          type="button"
          variant="outlined"
          disabled={SegmentLoadingDelete}
          onClick={handleClose}
          className="dashboard-btn-outlined"
        >
          {t("master_script_delete_cancel_button")}
        </AppButton>
        <AppButton
          type="button"
          variant="contained"
          color="error"
          loading={SegmentLoadingDelete}
          disabled={SegmentLoadingDelete}
          onClick={handleConfirmDelete}
          className="dashboard-btn-danger"
        >
          {t("master_script_delete_confirm_button")}
        </AppButton>
      </DialogActions>
    </Dialog>
  );
}
