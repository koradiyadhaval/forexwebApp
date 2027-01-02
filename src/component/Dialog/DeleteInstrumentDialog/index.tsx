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
import { useDeleteInstrument } from "../../../services/Instrument/useDeleteInstrument";
import type { InterfaceFetchInstrumentDatum } from "../../../types/response/instruments/interfaceFetchInstrument";
import { isStringArray } from "../../../util";
import { CloseIcon } from "../../../pages/Home/drawerIcons";

export interface DeleteInstrumentDialogProps {
  open: boolean;
  instrument: InterfaceFetchInstrumentDatum | null;
  onClose: () => void;
  onSuccess: (deleted: InterfaceFetchInstrumentDatum) => void;
}

export function DeleteInstrumentDialog({
  open,
  instrument,
  onClose,
  onSuccess,
}: DeleteInstrumentDialogProps) {
  const { t } = useTranslation();
  const {
    onDeleteInstrument,
    InstrumentLoadingDelete,
    InstrumentDeleteresult,
    setInstrumentDeleteResult,
    InstrumentDeleteError,
    setInstrumentDeleteError,
  } = useDeleteInstrument();

  const lastDeletedRef = useRef<InterfaceFetchInstrumentDatum | null>(null);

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
    InstrumentDeleteresult &&
      InstrumentDeleteresult.status &&
      (InstrumentDeleteresult.code === 200 ||
        InstrumentDeleteresult.code === 201 ||
        InstrumentDeleteresult.code === 204)
  );

  const deleteErrors = useMemo<string[]>(() => {
    if (InstrumentDeleteError) {
      return extractErrorMessages(InstrumentDeleteError);
    }

    if (InstrumentDeleteresult && !isDeleteSuccess) {
      return extractErrorMessages(
        InstrumentDeleteresult.error,
        InstrumentDeleteresult.message
      );
    }

    return [];
  }, [
    InstrumentDeleteError,
    InstrumentDeleteresult,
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
    if (!InstrumentDeleteresult || !isDeleteSuccess) return;

    const deletedRecord = lastDeletedRef.current ?? instrument;
    const successMessage =
      InstrumentDeleteresult.message?.trim() ||
      t("instrument_deleted_toast", {
        name: deletedRecord?.instrument ?? "",
      });

    toast.success(successMessage, { toastId: successMessage });
    setInstrumentDeleteResult(null);
    setInstrumentDeleteError(null);
    lastDeletedRef.current = null;

    if (deletedRecord) {
      onSuccess(deletedRecord);
    } else {
      onClose();
    }
  }, [
    InstrumentDeleteresult,
    isDeleteSuccess,
    instrument,
    onClose,
    onSuccess,
    setInstrumentDeleteError,
    setInstrumentDeleteResult,
    t,
  ]);

  const handleDismissErrors = () => {
    setInstrumentDeleteError(null);
    setInstrumentDeleteResult(null);
  };

  const handleClose = () => {
    if (InstrumentLoadingDelete) return;
    lastDeletedRef.current = null;
    setInstrumentDeleteError(null);
    setInstrumentDeleteResult(null);
    onClose();
  };

  const handleConfirmDelete = () => {
    if (InstrumentLoadingDelete) return;

    if (!instrument || typeof instrument.id !== "number") {
      const fallback = t("error_something_wrong");
      toast.error(fallback, { toastId: fallback });
      return;
    }

    lastDeletedRef.current = instrument;
    onDeleteInstrument({ id: instrument.id });
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby="delete-instrument-dialog-title"
      aria-describedby="delete-instrument-dialog-description"
      fullWidth
      maxWidth="xs"
      className="dashboard-instrument-dialog"
    >
      <DialogTitle
        id="delete-instrument-dialog-title"
        className="dashboard-dialog-title-row"
      >
        <div className="dashboard-dialog-title-copy">
          <span>{t("instrument_delete_title")}</span>
          {instrument ? (
            <small>
              {t("instrument_delete_subtitle", { id: instrument.id })}
            </small>
          ) : null}
        </div>
        <IconButton
          size="small"
          disabled={InstrumentLoadingDelete}
          onClick={handleClose}
          aria-label={t("instrument_delete_cancel_button")}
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

        <DialogContentText id="delete-instrument-dialog-description">
          {t("instrument_delete_message", {
            name: instrument?.instrument ?? "",
          })}
        </DialogContentText>
      </DialogContent>

      <DialogActions className="dashboard-dialog-actions">
        <AppButton
          type="button"
          variant="outlined"
          disabled={InstrumentLoadingDelete}
          onClick={handleClose}
          className="dashboard-btn-outlined"
        >
          {t("instrument_delete_cancel_button")}
        </AppButton>
        <AppButton
          type="button"
          variant="contained"
          color="error"
          loading={InstrumentLoadingDelete}
          disabled={InstrumentLoadingDelete}
          onClick={handleConfirmDelete}
          className="dashboard-btn-danger"
        >
          {t("instrument_delete_confirm_button")}
        </AppButton>
      </DialogActions>
    </Dialog>
  );
}
