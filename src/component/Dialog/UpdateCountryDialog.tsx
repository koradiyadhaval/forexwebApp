import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Switch,
} from "@mui/material";
import { useFormik } from "formik";
import { useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import * as Yup from "yup";
import { AppButton } from "../core/AppButton";
import { AppTextField } from "../core/AppTextField";
import { useUpdateCountry } from "../../services/Country/useUpdateCountry";
import type { interfaceCountryAllDaum } from "../../types/response/Country/interfaceCountryAll";
import { isStringArray } from "../../util";
import { CloseIcon } from "../../pages/Home/drawerIcons";

export interface UpdateCountryValues {
  id: number;
  name: string;
  active: boolean;
}

interface UpdateCountryDialogProps {
  open: boolean;
  country: interfaceCountryAllDaum | null;
  onClose: () => void;
  onSuccess: (values: UpdateCountryValues) => void;
}

export function UpdateCountryDialog({
  open,
  country,
  onClose,
  onSuccess,
}: UpdateCountryDialogProps) {
  const { t } = useTranslation();
  const {
    onUpdate,
    onUpdateLoading,
    onUpdateResult,
    setOnUpdateResult,
    UpdateCountryError,
    setCountryUpdateError,
  } = useUpdateCountry();
  const lastSubmittedRef = useRef<UpdateCountryValues | null>(null);

  const validationSchema = useMemo(
    () =>
      Yup.object({
        name: Yup.string().trim().required(t("manage_country_name_required")),
        active: Yup.boolean().required(),
      }),
    [t]
  );

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: country?.name ?? "",
      active: Boolean(country?.active),
    },
    validationSchema,
    onSubmit: (values) => {
      if (!country) return;
      const payload: UpdateCountryValues = {
        id: country.id,
        name: values.name.trim(),
        active: values.active,
      };
      lastSubmittedRef.current = payload;
      onUpdate(payload);
    },
  });

  const { resetForm } = formik;

  useEffect(() => {
    if (!UpdateCountryError) return;

    if (Array.isArray(UpdateCountryError) && isStringArray(UpdateCountryError)) {
      UpdateCountryError.forEach((err) => {
        toast.error(err, { toastId: err });
      });
    } else if (typeof UpdateCountryError === "string") {
      const message =
        UpdateCountryError === "error_something_wrong"
          ? t("error_something_wrong")
          : UpdateCountryError;
      toast.error(message, { toastId: message });
    } else {
      const fallback = t("error_something_wrong");
      toast.error(fallback, { toastId: fallback });
    }

    setCountryUpdateError(null);
  }, [UpdateCountryError, setCountryUpdateError, t]);

  useEffect(() => {
    if (!onUpdateResult) return;

    if (onUpdateResult.status && onUpdateResult.code === 200) {
      const updatedValues = onUpdateResult.data ?? lastSubmittedRef.current;
      const successMessage =
        onUpdateResult.message ||
        t("manage_country_updated_toast", {
          name: updatedValues?.name ?? "",
        });

      toast.success(successMessage, { toastId: successMessage });
      setOnUpdateResult(null);
      lastSubmittedRef.current = null;
      resetForm();

      if (updatedValues) {
        onSuccess(updatedValues);
      } else {
        onClose();
      }
      return;
    }

    if (
      onUpdateResult.error &&
      isStringArray(onUpdateResult.error) &&
      onUpdateResult.error.length > 0
    ) {
      onUpdateResult.error.forEach((err) => {
        toast.error(err, { toastId: err });
      });
    } else if (
      typeof onUpdateResult.error === "string" &&
      onUpdateResult.error
    ) {
      toast.error(onUpdateResult.error, { toastId: onUpdateResult.error });
    } else if (onUpdateResult.message) {
      toast.error(onUpdateResult.message, { toastId: onUpdateResult.message });
    } else {
      const fallback = t("error_something_wrong");
      toast.error(fallback, { toastId: fallback });
    }

    setOnUpdateResult(null);
  }, [onUpdateResult, onClose, onSuccess, resetForm, setOnUpdateResult, t]);

  const handleClose = () => {
    if (onUpdateLoading) return;
    lastSubmittedRef.current = null;
    setCountryUpdateError(null);
    setOnUpdateResult(null);
    resetForm();
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby="update-country-dialog-title"
      fullWidth
      maxWidth="xs"
      className="dashboard-country-dialog"
    >
      <DialogTitle id="update-country-dialog-title" className="dashboard-dialog-title-row">
        <div className="dashboard-dialog-title-copy">
          <span>{t("manage_country_edit_title")}</span>
          {country ? (
            <small>{t("manage_country_edit_subtitle", { id: country.id })}</small>
          ) : null}
        </div>
        <IconButton
          size="small"
          disabled={onUpdateLoading}
          onClick={handleClose}
          aria-label={t("manage_country_close_button")}
          className="dashboard-dialog-close-btn"
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <form onSubmit={formik.handleSubmit} noValidate>
        <DialogContent dividers className="dashboard-dialog-form">
          <AppTextField
            fullWidth
            autoFocus
            size="small"
            id="update-country-name"
            name="name"
            disabled={onUpdateLoading}
            label={t("manage_country_field_name")}
            placeholder={t("manage_country_field_name_placeholder")}
            value={formik.values.name}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            error={formik.touched.name && Boolean(formik.errors.name)}
            helperText={formik.touched.name && formik.errors.name}
          />

          <div className="dashboard-dialog-status-row">
            <span className="dashboard-dialog-status-label">
              {t("manage_country_field_status")}
            </span>
            <FormControlLabel
              control={
                <Switch
                  id="update-country-status"
                  name="active"
                  color="success"
                  disabled={onUpdateLoading}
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
            disabled={onUpdateLoading}
            onClick={handleClose}
            className="dashboard-btn-outlined"
          >
            {t("manage_country_close_button")}
          </AppButton>
          <AppButton
            type="submit"
            variant="contained"
            loading={onUpdateLoading}
            disabled={onUpdateLoading}
            className="dashboard-btn-primary"
          >
            {t("manage_country_submit_button")}
          </AppButton>
        </DialogActions>
      </form>
    </Dialog>
  );
}
