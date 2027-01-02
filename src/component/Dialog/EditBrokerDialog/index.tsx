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
import { useUpdateBroker } from "../../../services/Broker/useUpdateBroker";
import type { interfaceBrokerAllDaum } from "../../../types/response/broker/interfaceBrokerAll";
import type { InterfacePostBrokerData } from "../../../types/response/broker/interfacePostBroker";
import { isStringArray } from "../../../util";
import { CloseIcon } from "../../../pages/Home/drawerIcons";

export interface EditBrokerValues {
  id: number;
  name: string;
  fullname: string;
  image: string;
  support_email: string;
  active: boolean;
}

interface EditBrokerFormValues {
  id: number | "";
  name: string;
  fullname: string;
  image: string;
  support_email: string;
  active: boolean;
}

export interface EditBrokerDialogProps {
  open: boolean;
  broker: interfaceBrokerAllDaum | null;
  onClose: () => void;
  onSuccess: (updated?: EditBrokerValues | InterfacePostBrokerData) => void;
}

export function EditBrokerDialog({
  open,
  broker,
  onClose,
  onSuccess,
}: EditBrokerDialogProps) {
  const { t } = useTranslation();
  const {
    onUpdateBroker,
    BrokerLoadingUpdate,
    BrokerUpdateresult,
    setBrokerUpdateResult,
    BrokerUpdateError,
    setBrokerUpdateError,
  } = useUpdateBroker();

  const lastSubmittedRef = useRef<EditBrokerValues | null>(null);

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
    BrokerUpdateresult &&
      BrokerUpdateresult.status &&
      (BrokerUpdateresult.code === 200 || BrokerUpdateresult.code === 201)
  );

  const submitErrors = useMemo<string[]>(() => {
    if (BrokerUpdateError) {
      return extractErrorMessages(BrokerUpdateError);
    }

    if (BrokerUpdateresult && !isUpdateSuccess) {
      return extractErrorMessages(
        BrokerUpdateresult.error,
        BrokerUpdateresult.message
      );
    }

    return [];
  }, [
    BrokerUpdateError,
    BrokerUpdateresult,
    isUpdateSuccess,
    extractErrorMessages,
  ]);

  const initialValues = useMemo<EditBrokerFormValues>(
    () => ({
      id: typeof broker?.id === "number" ? broker.id : "",
      name: broker?.name ?? "",
      fullname: broker?.fullname ?? "",
      image: broker?.image ?? "",
      support_email: broker?.support_email ?? "",
      active: Boolean(broker?.active),
    }),
    [broker]
  );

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

  const formik = useFormik<EditBrokerFormValues>({
    enableReinitialize: true,
    initialValues,
    validationSchema,
    onSubmit: (values) => {
      if (!broker || typeof broker.id !== "number") return;

      const payload: EditBrokerValues = {
        id: broker.id,
        name: values.name.trim(),
        fullname: values.fullname.trim(),
        image: values.image.trim(),
        support_email: values.support_email.trim(),
        active: values.active,
      };
      lastSubmittedRef.current = payload;
      onUpdateBroker(payload);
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
    if (!BrokerUpdateresult || !isUpdateSuccess) return;

    const updatedRecord =
      BrokerUpdateresult.data ?? lastSubmittedRef.current ?? undefined;
    const successMessage =
      BrokerUpdateresult.message?.trim() ||
      t("manage_broker_updated_toast", {
        name: updatedRecord?.name ?? "",
      });

    toast.success(successMessage, { toastId: successMessage });
    setBrokerUpdateResult(null);
    setBrokerUpdateError(null);
    lastSubmittedRef.current = null;
    resetForm();
    onSuccess(updatedRecord);
  }, [
    BrokerUpdateresult,
    isUpdateSuccess,
    onSuccess,
    resetForm,
    setBrokerUpdateError,
    setBrokerUpdateResult,
    t,
  ]);

  const handleDismissSubmitErrors = () => {
    setBrokerUpdateError(null);
    setBrokerUpdateResult(null);
  };

  const handleClose = () => {
    if (BrokerLoadingUpdate) return;
    lastSubmittedRef.current = null;
    setBrokerUpdateError(null);
    setBrokerUpdateResult(null);
    resetForm();
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby="edit-broker-dialog-title"
      fullWidth
      maxWidth="sm"
      className="dashboard-broker-dialog"
    >
      <DialogTitle
        id="edit-broker-dialog-title"
        className="dashboard-dialog-title-row"
      >
        <div className="dashboard-dialog-title-copy">
          <span>{t("manage_broker_edit_title")}</span>
          <small>{t("manage_broker_edit_subtitle")}</small>
        </div>
        <IconButton
          size="small"
          disabled={BrokerLoadingUpdate}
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
            size="small"
            id="edit-broker-id"
            name="id"
            disabled
            label={t("manage_broker_field_id")}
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
            id="edit-broker-name"
            name="name"
            disabled={BrokerLoadingUpdate}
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
            id="edit-broker-fullname"
            name="fullname"
            disabled={BrokerLoadingUpdate}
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
            id="edit-broker-image"
            name="image"
            disabled={BrokerLoadingUpdate}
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
            id="edit-broker-support-email"
            name="support_email"
            disabled={BrokerLoadingUpdate}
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
                  id="edit-broker-status"
                  name="active"
                  color="success"
                  disabled={BrokerLoadingUpdate}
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
            disabled={BrokerLoadingUpdate}
            onClick={handleClose}
            className="dashboard-btn-outlined"
          >
            {t("manage_broker_close_button")}
          </AppButton>
          <AppButton
            type="submit"
            variant="contained"
            loading={BrokerLoadingUpdate}
            disabled={BrokerLoadingUpdate}
            className="dashboard-btn-primary"
          >
            {t("manage_broker_submit_button")}
          </AppButton>
        </DialogActions>
      </form>
    </Dialog>
  );
}
