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
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import * as Yup from "yup";
import { AppButton } from "../../../../component/core/AppButton";
import { AppTextField } from "../../../../component/core/AppTextField";
import type { interfaceCountryAllDaum } from "../../../../types/response/Country/interfaceCountryAll";
import { CloseIcon } from "../../drawerIcons";

export interface UpdateCountryValues {
  id: number;
  name: string;
  active: boolean;
}

interface UpdateCountryDialogProps {
  open: boolean;
  country: interfaceCountryAllDaum | null;
  onClose: () => void;
  onSubmit: (values: UpdateCountryValues) => void;
}

export function UpdateCountryDialog({
  open,
  country,
  onClose,
  onSubmit,
}: UpdateCountryDialogProps) {
  const { t } = useTranslation();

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
      onSubmit({
        id: country.id,
        name: values.name.trim(),
        active: values.active,
      });
    },
  });

  const handleClose = () => {
    formik.resetForm();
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
            onClick={handleClose}
            className="dashboard-btn-outlined"
          >
            {t("manage_country_close_button")}
          </AppButton>
          <AppButton
            type="submit"
            variant="contained"
            className="dashboard-btn-primary"
          >
            {t("manage_country_submit_button")}
          </AppButton>
        </DialogActions>
      </form>
    </Dialog>
  );
}
