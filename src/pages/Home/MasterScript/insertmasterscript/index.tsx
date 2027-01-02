import {
  Alert,
  Box,
  CircularProgress,
  Divider,
  FormControlLabel,
  Paper,
  Switch,
} from "@mui/material";
import { useFormik } from "formik";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import * as Yup from "yup";
import { AppButton } from "../../../../component/core/AppButton";
import { AppSelect, type Option } from "../../../../component/core/AppSelect";
import { AppTextField } from "../../../../component/core/AppTextField";
import { useGetAllCountry } from "../../../../services/Country/useGetAllCountry";
import { useGetAllExchange } from "../../../../services/Exchange/useGetAllExchange";
import { usePostMasterScript } from "../../../../services/Masterscript/usePostMasterScript";
import { useGetAllSegment } from "../../../../services/Segment/useGetAllSegment";
import { useAppSelector } from "../../../../store";
import { isStringArray } from "../../../../util";
import { ChevronLeftIcon } from "../../drawerIcons";

interface InsertMasterScriptFormValues {
  name: string;
  active: boolean;
  allow_trade: boolean;
  lpt: string;
  ask: string;
  bid: string;
  segment: number | "";
  exchange: number | "";
  country: number | "";
}

const DROPDOWN_MENU_PROPS = {
  slotProps: {
    paper: {
      sx: {
        maxHeight: 280,
        overflowY: "auto",
      },
    },
  },
};

const INITIAL_VALUES: InsertMasterScriptFormValues = {
  name: "",
  active: true,
  allow_trade: true,
  lpt: "",
  ask: "",
  bid: "",
  segment: "",
  exchange: "",
  country: "",
};

