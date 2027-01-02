import {
  Alert,
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Switch,
} from "@mui/material";
import { useFormik } from "formik";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import * as Yup from "yup";
import { AppButton } from "../../core/AppButton";
import { AppTextField } from "../../core/AppTextField";
import { useUpdateSegment } from "../../../services/Segment/useUpdateSegment";
import type { InterfaceFetchAllSegmentDatum } from "../../../types/response/Segment/interfaceFetchAllSegment";
import type { InterfacePostSegmentData } from "../../../types/response/Segment/interfaceFetchAllSegment/interfacePostSegment";
import { isStringArray } from "../../../util";
import { CloseIcon } from "../../../pages/Home/drawerIcons";

export interface EditSegmentValues {
  id: number;
  name: string;
  active: boolean;
}

interface EditSegmentFormValues {
  id: number | "";
  name: string;
  active: boolean;
}

export interface EditSegmentDialogProps {
  open: boolean;
  segment: InterfaceFetchAllSegmentDatum | null;
  onClose: () => void;
  onSuccess: (updated?: EditSegmentValues | InterfacePostSegmentData) => void;
}

export function EditSegmentDialog({
  open,
  segment,
  onClose,
  onSuccess,
}: EditSegmentDialogProps) {
  const { t } = useTranslation();
  const {
    onUpdateSegment,
    SegmentLoadingUpdate,
    SegmentUpdateResult,
    setSegmentUpdateResult,
    SegmentUpdateError,
    setSegmentUpdateError,
  } = useUpdateSegment();

  const lastSubmittedRef = useRef<EditSegmentValues | null>(null);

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

  const isUpdateSuccess = Boolean(
    SegmentUpdateResult &&
      SegmentUpdateResult.status &&
      (SegmentUpdateResult.code === 200 || SegmentUpdateResult.code === 201)
  );

  const submitErrors = useMemo<string[]>(() => {
    if (SegmentUpdateError) {
      return extractErrorMessages(SegmentUpdateError);
    }

    if (SegmentUpdateResult && !isUpdateSuccess) {
      return extractErrorMessages(
        SegmentUpdateResult.error,
        SegmentUpdateResult.message
      );
    }

    return [];
  }, [
    SegmentUpdateError,
    SegmentUpdateResult,
    isUpdateSuccess,
    extractErrorMessages,
  ]);

  const initialValues = useMemo<EditSegmentFormValues>(
    () => ({
      id: typeof segment?.id === "number" ? segment.id : "",
      name: segment?.name ?? "",
      active: Boolean(segment?.active),
    }),
    [segment]
  );

  const validationSchema = useMemo(
    () =>
      Yup.object({
        name: Yup.string()
          .trim()
          .required(t("manage_segment_name_required")),
        active: Yup.boolean().required(),
      }),
    [t]
  );

  const formik = useFormik<EditSegmentFormValues>({
    enableReinitialize: true,
    initialValues,
    validationSchema,
    onSubmit: (values) => {
      if (!segment || typeof segment.id !== "number") return;

      const payload: EditSegmentValues = {
        id: segment.id,
        name: values.name.trim(),
        active: values.active,
      };
      lastSubmittedRef.current = payload;
      onUpdateSegment(payload);
    },
  });

  const { resetForm } = formik;

  useEffect(() => {
    if (!open || submitErrors.length === 0) return;
    submitErrors.forEach((msg) => {
      toast.error(msg, { toastId: msg });
    });
  }, [open, submitErrors]);

  useEffect(() => {
    if (!SegmentUpdateResult || !isUpdateSuccess) return;

    const updatedRecord =
      SegmentUpdateResult.data ?? lastSubmittedRef.current ?? undefined;
    const successMessage =
      SegmentUpdateResult.message?.trim() ||
      t("manage_segment_updated_toast", {
        name: updatedRecord?.name ?? "",
      });

    toast.success(successMessage, { toastId: successMessage });
    setSegmentUpdateResult(null);
    setSegmentUpdateError(null);
    lastSubmittedRef.current = null;
    resetForm();
    onSuccess(updatedRecord);
  }, [
    SegmentUpdateResult,
    isUpdateSuccess,
    onSuccess,
    resetForm,
    setSegmentUpdateError,
    setSegmentUpdateResult,
    t,
  ]);

  const handleDismissSubmitErrors = () => {
    setSegmentUpdateError(null);
    setSegmentUpdateResult(null);
  };

  const handleClose = () => {
    if (SegmentLoadingUpdate) return;
    lastSubmittedRef.current = null;
    setSegmentUpdateError(null);
    setSegmentUpdateResult(null);
    resetForm();
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby="edit-segment-dialog-title"
      fullWidth
      maxWidth="xs"
      className="dashboard-segment-dialog"
    >
      <DialogTitle
        id="edit-segment-dialog-title"
        className="dashboard-dialog-title-row"
      >
        <div className="dashboard-dialog-title-copy">
          <span>{t("manage_segment_edit_title")}</span>
          <small>{t("manage_segment_edit_subtitle")}</small>
        </div>
        <IconButton
          size="small"
          disabled={SegmentLoadingUpdate}
          onClick={handleClose}
          aria-label={t("manage_segment_close_button")}
          className="dashboard-dialog-close-btn"
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <form onSubmit={formik.handleSubmit} noValidate>
        <DialogContent dividers className="dashboard-dialog-form">
          {submitErrors.length > 0 && (
            <Alert severity="error" onClose={handleDismissSubmitErrors}>
              {submitErrors.length === 1 ? (
                submitErrors[0]
              ) : (
                <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                  {submitErrors.map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                </Box>
              )}
            </Alert>
          )}

          <AppTextField
            fullWidth
            size="small"
            id="edit-segment-id"
            name="id"
            disabled
            label={t("manage_segment_field_id")}
            value={formik.values.id}
            slotProps={{
              input: {
                readOnly: true,
              },
            }}
          />

          <AppTextField
            fullWidth
            autoFocus
            required
            size="small"
            id="edit-segment-name"
            name="name"
            disabled={SegmentLoadingUpdate}
            label={t("manage_segment_field_name")}
            placeholder={t("manage_segment_field_name_placeholder")}
            value={formik.values.name}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            error={formik.touched.name && Boolean(formik.errors.name)}
            helperText={formik.touched.name && formik.errors.name}
          />

          <div className="dashboard-dialog-status-row">
            <span className="dashboard-dialog-status-label">
              {t("manage_segment_field_status")}
            </span>
            <FormControlLabel
              control={
                <Switch
                  id="edit-segment-status"
                  name="active"
                  color="success"
                  disabled={SegmentLoadingUpdate}
                  checked={formik.values.active}
                  onChange={(_, checked) =>
                    formik.setFieldValue("active", checked)
                  }
                />
              }
              label={
                formik.values.active
                  ? t("dashboard_status_active")
                  : t("dashboard_status_inactive")
              }
              className="dashboard-dialog-status-control"
            />
          </div>
        </DialogContent>

        <DialogActions className="dashboard-dialog-actions">
          <AppButton
            type="button"
            variant="outlined"
            disabled={SegmentLoadingUpdate}
            onClick={handleClose}
            className="dashboard-btn-outlined"
          >
            {t("manage_segment_close_button")}
          </AppButton>
          <AppButton
            type="submit"
            variant="contained"
            loading={SegmentLoadingUpdate}
            disabled={SegmentLoadingUpdate}
            className="dashboard-btn-primary"
          >
            {t("manage_segment_submit_button")}
          </AppButton>
        </DialogActions>
      </form>
    </Dialog>
  );
}
