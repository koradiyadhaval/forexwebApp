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
import { AppButton } from "../../core/AppButton";
import { AppSelect, type Option } from "../../core/AppSelect";
import { AppTextField } from "../../core/AppTextField";
import { useGetAllCountry } from "../../../services/Country/useGetAllCountry";
import { usePostExchange } from "../../../services/Exchange/usePostExchange";
import { useAppSelector } from "../../../store";
import type { interfacePostExchangeDaum } from "../../../types/response/exchange/interfacePostExchange";
import { isStringArray } from "../../../util";
import { CloseIcon } from "../../../pages/Home/drawerIcons";

export interface AddExchangeValues {
  name: string;
  country: number;
  active: boolean;
}

interface AddExchangeFormValues {
  name: string;
  country: number | "";
  active: boolean;
}

export interface AddExchangeDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (created?: AddExchangeValues | interfacePostExchangeDaum) => void;
}

const INITIAL_VALUES: AddExchangeFormValues = {
  name: "",
  country: "",
  active: true,
};

export function AddExchangeDialog({
  open,
  onClose,
  onSuccess,
}: AddExchangeDialogProps) {
  const { t } = useTranslation();
  const countries = useAppSelector(
    (state) => state.CommonDataStore.dataCountry ?? []
  );

  const {
    onPostExchnage,
    ExchnageLoadingPost,
    ExchangePostresult,
    setExchangePostResult,
    ExchnagePostError,
    setExchangePostError,
  } = usePostExchange();

  const {
    getAllCountries,
    loading: countriesLoading,
    result: countriesResult,
    CountryError,
    setCountryError,
  } = useGetAllCountry();

  const lastSubmittedRef = useRef<AddExchangeValues | null>(null);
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

  const isPostSuccess = Boolean(
    ExchangePostresult &&
      ExchangePostresult.status &&
      (ExchangePostresult.code === 200 || ExchangePostresult.code === 201)
  );

  const submitErrors = useMemo<string[]>(() => {
    if (ExchnagePostError) {
      return extractErrorMessages(ExchnagePostError);
    }

    if (ExchangePostresult && !isPostSuccess) {
      return extractErrorMessages(
        ExchangePostresult.error,
        ExchangePostresult.message
      );
    }

    return [];
  }, [
    ExchnagePostError,
    ExchangePostresult,
    isPostSuccess,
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

  const countryOptions: Option[] = useMemo(
    () =>
      countries.map((country) => ({
        value: country.id,
        label: country.active
          ? country.name
          : `${country.name} (${t("dashboard_status_inactive")})`,
      })),
    [countries, t]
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

  const formik = useFormik<AddExchangeFormValues>({
    initialValues: INITIAL_VALUES,
    validationSchema,
    onSubmit: (values) => {
      const payload: AddExchangeValues = {
        name: values.name.trim(),
        country: Number(values.country),
        active: values.active,
      };
      lastSubmittedRef.current = payload;
      onPostExchnage(payload);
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
    if (!ExchangePostresult || !isPostSuccess) return;

    const rawData = ExchangePostresult.data;
    const createdRecord = Array.isArray(rawData)
      ? rawData[0] ?? lastSubmittedRef.current ?? undefined
      : rawData ?? lastSubmittedRef.current ?? undefined;

    const successMessage =
      ExchangePostresult.message?.trim() ||
      t("manage_exchange_created_toast", {
        name: createdRecord?.name ?? "",
      });

    toast.success(successMessage, { toastId: successMessage });
    setExchangePostResult(null);
    setExchangePostError(null);
    lastSubmittedRef.current = null;
    resetForm({ values: INITIAL_VALUES });
    onSuccess(createdRecord);
  }, [
    ExchangePostresult,
    isPostSuccess,
    onSuccess,
    resetForm,
    setExchangePostError,
    setExchangePostResult,
    t,
  ]);

  const handleDismissSubmitErrors = () => {
    setExchangePostError(null);
    setExchangePostResult(null);
  };

  const handleClose = () => {
    if (ExchnageLoadingPost) return;
    lastSubmittedRef.current = null;
    setExchangePostError(null);
    setExchangePostResult(null);
    setCountryError(null);
    resetForm({ values: INITIAL_VALUES });
    onClose();
  };

  const handleRetryCountries = () => {
    setCountryError(null);
    getAllCountries();
  };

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
      aria-labelledby="add-exchange-dialog-title"
      fullWidth
      maxWidth="xs"
      className="dashboard-exchange-dialog"
    >
      <DialogTitle
        id="add-exchange-dialog-title"
        className="dashboard-dialog-title-row"
      >
        <div className="dashboard-dialog-title-copy">
          <span>{t("manage_exchange_add_title")}</span>
          <small>{t("manage_exchange_add_subtitle")}</small>
        </div>
        <IconButton
          size="small"
          disabled={ExchnageLoadingPost}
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
            autoFocus
            required
            size="small"
            id="add-exchange-name"
            name="name"
            disabled={ExchnageLoadingPost}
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
            id="add-exchange-country"
            name="country"
            label={t("manage_exchange_field_country")}
            options={countryOptions}
            value={formik.values.country}
            disabled={
              ExchnageLoadingPost ||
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
                  id="add-exchange-status"
                  name="active"
                  color="success"
                  disabled={ExchnageLoadingPost}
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
            disabled={ExchnageLoadingPost}
            onClick={handleClose}
            className="dashboard-btn-outlined"
          >
            {t("manage_exchange_close_button")}
          </AppButton>
          <AppButton
            type="submit"
            variant="contained"
            loading={ExchnageLoadingPost}
            disabled={ExchnageLoadingPost || countriesLoading}
            className="dashboard-btn-primary"
          >
            {t("manage_exchange_submit_button")}
          </AppButton>
        </DialogActions>
      </form>
    </Dialog>
  );
}
