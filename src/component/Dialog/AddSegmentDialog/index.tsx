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
import { usePostSegment } from "../../../services/Segment/usePostSegment";
import type { InterfacePostSegmentData } from "../../../types/response/Segment/interfaceFetchAllSegment/interfacePostSegment";
import { isStringArray } from "../../../util";
import { CloseIcon } from "../../../pages/Home/drawerIcons";

export interface AddSegmentValues {
  name: string;
  active: boolean;
}

export interface AddSegmentDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (created?: AddSegmentValues | InterfacePostSegmentData) => void;
}

const INITIAL_VALUES: AddSegmentValues = {
  name: "",
  active: true,
};

export function AddSegmentDialog({
  open,
  onClose,
  onSuccess,
}: AddSegmentDialogProps) {
  const { t } = useTranslation();
  const {
    onPostSegment,
    SegmentLoadingPost,
    SegmentPostresult,
    setSegmentPostResult,
    SegmentPostError,
    setSegmentPostError,
  } = usePostSegment();

  const lastSubmittedRef = useRef<AddSegmentValues | null>(null);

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

  const isPostSuccess = Boolean(
    SegmentPostresult &&
      SegmentPostresult.status &&
      (SegmentPostresult.code === 200 || SegmentPostresult.code === 201)
  );

  const submitErrors = useMemo<string[]>(() => {
    if (SegmentPostError) {
      return extractErrorMessages(SegmentPostError);
    }

    if (SegmentPostresult && !isPostSuccess) {
      return extractErrorMessages(
        SegmentPostresult.error,
        SegmentPostresult.message
      );
    }

    return [];
  }, [
    SegmentPostError,
    SegmentPostresult,
    isPostSuccess,
    extractErrorMessages,
  ]);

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

  const formik = useFormik<AddSegmentValues>({
    initialValues: INITIAL_VALUES,
    validationSchema,
    onSubmit: (values) => {
      const payload: AddSegmentValues = {
        name: values.name.trim(),
        active: values.active,
      };
      lastSubmittedRef.current = payload;
      onPostSegment(payload);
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
    if (!SegmentPostresult || !isPostSuccess) return;

    const createdRecord =
      SegmentPostresult.data ?? lastSubmittedRef.current ?? undefined;
    const successMessage =
      SegmentPostresult.message?.trim() ||
      t("manage_segment_created_toast", {
        name: createdRecord?.name ?? "",
      });

    toast.success(successMessage, { toastId: successMessage });
    setSegmentPostResult(null);
    setSegmentPostError(null);
    lastSubmittedRef.current = null;
    resetForm({ values: INITIAL_VALUES });
    onSuccess(createdRecord);
  }, [
    SegmentPostresult,
    isPostSuccess,
    onSuccess,
    resetForm,
    setSegmentPostError,
    setSegmentPostResult,
    t,
  ]);

  const handleDismissSubmitErrors = () => {
    setSegmentPostError(null);
    setSegmentPostResult(null);
  };

  const handleClose = () => {
    if (SegmentLoadingPost) return;
    lastSubmittedRef.current = null;
    setSegmentPostError(null);
    setSegmentPostResult(null);
    resetForm({ values: INITIAL_VALUES });
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby="add-segment-dialog-title"
      fullWidth
      maxWidth="xs"
      className="dashboard-segment-dialog"
    >
      <DialogTitle
        id="add-segment-dialog-title"
        className="dashboard-dialog-title-row"
      >
        <div className="dashboard-dialog-title-copy">
          <span>{t("manage_segment_add_title")}</span>
          <small>{t("manage_segment_add_subtitle")}</small>
        </div>
        <IconButton
          size="small"
          disabled={SegmentLoadingPost}
          onClick={handleClose}
          aria-label={t("manage_segment_cancel_button")}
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
            autoFocus
            required
            size="small"
            id="add-segment-name"
            name="name"
            disabled={SegmentLoadingPost}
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
                  id="add-segment-status"
                  name="active"
                  color="success"
                  disabled={SegmentLoadingPost}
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
            disabled={SegmentLoadingPost}
            onClick={handleClose}
            className="dashboard-btn-outlined"
          >
            {t("manage_segment_cancel_button")}
          </AppButton>
          <AppButton
            type="submit"
            variant="contained"
            loading={SegmentLoadingPost}
            disabled={SegmentLoadingPost}
            className="dashboard-btn-primary"
          >
            {t("manage_segment_submit_button")}
          </AppButton>
        </DialogActions>
      </form>
    </Dialog>
  );
}
