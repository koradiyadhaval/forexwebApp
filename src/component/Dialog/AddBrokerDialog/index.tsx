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
import {
  usePostBroker,
  type PostBrokerPayload,
} from "../../../services/Broker/usePostBroker";
import type { InterfacePostBrokerData } from "../../../types/response/broker/interfacePostBroker";
import { isStringArray } from "../../../util";
import { CloseIcon } from "../../../pages/Home/drawerIcons";

export interface AddBrokerDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (created?: PostBrokerPayload | InterfacePostBrokerData) => void;
}

const INITIAL_VALUES: PostBrokerPayload = {
  name: "",
  fullname: "",
  image: "",
  support_email: "",
  active: true,
};

export function AddBrokerDialog({
  open,
  onClose,
  onSuccess,
}: AddBrokerDialogProps) {
  const { t } = useTranslation();
  const {
    onPostBroker,
    BrokerLoadingPost,
    BrokerPostresult,
    setBrokerPostResult,
    BrokerPostError,
    setBrokerPostError,
  } = usePostBroker();

  const lastSubmittedRef = useRef<PostBrokerPayload | null>(null);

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
    BrokerPostresult &&
      BrokerPostresult.status &&
      (BrokerPostresult.code === 200 || BrokerPostresult.code === 201)
  );

  const submitErrors = useMemo<string[]>(() => {
    if (BrokerPostError) {
      return extractErrorMessages(BrokerPostError);
    }

    if (BrokerPostresult && !isPostSuccess) {
      return extractErrorMessages(
        BrokerPostresult.error,
        BrokerPostresult.message
      );
    }

    return [];
  }, [BrokerPostError, BrokerPostresult, isPostSuccess, extractErrorMessages]);

  const validationSchema = useMemo(
    () =>
      Yup.object({
        name: Yup.string()
          .trim()
          .required(t("manage_broker_name_required")),
        fullname: Yup.string()
          .trim()
          .required(t("manage_broker_fullname_required")),
        image: Yup.string()
          .trim()
          .required(t("manage_broker_image_required")),
        support_email: Yup.string()
          .trim()
          .email(t("manage_broker_email_invalid"))
          .required(t("manage_broker_email_required")),
        active: Yup.boolean().required(),
      }),
    [t]
  );

  const formik = useFormik<PostBrokerPayload>({
    initialValues: INITIAL_VALUES,
    validationSchema,
    onSubmit: (values) => {
      const payload: PostBrokerPayload = {
        name: values.name.trim(),
        fullname: values.fullname.trim(),
        image: values.image.trim(),
        support_email: values.support_email.trim(),
        active: values.active,
      };
      lastSubmittedRef.current = payload;
      onPostBroker(payload);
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
    if (!BrokerPostresult || !isPostSuccess) return;

    const createdRecord =
      BrokerPostresult.data ?? lastSubmittedRef.current ?? undefined;
    const successMessage =
      BrokerPostresult.message?.trim() ||
      t("manage_broker_created_toast", {
        name: createdRecord?.name ?? "",
      });

    toast.success(successMessage, { toastId: successMessage });
    setBrokerPostResult(null);
    setBrokerPostError(null);
    lastSubmittedRef.current = null;
    resetForm({ values: INITIAL_VALUES });
    onSuccess(createdRecord);
  }, [
    BrokerPostresult,
    isPostSuccess,
    onSuccess,
    resetForm,
    setBrokerPostError,
    setBrokerPostResult,
    t,
  ]);

  const handleDismissSubmitErrors = () => {
    setBrokerPostError(null);
    setBrokerPostResult(null);
  };

  const handleClose = () => {
    if (BrokerLoadingPost) return;
    lastSubmittedRef.current = null;
    setBrokerPostError(null);
    setBrokerPostResult(null);
    resetForm({ values: INITIAL_VALUES });
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby="add-broker-dialog-title"
      fullWidth
      maxWidth="sm"
      className="dashboard-broker-dialog"
    >
      <DialogTitle
        id="add-broker-dialog-title"
        className="dashboard-dialog-title-row"
      >
        <div className="dashboard-dialog-title-copy">
          <span>{t("manage_broker_add_title")}</span>
          <small>{t("manage_broker_add_subtitle")}</small>
        </div>
        <IconButton
          size="small"
          disabled={BrokerLoadingPost}
          onClick={handleClose}
          aria-label={t("manage_broker_close_button")}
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
            id="add-broker-name"
            name="name"
            disabled={BrokerLoadingPost}
            label={t("manage_broker_field_name")}
            placeholder={t("manage_broker_field_name_placeholder")}
            value={formik.values.name}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            error={formik.touched.name && Boolean(formik.errors.name)}
            helperText={formik.touched.name && formik.errors.name}
          />

          <AppTextField
            fullWidth
            required
            size="small"
            id="add-broker-fullname"
            name="fullname"
            disabled={BrokerLoadingPost}
            label={t("manage_broker_field_fullname")}
            placeholder={t("manage_broker_field_fullname_placeholder")}
            value={formik.values.fullname}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            error={formik.touched.fullname && Boolean(formik.errors.fullname)}
            helperText={formik.touched.fullname && formik.errors.fullname}
          />

          <AppTextField
            fullWidth
            required
            size="small"
            id="add-broker-image"
            name="image"
            disabled={BrokerLoadingPost}
            label={t("manage_broker_field_image")}
            placeholder={t("manage_broker_field_image_placeholder")}
            value={formik.values.image}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            error={formik.touched.image && Boolean(formik.errors.image)}
            helperText={formik.touched.image && formik.errors.image}
          />

          <AppTextField
            fullWidth
            required
            type="email"
            size="small"
            id="add-broker-support-email"
            name="support_email"
            disabled={BrokerLoadingPost}
            label={t("manage_broker_field_email")}
            placeholder={t("manage_broker_field_email_placeholder")}
            value={formik.values.support_email}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            error={
              formik.touched.support_email &&
              Boolean(formik.errors.support_email)
            }
            helperText={
              formik.touched.support_email && formik.errors.support_email
            }
          />

          <div className="dashboard-dialog-status-row">
            <span className="dashboard-dialog-status-label">
              {t("manage_broker_field_status")}
            </span>
            <FormControlLabel
              control={
                <Switch
                  id="add-broker-status"
                  name="active"
                  color="success"
                  disabled={BrokerLoadingPost}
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
            disabled={BrokerLoadingPost}
            onClick={handleClose}
            className="dashboard-btn-outlined"
          >
            {t("manage_broker_close_button")}
          </AppButton>
          <AppButton
            type="submit"
            variant="contained"
            loading={BrokerLoadingPost}
            disabled={BrokerLoadingPost}
            className="dashboard-btn-primary"
          >
            {t("manage_broker_submit_button")}
          </AppButton>
        </DialogActions>
      </form>
    </Dialog>
  );
}