function InsertMasterScript() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const segments = useAppSelector(
    (state) => state.CommonDataStore.dataSegment ?? []
  );
  const exchanges = useAppSelector(
    (state) => state.CommonDataStore.dataExchange ?? []
  );
  const countries = useAppSelector(
    (state) => state.CommonDataStore.dataCountry ?? []
  );

  const {
    onPostMasterScript,
    MasterScriptLoadingPost,
    MasterScriptPostresult,
    setMasterScriptPostResult,
    MasterScriptPostError,
    setMasterScriptPostError,
  } = usePostMasterScript();

  const {
    getAllSegment,
    segmentfetchLoading,
    getsegmentResult,
    getsegmentError,
    setSegmentFetchAllError,
  } = useGetAllSegment();

  const {
    getAlExchange,
    ExchnageLoadingGe,
    ExchangeAllGetresult,
    ExchnageGetError,
    setExchangeGetError,
  } = useGetAllExchange();

  const {
    getAllCountries,
    loading: countriesLoading,
    result: countriesResult,
    CountryError,
    setCountryError,
  } = useGetAllCountry();

  const lastSubmittedNameRef = useRef<string>("");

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

  useEffect(() => {
    getAllSegment();
    getAlExchange();
    getAllCountries();
  }, [getAllSegment, getAlExchange, getAllCountries]);

  const isPostSuccess = Boolean(
    MasterScriptPostresult &&
      MasterScriptPostresult.status &&
      (MasterScriptPostresult.code === 200 ||
        MasterScriptPostresult.code === 201)
  );

  const submitErrors = useMemo<string[]>(() => {
    if (MasterScriptPostError) {
      return extractErrorMessages(MasterScriptPostError);
    }

    if (MasterScriptPostresult && !isPostSuccess) {
      return extractErrorMessages(
        MasterScriptPostresult.error,
        MasterScriptPostresult.message
      );
    }

    return [];
  }, [
    MasterScriptPostError,
    MasterScriptPostresult,
    isPostSuccess,
    extractErrorMessages,
  ]);

  const segmentFetchErrors = useMemo<string[]>(() => {
    if (getsegmentError) {
      return extractErrorMessages(getsegmentError);
    }

    if (
      getsegmentResult &&
      !Array.isArray(getsegmentResult) &&
      (!getsegmentResult.status || getsegmentResult.code !== 200)
    ) {
      return extractErrorMessages(
        getsegmentResult.error,
        getsegmentResult.message
      );
    }

    return [];
  }, [getsegmentError, getsegmentResult, extractErrorMessages]);

  const exchangeFetchErrors = useMemo<string[]>(() => {
    if (ExchnageGetError) {
      return extractErrorMessages(ExchnageGetError);
    }

    if (
      ExchangeAllGetresult &&
      !Array.isArray(ExchangeAllGetresult) &&
      (!ExchangeAllGetresult.status || ExchangeAllGetresult.code !== 200)
    ) {
      return extractErrorMessages(
        ExchangeAllGetresult.error,
        ExchangeAllGetresult.message
      );
    }

    return [];
  }, [ExchnageGetError, ExchangeAllGetresult, extractErrorMessages]);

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

  const segmentOptions: Option[] = useMemo(
    () =>
      segments.map((segment) => ({
        value: segment.id,
        label: segment.active
          ? segment.name
          : `${segment.name} (${t("dashboard_status_inactive")})`,
      })),
    [segments, t]
  );

  const exchangeOptions: Option[] = useMemo(
    () =>
      exchanges.map((exchange) => ({
        value: exchange.id,
        label: exchange.active
          ? exchange.name
          : `${exchange.name} (${t("dashboard_status_inactive")})`,
      })),
    [exchanges, t]
  );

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

  const validationSchema = useMemo(() => {
    const numberField = (requiredMsg: string, invalidMsg: string) =>
      Yup.number()
        .transform((value, originalValue) =>
          String(originalValue ?? "").trim() === "" ? undefined : value
        )
        .typeError(invalidMsg)
        .required(requiredMsg)
        .min(0, invalidMsg);

    const idField = (requiredMsg: string) =>
      Yup.number()
        .typeError(requiredMsg)
        .required(requiredMsg)
        .integer(requiredMsg)
        .positive(requiredMsg);

    return Yup.object({
      name: Yup.string().trim().required(t("master_script_name_required")),
      active: Yup.boolean().required(),
      allow_trade: Yup.boolean().required(),
      lpt: numberField(
        t("master_script_lpt_required"),
        t("master_script_lpt_invalid")
      ),
      ask: numberField(
        t("master_script_ask_required"),
        t("master_script_ask_invalid")
      ),
      bid: numberField(
        t("master_script_bid_required"),
        t("master_script_bid_invalid")
      ),
      segment: idField(t("master_script_segment_required")),
      exchange: idField(t("master_script_exchange_required")),
      country: idField(t("master_script_country_required")),
    });
  }, [t]);

  const formik = useFormik<InsertMasterScriptFormValues>({
    initialValues: INITIAL_VALUES,
    validationSchema,
    onSubmit: (values) => {
      const trimmedName = values.name.trim();
      lastSubmittedNameRef.current = trimmedName;
      onPostMasterScript({
        name: trimmedName,
        active: values.active,
        allow_trade: values.allow_trade,
        lpt: Number(values.lpt),
        ask: Number(values.ask),
        bid: Number(values.bid),
        segment: Number(values.segment),
        exchange: Number(values.exchange),
        country: Number(values.country),
      });
    },
  });

  const { resetForm } = formik;

  useEffect(() => {
    if (segmentFetchErrors.length === 0) return;
    showErrorToasts(segmentFetchErrors);
  }, [segmentFetchErrors, showErrorToasts]);

  useEffect(() => {
    if (exchangeFetchErrors.length === 0) return;
    showErrorToasts(exchangeFetchErrors);
  }, [exchangeFetchErrors, showErrorToasts]);

  useEffect(() => {
    if (countryFetchErrors.length === 0) return;
    showErrorToasts(countryFetchErrors);
  }, [countryFetchErrors, showErrorToasts]);

  useEffect(() => {
    if (submitErrors.length === 0) return;
    showErrorToasts(submitErrors);
  }, [submitErrors, showErrorToasts]);

  useEffect(() => {
    if (!MasterScriptPostresult || !isPostSuccess) return;

    const createdName =
      MasterScriptPostresult.data?.name ?? lastSubmittedNameRef.current ?? "";
    const successMessage =
      MasterScriptPostresult.message?.trim() ||
      t("master_script_created_toast", { name: createdName });

    toast.success(successMessage, { toastId: successMessage });
    setMasterScriptPostResult(null);
    setMasterScriptPostError(null);
    lastSubmittedNameRef.current = "";
    resetForm({ values: INITIAL_VALUES });
  }, [
    MasterScriptPostresult,
    isPostSuccess,
    resetForm,
    setMasterScriptPostError,
    setMasterScriptPostResult,
    t,
  ]);

  const handleDismissSubmitErrors = () => {
    setMasterScriptPostError(null);
    setMasterScriptPostResult(null);
  };

  const handleBack = () => {
    if (MasterScriptLoadingPost) return;
    navigate("/home/master-script");
  };

  const handleReset = () => {
    if (MasterScriptLoadingPost) return;
    handleDismissSubmitErrors();
    resetForm({ values: INITIAL_VALUES });
  };

  const isAnyLookupLoading =
    segmentfetchLoading || ExchnageLoadingGe || countriesLoading;

  const segmentHelperText =
    formik.touched.segment && formik.errors.segment
      ? formik.errors.segment
      : segmentfetchLoading
        ? t("master_script_segments_loading")
        : segmentFetchErrors.length === 0 && segmentOptions.length === 0
          ? t("master_script_segments_empty")
          : undefined;

  const exchangeHelperText =
    formik.touched.exchange && formik.errors.exchange
      ? formik.errors.exchange
      : ExchnageLoadingGe
        ? t("master_script_exchanges_loading")
        : exchangeFetchErrors.length === 0 && exchangeOptions.length === 0
          ? t("master_script_exchanges_empty")
          : undefined;

  const countryHelperText =
    formik.touched.country && formik.errors.country
      ? formik.errors.country
      : countriesLoading
        ? t("master_script_countries_loading")
        : countryFetchErrors.length === 0 && countryOptions.length === 0
          ? t("master_script_countries_empty")
          : undefined;

  return (
    <div className="dashboard-page">
      <Paper className="dashboard-page-header" elevation={0}>
        <div className="dashboard-page-header-copy">
          <p className="dashboard-eyebrow">{t("master_script_eyebrow")}</p>
          <h2>{t("master_script_insert_title")}</h2>
          <p className="dashboard-subtitle">
            {t("master_script_insert_subtitle")}
          </p>
        </div>
        <div className="dashboard-page-header-actions">
          <AppButton
            type="button"
            variant="outlined"
            startIcon={<ChevronLeftIcon fontSize="small" />}
            disabled={MasterScriptLoadingPost}
            onClick={handleBack}
            className="dashboard-btn-outlined"
          >
            {t("master_script_back_button")}
          </AppButton>
        </div>
      </Paper>

      <Paper className="dashboard-panel dashboard-profile-panel" elevation={0}>
        <form
          onSubmit={formik.handleSubmit}
          noValidate
          className="dashboard-dialog-form"
          style={{ padding: 0 }}
        >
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

          {segmentFetchErrors.length > 0 && (
            <Alert
              severity="error"
              action={
                <AppButton
                  type="button"
                  size="small"
                  color="inherit"
                  disabled={segmentfetchLoading}
                  onClick={() => {
                    setSegmentFetchAllError(null);
                    getAllSegment();
                  }}
                >
                  {t("master_script_retry_button")}
                </AppButton>
              }
            >
              {segmentFetchErrors.length === 1 ? (
                segmentFetchErrors[0]
              ) : (
                <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                  {segmentFetchErrors.map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                </Box>
              )}
            </Alert>
          )}

          {exchangeFetchErrors.length > 0 && (
            <Alert
              severity="error"
              action={
                <AppButton
                  type="button"
                  size="small"
                  color="inherit"
                  disabled={ExchnageLoadingGe}
                  onClick={() => {
                    setExchangeGetError(null);
                    getAlExchange();
                  }}
                >
                  {t("master_script_retry_button")}
                </AppButton>
              }
            >
              {exchangeFetchErrors.length === 1 ? (
                exchangeFetchErrors[0]
              ) : (
                <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                  {exchangeFetchErrors.map((err) => (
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
                  onClick={() => {
                    setCountryError(null);
                    getAllCountries();
                  }}
                >
                  {t("master_script_retry_button")}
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

          <div className="dashboard-profile-grid">
            <AppTextField
              fullWidth
              autoFocus
              required
              size="small"
              id="insert-master-script-name"
              name="name"
              disabled={MasterScriptLoadingPost}
              label={t("master_script_field_name")}
              placeholder={t("master_script_field_name_placeholder")}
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
              id="insert-master-script-segment"
              name="segment"
              label={t("master_script_field_segment")}
              options={segmentOptions}
              value={formik.values.segment}
              disabled={
                MasterScriptLoadingPost ||
                segmentfetchLoading ||
                segmentOptions.length === 0
              }
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              error={formik.touched.segment && Boolean(formik.errors.segment)}
              helperText={segmentHelperText}
              MenuProps={DROPDOWN_MENU_PROPS}
              endAdornment={
                segmentfetchLoading ? (
                  <CircularProgress size={16} sx={{ mr: 2.5 }} />
                ) : undefined
              }
            />

            <AppSelect
              fullWidth
              required
              size="small"
              id="insert-master-script-exchange"
              name="exchange"
              label={t("master_script_field_exchange")}
              options={exchangeOptions}
              value={formik.values.exchange}
              disabled={
                MasterScriptLoadingPost ||
                ExchnageLoadingGe ||
                exchangeOptions.length === 0
              }
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              error={formik.touched.exchange && Boolean(formik.errors.exchange)}
              helperText={exchangeHelperText}
              MenuProps={DROPDOWN_MENU_PROPS}
              endAdornment={
                ExchnageLoadingGe ? (
                  <CircularProgress size={16} sx={{ mr: 2.5 }} />
                ) : undefined
              }
            />

            <AppSelect
              fullWidth
              required
              size="small"
              id="insert-master-script-country"
              name="country"
              label={t("master_script_field_country")}
              options={countryOptions}
              value={formik.values.country}
              disabled={
                MasterScriptLoadingPost ||
                countriesLoading ||
                countryOptions.length === 0
              }
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              error={formik.touched.country && Boolean(formik.errors.country)}
              helperText={countryHelperText}
              MenuProps={DROPDOWN_MENU_PROPS}
              endAdornment={
                countriesLoading ? (
                  <CircularProgress size={16} sx={{ mr: 2.5 }} />
                ) : undefined
              }
            />

            <AppTextField
              fullWidth
              required
              size="small"
              type="number"
              id="insert-master-script-lpt"
              name="lpt"
              disabled={MasterScriptLoadingPost}
              label={t("master_script_field_lpt")}
              placeholder={t("master_script_field_lpt_placeholder")}
              value={formik.values.lpt}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              error={formik.touched.lpt && Boolean(formik.errors.lpt)}
              helperText={formik.touched.lpt && formik.errors.lpt}
              slotProps={{ htmlInput: { step: "any", min: 0 } }}
            />

            <AppTextField
              fullWidth
              required
              size="small"
              type="number"
              id="insert-master-script-ask"
              name="ask"
              disabled={MasterScriptLoadingPost}
              label={t("master_script_field_ask")}
              placeholder={t("master_script_field_ask_placeholder")}
              value={formik.values.ask}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              error={formik.touched.ask && Boolean(formik.errors.ask)}
              helperText={formik.touched.ask && formik.errors.ask}
              slotProps={{ htmlInput: { step: "any", min: 0 } }}
            />

            <AppTextField
              fullWidth
              required
              size="small"
              type="number"
              id="insert-master-script-bid"
              name="bid"
              disabled={MasterScriptLoadingPost}
              label={t("master_script_field_bid")}
              placeholder={t("master_script_field_bid_placeholder")}
              value={formik.values.bid}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              error={formik.touched.bid && Boolean(formik.errors.bid)}
              helperText={formik.touched.bid && formik.errors.bid}
              slotProps={{ htmlInput: { step: "any", min: 0 } }}
            />
          </div>

          <div className="dashboard-profile-grid">
            <div className="dashboard-dialog-status-row">
              <span className="dashboard-dialog-status-label">
                {t("master_script_field_active")}
              </span>
              <FormControlLabel
                control={
                  <Switch
                    id="insert-master-script-active"
                    name="active"
                    color="success"
                    disabled={MasterScriptLoadingPost}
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

            <div className="dashboard-dialog-status-row">
              <span className="dashboard-dialog-status-label">
                {t("master_script_field_allow_trade")}
              </span>
              <FormControlLabel
                control={
                  <Switch
                    id="insert-master-script-allow-trade"
                    name="allow_trade"
                    color="success"
                    disabled={MasterScriptLoadingPost}
                    checked={formik.values.allow_trade}
                    onChange={(_, checked) =>
                      formik.setFieldValue("allow_trade", checked)
                    }
                  />
                }
                label={
                  formik.values.allow_trade
                    ? t("master_script_yes")
                    : t("master_script_no")
                }
                className="dashboard-dialog-status-control"
              />
            </div>
          </div>

          <Divider className="dashboard-divider" />

          <div className="dashboard-profile-actions">
            <AppButton
              type="button"
              variant="outlined"
              disabled={MasterScriptLoadingPost}
              onClick={handleReset}
              className="dashboard-btn-outlined"
            >
              {t("master_script_reset_button")}
            </AppButton>
            <AppButton
              type="submit"
              variant="contained"
              loading={MasterScriptLoadingPost}
              disabled={MasterScriptLoadingPost || isAnyLookupLoading}
              className="dashboard-btn-primary"
            >
              {t("master_script_submit_button")}
            </AppButton>
          </div>
        </form>
      </Paper>
    </div>
  );
}

export default InsertMasterScript;
