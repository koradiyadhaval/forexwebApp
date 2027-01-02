import {
  Alert,
  Box,
  CircularProgress,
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
import { AppButton } from "../AppButton";
import { AppSelect, type Option } from "../AppSelect";
import { AppTextField } from "../AppTextField";
import { useGetAllCountry } from "../../../services/Country/useGetAllCountry";
import { useUpdateExchange } from "../../../services/Exchange/useUpdateExchange";
import { useAppSelector } from "../../../store";
import type { interfaceGetAllExchangeDaum } from "../../../types/response/exchange/interfaceGetAllExchange";
import type { interfacePostExchangeDaum } from "../../../types/response/exchange/interfacePostExchange";
import { isStringArray } from "../../../util";
import { CloseIcon } from "../../../pages/Home/drawerIcons";

export interface EditExchangeValues {
  id: number;
  name: string;
  country: number;
  active: boolean;
}

interface EditExchangeFormValues {
  id: number | "";
  name: string;
  country: number | "";
  active: boolean;
}

export interface EditExchangeDialogProps {
  open: boolean;
  exchange: interfaceGetAllExchangeDaum | null;
  onClose: () => void;
  onSuccess: (updated?: EditExchangeValues | interfacePostExchangeDaum) => void;
}

export function EditExchangeDialog({
  open,
  exchange,
  onClose,
  onSuccess,
}: EditExchangeDialogProps) {
  const { t } = useTranslation();
  const countries = useAppSelector(
    (state) => state.CommonDataStore.dataCountry ?? []
  );

  const {
    onUpdateExchange,
    ExchangeLoadingUpdate,
    ExchangeUpdateResult,
    setExchangeUpdateResult,
    ExchangeUpdateError,
    setExchangeUpdateError,
  } = useUpdateExchange();

  const {
    getAllCountries,
    loading: countriesLoading,
    result: countriesResult,
    CountryError,
    setCountryError,
  } = useGetAllCountry();

  const lastSubmittedRef = useRef<EditExchangeValues | null>(null);
  const hasRequestedCountriesRef = useRef(false);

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

  const showErrorToasts = useCallback((messages: string[]) => {
    messages.forEach((msg) => {
      toast.error(msg, { toastId: msg });
    });
  }, []);

  const isUpdateSuccess = Boolean(
    ExchangeUpdateResult &&
      ExchangeUpdateResult.status &&
      (ExchangeUpdateResult.code === 200 || ExchangeUpdateResult.code === 201)
  );

  const submitErrors = useMemo<string[]>(() => {
    if (ExchangeUpdateError) {
      return extractErrorMessages(ExchangeUpdateError);
    }

    if (ExchangeUpdateResult && !isUpdateSuccess) {
      return extractErrorMessages(
        ExchangeUpdateResult.error,
        ExchangeUpdateResult.message
      );
    }

    return [];
  }, [
    ExchangeUpdateError,
    ExchangeUpdateResult,
    isUpdateSuccess,
    extractErrorMessages,
  ]);

  const countryFetchErrors = useMemo<string[]>(() => {
    if (CountryError) {
      return extractErrorMessages(CountryError);
    }

    if (
      countriesResult &&
      !Array.isArray(countriesResult) &&
      (!countriesResult.status || countriesResult.code !== 200)
    ) {
      return extractErrorMessages(
        countriesResult.error,
        countriesResult.message
      );
    }

    return [];
  }, [CountryError, countriesResult, extractErrorMessages]);

  const countryOptions: Option[] = useMemo(() => {
    const mapped: Option[] = countries.map((country) => ({
      value: country.id,
      label: country.active
        ? country.name
        : `${country.name} (${t("dashboard_status_inactive")})`,
    }));

    if (
      exchange?.Country &&
      !mapped.some((opt) => opt.value === exchange.Country?.id)
    ) {
      mapped.push({
        value: exchange.Country.id,
        label: exchange.Country.active
          ? exchange.Country.name
          : `${exchange.Country.name} (${t("dashboard_status_inactive")})`,
      });
    }

    return mapped;
  }, [countries, exchange, t]);

  const initialValues = useMemo<EditExchangeFormValues>(
    () => ({
      id: typeof exchange?.id === "number" ? exchange.id : "",
      name: exchange?.name ?? "",
      country:
        typeof exchange?.country === "number" && exchange.country > 0
          ? exchange.country
          : typeof exchange?.Country?.id === "number" && exchange.Country.id > 0
            ? exchange.Country.id
            : "",
      active: Boolean(exchange?.active),
    }),
    [exchange]
  );

  const validationSchema = useMemo(
    () =>
      Yup.object({
        name: Yup.string()
          .trim()
          .required(t("manage_exchange_name_required")),
        country: Yup.number()
          .typeError(t("manage_exchange_country_required"))
          .required(t("manage_exchange_country_required"))
          .integer(t("manage_exchange_country_required"))
          .positive(t("manage_exchange_country_required")),
        active: Yup.boolean().required(),
      }),
    [t]
  );

  const formik = useFormik<EditExchangeFormValues>({
    enableReinitialize: true,
    initialValues,
    validationSchema,
    onSubmit: (values) => {
      if (!exchange || typeof exchange.id !== "number") return;

      const payload: EditExchangeValues = {
        id: exchange.id,
        name: values.name.trim(),
        country: Number(values.country),
        active: values.active,
      };
      lastSubmittedRef.current = payload;
      onUpdateExchange(payload);
    },
  });

  const { resetForm } = formik;

  useEffect(() => {
    if (!open) {
      hasRequestedCountriesRef.current = false;
      return;
    }

    if (countries.length === 0 && !hasRequestedCountriesRef.current) {
      hasRequestedCountriesRef.current = true;
      getAllCountries();
    }
  }, [open, countries.length, getAllCountries]);

  useEffect(() => {
    if (!open || countryFetchErrors.length === 0) return;
    showErrorToasts(countryFetchErrors);
  }, [open, countryFetchErrors, showErrorToasts]);

  useEffect(() => {
    if (!open || submitErrors.length === 0) return;
    showErrorToasts(submitErrors);
  }, [open, submitErrors, showErrorToasts]);

  useEffect(() => {
    if (!ExchangeUpdateResult || !isUpdateSuccess) return;

    const rawData = ExchangeUpdateResult.data;
    const updatedRecord = Array.isArray(rawData)
      ? rawData[0] ?? lastSubmittedRef.current ?? undefined
      : rawData ?? lastSubmittedRef.current ?? undefined;

    const successMessage =
      ExchangeUpdateResult.message?.trim() ||
      t("manage_exchange_updated_toast", {
        name: updatedRecord?.name ?? "",
      });

    toast.success(successMessage, { toastId: successMessage });
    setExchangeUpdateResult(null);
    setExchangeUpdateError(null);
    lastSubmittedRef.current = null;
    resetForm();
    onSuccess(updatedRecord);
  }, [
    ExchangeUpdateResult,
    isUpdateSuccess,
    onSuccess,
    resetForm,
    setExchangeUpdateError,
    setExchangeUpdateResult,
    t,
  ]);

  const handleDismissSubmitErrors = () => {
    setExchangeUpdateError(null);
    setExchangeUpdateResult(null);
  };

  const handleClose = () => {
    if (ExchangeLoadingUpdate) return;
    lastSubmittedRef.current = null;
    setExchangeUpdateError(null);
    setExchangeUpdateResult(null);
    setCountryError(null);
    resetForm();
    onClose();
  };

  const handleRetryCountries = () => {
    setCountryError(null);
    getAllCountries();
  };

  const selectedCountryValue =
    formik.values.country !== "" &&
    countryOptions.some((opt) => opt.value === formik.values.country)
      ? formik.values.country
      : "";

  const countryHelperText =
    formik.touched.country && formik.errors.country
      ? formik.errors.country
      : countriesLoading
        ? t("manage_exchange_countries_loading")
        : countryFetchErrors.length === 0 && countryOptions.length === 0
          ? t("manage_exchange_countries_empty")
          : undefined;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby="edit-exchange-dialog-title"
      fullWidth
      maxWidth="xs"
      className="dashboard-exchange-dialog"
    >
      <DialogTitle
        id="edit-exchange-dialog-title"
        className="dashboard-dialog-title-row"
      >
        <div className="dashboard-dialog-title-copy">
          <span>{t("manage_exchange_edit_title")}</span>
          <small>{t("manage_exchange_edit_subtitle")}</small>
        </div>
        <IconButton
          size="small"
          disabled={ExchangeLoadingUpdate}
          onClick={handleClose}
          aria-label={t("manage_exchange_close_button")}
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

          {countryFetchErrors.length > 0 && (
            <Alert
              severity="error"
              action={
                <AppButton
                  type="button"
                  size="small"
                  color="inherit"
                  disabled={countriesLoading}
                  onClick={handleRetryCountries}
                >
                  {t("manage_exchange_countries_retry")}
                </AppButton>
              }
            >
              {countryFetchErrors.length === 1 ? (
                countryFetchErrors[0]
              ) : (
                <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                  {countryFetchErrors.map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                </Box>
              )}
            </Alert>
          )}

          <AppTextField
            fullWidth
            size="small"
            id="edit-exchange-id"
            name="id"
            disabled
            label={t("manage_exchange_field_id")}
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
            id="edit-exchange-name"
            name="name"
            disabled={ExchangeLoadingUpdate}
            label={t("manage_exchange_field_name")}
            placeholder={t("manage_exchange_field_name_placeholder")}
            value={formik.values.name}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            error={formik.touched.name && Boolean(formik.errors.name)}
            helperText={formik.touched.name && formik.errors.name}
          />

          <AppSelect
            fullWidth
            required
            size="small"
            id="edit-exchange-country"
            name="country"
            label={t("manage_exchange_field_country")}
            options={countryOptions}
            value={selectedCountryValue}
            disabled={
              ExchangeLoadingUpdate ||
              countriesLoading ||
              countryOptions.length === 0
            }
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            error={formik.touched.country && Boolean(formik.errors.country)}
            helperText={countryHelperText}
            endAdornment={
              countriesLoading ? (
                <CircularProgress size={16} sx={{ mr: 2.5 }} />
              ) : undefined
            }
          />

          <div className="dashboard-dialog-status-row">
            <span className="dashboard-dialog-status-label">
              {t("manage_exchange_field_status")}
            </span>
            <FormControlLabel
              control={
                <Switch
                  id="edit-exchange-status"
                  name="active"
                  color="success"
                  disabled={ExchangeLoadingUpdate}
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
            disabled={ExchangeLoadingUpdate}
            onClick={handleClose}
            className="dashboard-btn-outlined"
          >
            {t("manage_exchange_close_button")}
          </AppButton>
          <AppButton
            type="submit"
            variant="contained"
            loading={ExchangeLoadingUpdate}
            disabled={ExchangeLoadingUpdate || countriesLoading}
            className="dashboard-btn-primary"
          >
            {t("manage_exchange_edit_submit_button")}
          </AppButton>
        </DialogActions>
      </form>
    </Dialog>
  );
}
