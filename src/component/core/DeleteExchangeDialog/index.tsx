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
import { AppButton } from "../AppButton";
import { useDeleteExchange } from "../../../services/Exchange/useDeleteExchange";
import type { interfaceGetAllExchangeDaum } from "../../../types/response/exchange/interfaceGetAllExchange";
import { isStringArray } from "../../../util";
import { CloseIcon } from "../../../pages/Home/drawerIcons";

export interface DeleteExchangeDialogProps {
  open: boolean;
  exchange: interfaceGetAllExchangeDaum | null;
  onClose: () => void;
  onSuccess: (deleted: interfaceGetAllExchangeDaum) => void;
}

export function DeleteExchangeDialog({
  open,
  exchange,
  onClose,
  onSuccess,
}: DeleteExchangeDialogProps) {
  const { t } = useTranslation();
  const {
    onDeleteExchange,
    ExchangeLoadingDelete,
    ExchangeDeleteResult,
    setExchangeDeleteResult,
    ExchangeDeleteError,
    setExchangeDeleteError,
  } = useDeleteExchange();

  const lastDeletedRef = useRef<interfaceGetAllExchangeDaum | null>(null);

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
    ExchangeDeleteResult &&
      ExchangeDeleteResult.status &&
      (ExchangeDeleteResult.code === 200 ||
        ExchangeDeleteResult.code === 201 ||
        ExchangeDeleteResult.code === 204)
  );

  const deleteErrors = useMemo<string[]>(() => {
    if (ExchangeDeleteError) {
      return extractErrorMessages(ExchangeDeleteError);
    }

    if (ExchangeDeleteResult && !isDeleteSuccess) {
      return extractErrorMessages(
        ExchangeDeleteResult.error,
        ExchangeDeleteResult.message
      );
    }

    return [];
  }, [
    ExchangeDeleteError,
    ExchangeDeleteResult,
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
    if (!ExchangeDeleteResult || !isDeleteSuccess) return;

    const deletedRecord = lastDeletedRef.current ?? exchange;
    const successMessage =
      ExchangeDeleteResult.message?.trim() ||
      t("manage_exchange_deleted_toast", {
        name: deletedRecord?.name ?? "",
      });

    toast.success(successMessage, { toastId: successMessage });
    setExchangeDeleteResult(null);
    setExchangeDeleteError(null);
    lastDeletedRef.current = null;

    if (deletedRecord) {
      onSuccess(deletedRecord);
    } else {
      onClose();
    }
  }, [
    ExchangeDeleteResult,
    isDeleteSuccess,
    exchange,
    onClose,
    onSuccess,
    setExchangeDeleteError,
    setExchangeDeleteResult,
    t,
  ]);

  const handleDismissErrors = () => {
    setExchangeDeleteError(null);
    setExchangeDeleteResult(null);
  };

  const handleClose = () => {
    if (ExchangeLoadingDelete) return;
    lastDeletedRef.current = null;
    setExchangeDeleteError(null);
    setExchangeDeleteResult(null);
    onClose();
  };

  const handleConfirmDelete = () => {
    if (ExchangeLoadingDelete) return;

    if (!exchange || typeof exchange.id !== "number") {
      const fallback = t("error_something_wrong");
      toast.error(fallback, { toastId: fallback });
      return;
    }

    lastDeletedRef.current = exchange;
    onDeleteExchange({ id: exchange.id });
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby="delete-exchange-dialog-title"
      aria-describedby="delete-exchange-dialog-description"
      fullWidth
      maxWidth="xs"
      className="dashboard-exchange-dialog"
    >
      <DialogTitle
        id="delete-exchange-dialog-title"
        className="dashboard-dialog-title-row"
      >
        <div className="dashboard-dialog-title-copy">
          <span>{t("manage_exchange_delete_title")}</span>
          {exchange ? (
            <small>
              {t("manage_exchange_delete_subtitle", { id: exchange.id })}
            </small>
          ) : null}
        </div>
        <IconButton
          size="small"
          disabled={ExchangeLoadingDelete}
          onClick={handleClose}
          aria-label={t("manage_exchange_close_button")}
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

        <DialogContentText id="delete-exchange-dialog-description">
          {t("manage_exchange_delete_message", {
            name: exchange?.name ?? "",
          })}
        </DialogContentText>
      </DialogContent>

      <DialogActions className="dashboard-dialog-actions">
        <AppButton
          type="button"
          variant="outlined"
          disabled={ExchangeLoadingDelete}
          onClick={handleClose}
          className="dashboard-btn-outlined"
        >
          {t("manage_exchange_delete_cancel_button")}
        </AppButton>
        <AppButton
          type="button"
          variant="contained"
          color="error"
          loading={ExchangeLoadingDelete}
          disabled={ExchangeLoadingDelete}
          onClick={handleConfirmDelete}
          className="dashboard-btn-danger"
        >
          {t("manage_exchange_delete_confirm_button")}
        </AppButton>
      </DialogActions>
    </Dialog>
  );
}
