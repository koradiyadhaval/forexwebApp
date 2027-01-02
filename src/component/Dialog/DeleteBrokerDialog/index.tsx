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
import { useDeleteBroker } from "../../../services/Broker/useDeleteBroker";
import type { interfaceBrokerAllDaum } from "../../../types/response/broker/interfaceBrokerAll";
import { isStringArray } from "../../../util";
import { CloseIcon } from "../../../pages/Home/drawerIcons";

export interface DeleteBrokerDialogProps {
  open: boolean;
  broker: interfaceBrokerAllDaum | null;
  onClose: () => void;
  onSuccess: (deleted: interfaceBrokerAllDaum) => void;
}

export function DeleteBrokerDialog({
  open,
  broker,
  onClose,
  onSuccess,
}: DeleteBrokerDialogProps) {
  const { t } = useTranslation();
  const {
    onDeleteBroker,
    BrokerLoadingDelete,
    BrokerDeleteresult,
    setBrokerDeleteResult,
    BrokerDeleteError,
    setBrokerDeleteError,
  } = useDeleteBroker();

  const lastDeletedRef = useRef<interfaceBrokerAllDaum | null>(null);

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
    BrokerDeleteresult &&
      BrokerDeleteresult.status &&
      (BrokerDeleteresult.code === 200 ||
        BrokerDeleteresult.code === 201 ||
        BrokerDeleteresult.code === 204)
  );

  const deleteErrors = useMemo<string[]>(() => {
    if (BrokerDeleteError) {
      return extractErrorMessages(BrokerDeleteError);
    }

    if (BrokerDeleteresult && !isDeleteSuccess) {
      return extractErrorMessages(
        BrokerDeleteresult.error,
        BrokerDeleteresult.message
      );
    }

    return [];
  }, [
    BrokerDeleteError,
    BrokerDeleteresult,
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
    if (!BrokerDeleteresult || !isDeleteSuccess) return;

    const deletedRecord = lastDeletedRef.current ?? broker;
    const successMessage =
      BrokerDeleteresult.message?.trim() ||
      t("manage_broker_deleted_toast", {
        name: deletedRecord?.name ?? "",
      });

    toast.success(successMessage, { toastId: successMessage });
    setBrokerDeleteResult(null);
    setBrokerDeleteError(null);
    lastDeletedRef.current = null;

    if (deletedRecord) {
      onSuccess(deletedRecord);
    } else {
      onClose();
    }
  }, [
    BrokerDeleteresult,
    isDeleteSuccess,
    broker,
    onClose,
    onSuccess,
    setBrokerDeleteError,
    setBrokerDeleteResult,
    t,
  ]);

  const handleDismissErrors = () => {
    setBrokerDeleteError(null);
    setBrokerDeleteResult(null);
  };

  const handleClose = () => {
    if (BrokerLoadingDelete) return;
    lastDeletedRef.current = null;
    setBrokerDeleteError(null);
    setBrokerDeleteResult(null);
    onClose();
  };

  const handleConfirmDelete = () => {
    if (BrokerLoadingDelete) return;

    if (!broker || typeof broker.id !== "number") {
      const fallback = t("error_something_wrong");
      toast.error(fallback, { toastId: fallback });
      return;
    }

    lastDeletedRef.current = broker;
    onDeleteBroker({ id: broker.id });
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby="delete-broker-dialog-title"
      aria-describedby="delete-broker-dialog-description"
      fullWidth
      maxWidth="xs"
      className="dashboard-broker-dialog"
    >
      <DialogTitle
        id="delete-broker-dialog-title"
        className="dashboard-dialog-title-row"
      >
        <div className="dashboard-dialog-title-copy">
          <span>{t("manage_broker_delete_title")}</span>
          {broker ? (
            <small>
              {t("manage_broker_delete_subtitle", { id: broker.id })}
            </small>
          ) : null}
        </div>
        <IconButton
          size="small"
          disabled={BrokerLoadingDelete}
          onClick={handleClose}
          aria-label={t("manage_broker_delete_cancel_button")}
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

        <DialogContentText id="delete-broker-dialog-description">
          {t("manage_broker_delete_message", {
            name: broker?.name ?? "",
          })}
        </DialogContentText>
      </DialogContent>

      <DialogActions className="dashboard-dialog-actions">
        <AppButton
          type="button"
          variant="outlined"
          disabled={BrokerLoadingDelete}
          onClick={handleClose}
          className="dashboard-btn-outlined"
        >
          {t("manage_broker_delete_cancel_button")}
        </AppButton>
        <AppButton
          type="button"
          variant="contained"
          color="error"
          loading={BrokerLoadingDelete}
          disabled={BrokerLoadingDelete}
          onClick={handleConfirmDelete}
          className="dashboard-btn-danger"
        >
          {t("manage_broker_delete_confirm_button")}
        </AppButton>
      </DialogActions>
    </Dialog>
  );
}
