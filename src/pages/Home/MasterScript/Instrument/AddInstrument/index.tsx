import {
  Alert,
  Box,
  CircularProgress,
  Divider,
  Paper,
} from "@mui/material";
import { useFormik } from "formik";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import * as Yup from "yup";
import { AppButton } from "../../../../../component/core/AppButton";
import { AppSelect, type Option } from "../../../../../component/core/AppSelect";
import { AppTextField } from "../../../../../component/core/AppTextField";
import { useGetAllBrokers } from "../../../../../services/Broker/useGetAllBrokers";
import { useGetAllExchange } from "../../../../../services/Exchange/useGetAllExchange";
import { usePostInstrument } from "../../../../../services/Instrument/usePostInstrument";
import { useGetAllMasterscript } from "../../../../../services/Masterscript/useGetAllMasterscript";
import { useGetAllSegment } from "../../../../../services/Segment/useGetAllSegment";
import { useAppSelector } from "../../../../../store";
import type { InterfaceMasterScriptresponseDatum } from "../../../../../types/response/Masterscript/interfaceMasterScriptresponse";
import { isStringArray } from "../../../../../util";
import { ChevronLeftIcon } from "../../../drawerIcons";

interface AddInstrumentFormValues {
  instrument: string;
  masterscriptid: number | "";
  exchangeid: number | "";
  segmentid: number | "";
  Broker: number | "";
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

const INITIAL_VALUES: AddInstrumentFormValues = {
  instrument: "",
  masterscriptid: "",
  exchangeid: "",
  segmentid: "",
  Broker: "",
};

function AddInstrument() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const exchanges = useAppSelector(
    (state) => state.CommonDataStore.dataExchange ?? []
  );
  const segments = useAppSelector(
    (state) => state.CommonDataStore.dataSegment ?? []
  );
  const brokers = useAppSelector(
    (state) => state.CommonDataStore.dataBroker ?? []
  );

  const {
    onPostMasterScript: onPostInstrument,
    MasterScriptLoadingPost: instrumentLoadingPost,
    MasterScriptPostresult: instrumentPostResult,
    setMasterScriptPostResult: setInstrumentPostResult,
    MasterScriptPostError: instrumentPostError,
    setMasterScriptPostError: setInstrumentPostError,
  } = usePostInstrument();

  const {
    getAllMasterscript,
    masterscriptfetchLoading,
    getmasterscriptResult,
    getmasterscriptError,
    setMasterscriptFetchAllError,
  } = useGetAllMasterscript();

  const {
    getAlExchange,
    ExchnageLoadingGe,
    ExchangeAllGetresult,
    ExchnageGetError,
    setExchangeGetError,
  } = useGetAllExchange();

  const {
    getAllSegment,
    segmentfetchLoading,
    getsegmentResult,
    getsegmentError,
    setSegmentFetchAllError,
  } = useGetAllSegment();

  const {
    getAllBrokers,
    loading: brokersLoading,
    result: brokersResult,
    getAllBrokerError,
    setMyBrokerError,
  } = useGetAllBrokers();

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
    getAllMasterscript();
    getAlExchange();
    getAllSegment();
    getAllBrokers();
  }, [getAllMasterscript, getAlExchange, getAllSegment, getAllBrokers]);

  const masterScripts = useMemo<InterfaceMasterScriptresponseDatum[]>(() => {
    if (Array.isArray(getmasterscriptResult)) {
      return getmasterscriptResult;
    }
    if (
      getmasterscriptResult &&
      getmasterscriptResult.status &&
      getmasterscriptResult.code === 200 &&
      Array.isArray(getmasterscriptResult.data)
    ) {
      return getmasterscriptResult.data;
    }
    return [];
  }, [getmasterscriptResult]);

  const isPostSuccess = Boolean(
    instrumentPostResult &&
      instrumentPostResult.status &&
      (instrumentPostResult.code === 200 || instrumentPostResult.code === 201)
  );

  const submitErrors = useMemo<string[]>(() => {
    if (instrumentPostError) {
      return extractErrorMessages(instrumentPostError);
    }

    if (instrumentPostResult && !isPostSuccess) {
      return extractErrorMessages(
        instrumentPostResult.error,
        instrumentPostResult.message
      );
    }

    return [];
  }, [
    instrumentPostError,
    instrumentPostResult,
    isPostSuccess,
    extractErrorMessages,
  ]);

  const masterScriptFetchErrors = useMemo<string[]>(() => {
    if (getmasterscriptError) {
      return extractErrorMessages(getmasterscriptError);
    }

    if (
      getmasterscriptResult &&
      !Array.isArray(getmasterscriptResult) &&
      (!getmasterscriptResult.status || getmasterscriptResult.code !== 200)
    ) {
      return extractErrorMessages(
        getmasterscriptResult.error,
        getmasterscriptResult.message
      );
    }

    return [];
  }, [getmasterscriptError, getmasterscriptResult, extractErrorMessages]);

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

  const brokerFetchErrors = useMemo<string[]>(() => {
    if (getAllBrokerError) {
      return extractErrorMessages(getAllBrokerError);
    }

    if (
      brokersResult &&
      !Array.isArray(brokersResult) &&
      (!brokersResult.status || brokersResult.code !== 200)
    ) {
      return extractErrorMessages(brokersResult.error, brokersResult.message);
    }

    return [];
  }, [getAllBrokerError, brokersResult, extractErrorMessages]);

  const masterScriptOptions: Option[] = useMemo(
    () =>
      masterScripts.map((script) => ({
        value: script.id,
        label: script.active
          ? script.name
          : `${script.name} (${t("dashboard_status_inactive")})`,
      })),
    [masterScripts, t]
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

  const brokerOptions: Option[] = useMemo(
    () =>
      brokers.map((broker) => ({
        value: broker.id,
        label: broker.active
          ? broker.name
          : `${broker.name} (${t("dashboard_status_inactive")})`,
      })),
    [brokers, t]
  );

  const validationSchema = useMemo(() => {
    const idField = (requiredMsg: string) =>
      Yup.number()
        .typeError(requiredMsg)
        .required(requiredMsg)
        .integer(requiredMsg)
        .positive(requiredMsg);

    return Yup.object({
      instrument: Yup.string().trim().required(t("instrument_name_required")),
      masterscriptid: idField(t("instrument_master_script_required")),
      exchangeid: idField(t("instrument_exchange_required")),
      segmentid: idField(t("instrument_segment_required")),
      Broker: idField(t("instrument_broker_required")),
    });
  }, [t]);

  const formik = useFormik<AddInstrumentFormValues>({
    initialValues: INITIAL_VALUES,
    validationSchema,
    onSubmit: (values) => {
      const trimmedName = values.instrument.trim();
      lastSubmittedNameRef.current = trimmedName;
      onPostInstrument({
        instrument: trimmedName,
        masterscriptid: Number(values.masterscriptid),
        exchangeid: Number(values.exchangeid),
        segmentid: Number(values.segmentid),
        Broker: Number(values.Broker),
      });
    },
  });

  const { resetForm } = formik;

  useEffect(() => {
    if (masterScriptFetchErrors.length === 0) return;
    showErrorToasts(masterScriptFetchErrors);
  }, [masterScriptFetchErrors, showErrorToasts]);

  useEffect(() => {
    if (exchangeFetchErrors.length === 0) return;
    showErrorToasts(exchangeFetchErrors);
  }, [exchangeFetchErrors, showErrorToasts]);

  useEffect(() => {
    if (segmentFetchErrors.length === 0) return;
    showErrorToasts(segmentFetchErrors);
  }, [segmentFetchErrors, showErrorToasts]);

  useEffect(() => {
    if (brokerFetchErrors.length === 0) return;
    showErrorToasts(brokerFetchErrors);
  }, [brokerFetchErrors, showErrorToasts]);

  useEffect(() => {
    if (submitErrors.length === 0) return;
    showErrorToasts(submitErrors);
  }, [submitErrors, showErrorToasts]);

  useEffect(() => {
    if (!instrumentPostResult || !isPostSuccess) return;

    const createdName =
      instrumentPostResult.data?.instrument ??
      lastSubmittedNameRef.current ??
      "";
    const successMessage =
      instrumentPostResult.message?.trim() ||
      t("instrument_created_toast", { name: createdName });

    toast.success(successMessage, { toastId: successMessage });
    setInstrumentPostResult(null);
    setInstrumentPostError(null);
    lastSubmittedNameRef.current = "";
    resetForm({ values: INITIAL_VALUES });
  }, [
    instrumentPostResult,
    isPostSuccess,
    resetForm,
    setInstrumentPostError,
    setInstrumentPostResult,
    t,
  ]);

  const handleDismissSubmitErrors = () => {
    setInstrumentPostError(null);
    setInstrumentPostResult(null);
  };

  const handleBack = () => {
    if (instrumentLoadingPost) return;
    navigate("/home/master-script?tab=instrument");
  };

  const handleReset = () => {
    if (instrumentLoadingPost) return;
    handleDismissSubmitErrors();
    resetForm({ values: INITIAL_VALUES });
  };

  const isAnyLookupLoading =
    masterscriptfetchLoading ||
    ExchnageLoadingGe ||
    segmentfetchLoading ||
    brokersLoading;

  const masterScriptHelperText =
    formik.touched.masterscriptid && formik.errors.masterscriptid
      ? formik.errors.masterscriptid
      : masterscriptfetchLoading
        ? t("instrument_master_scripts_loading")
        : masterScriptFetchErrors.length === 0 &&
            masterScriptOptions.length === 0
          ? t("instrument_master_scripts_empty")
          : undefined;

  const exchangeHelperText =
    formik.touched.exchangeid && formik.errors.exchangeid
      ? formik.errors.exchangeid
      : ExchnageLoadingGe
        ? t("instrument_exchanges_loading")
        : exchangeFetchErrors.length === 0 && exchangeOptions.length === 0
          ? t("instrument_exchanges_empty")
          : undefined;

  const segmentHelperText =
    formik.touched.segmentid && formik.errors.segmentid
      ? formik.errors.segmentid
      : segmentfetchLoading
        ? t("instrument_segments_loading")
        : segmentFetchErrors.length === 0 && segmentOptions.length === 0
          ? t("instrument_segments_empty")
          : undefined;

  const brokerHelperText =
    formik.touched.Broker && formik.errors.Broker
      ? formik.errors.Broker
      : brokersLoading
        ? t("instrument_brokers_loading")
        : brokerFetchErrors.length === 0 && brokerOptions.length === 0
          ? t("instrument_brokers_empty")
          : undefined;

  return (
    <div className="dashboard-page">
      <Paper className="dashboard-page-header" elevation={0}>
        <div className="dashboard-page-header-copy">
          <p className="dashboard-eyebrow">{t("master_script_eyebrow")}</p>
          <h2>{t("instrument_add_title")}</h2>
          <p className="dashboard-subtitle">{t("instrument_add_subtitle")}</p>
        </div>
        <div className="dashboard-page-header-actions">
          <AppButton
            type="button"
            variant="outlined"
            startIcon={<ChevronLeftIcon fontSize="small" />}
            disabled={instrumentLoadingPost}
            onClick={handleBack}
            className="dashboard-btn-outlined"
          >
            {t("instrument_back_button")}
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

          {masterScriptFetchErrors.length > 0 && (
            <Alert
              severity="error"
              action={
                <AppButton
                  type="button"
                  size="small"
                  color="inherit"
                  disabled={masterscriptfetchLoading}
                  onClick={() => {
                    setMasterscriptFetchAllError(null);
                    getAllMasterscript();
                  }}
                >
                  {t("instrument_retry_button")}
                </AppButton>
              }
            >
              {masterScriptFetchErrors.length === 1 ? (
                masterScriptFetchErrors[0]
              ) : (
                <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                  {masterScriptFetchErrors.map((err) => (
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
                  {t("instrument_retry_button")}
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
                  {t("instrument_retry_button")}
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

          {brokerFetchErrors.length > 0 && (
            <Alert
              severity="error"
              action={
                <AppButton
                  type="button"
                  size="small"
                  color="inherit"
                  disabled={brokersLoading}
                  onClick={() => {
                    setMyBrokerError(null);
                    getAllBrokers();
                  }}
                >
                  {t("instrument_retry_button")}
                </AppButton>
              }
            >
              {brokerFetchErrors.length === 1 ? (
                brokerFetchErrors[0]
              ) : (
                <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                  {brokerFetchErrors.map((err) => (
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
              id="add-instrument-name"
              name="instrument"
              disabled={instrumentLoadingPost}
              label={t("instrument_field_name")}
              placeholder={t("instrument_field_name_placeholder")}
              value={formik.values.instrument}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              error={
                formik.touched.instrument && Boolean(formik.errors.instrument)
              }
              helperText={
                formik.touched.instrument && formik.errors.instrument
              }
            />

            <AppSelect
              fullWidth
              required
              size="small"
              id="add-instrument-masterscript"
              name="masterscriptid"
              label={t("instrument_field_master_script")}
              options={masterScriptOptions}
              value={formik.values.masterscriptid}
              disabled={
                instrumentLoadingPost ||
                masterscriptfetchLoading ||
                masterScriptOptions.length === 0
              }
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              error={
                formik.touched.masterscriptid &&
                Boolean(formik.errors.masterscriptid)
              }
              helperText={masterScriptHelperText}
              MenuProps={DROPDOWN_MENU_PROPS}
              endAdornment={
                masterscriptfetchLoading ? (
                  <CircularProgress size={16} sx={{ mr: 2.5 }} />
                ) : undefined
              }
            />

            <AppSelect
              fullWidth
              required
              size="small"
              id="add-instrument-exchange"
              name="exchangeid"
              label={t("instrument_field_exchange")}
              options={exchangeOptions}
              value={formik.values.exchangeid}
              disabled={
                instrumentLoadingPost ||
                ExchnageLoadingGe ||
                exchangeOptions.length === 0
              }
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              error={
                formik.touched.exchangeid && Boolean(formik.errors.exchangeid)
              }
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
              id="add-instrument-segment"
              name="segmentid"
              label={t("instrument_field_segment")}
              options={segmentOptions}
              value={formik.values.segmentid}
              disabled={
                instrumentLoadingPost ||
                segmentfetchLoading ||
                segmentOptions.length === 0
              }
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              error={
                formik.touched.segmentid && Boolean(formik.errors.segmentid)
              }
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
              id="add-instrument-broker"
              name="Broker"
              label={t("instrument_field_broker")}
              options={brokerOptions}
              value={formik.values.Broker}
              disabled={
                instrumentLoadingPost ||
                brokersLoading ||
                brokerOptions.length === 0
              }
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              error={formik.touched.Broker && Boolean(formik.errors.Broker)}
              helperText={brokerHelperText}
              MenuProps={DROPDOWN_MENU_PROPS}
              endAdornment={
                brokersLoading ? (
                  <CircularProgress size={16} sx={{ mr: 2.5 }} />
                ) : undefined
              }
            />
          </div>

          <Divider className="dashboard-divider" />

          <div className="dashboard-profile-actions">
            <AppButton
              type="button"
              variant="outlined"
              disabled={instrumentLoadingPost}
              onClick={handleReset}
              className="dashboard-btn-outlined"
            >
              {t("instrument_reset_button")}
            </AppButton>
            <AppButton
              type="submit"
              variant="contained"
              loading={instrumentLoadingPost}
              disabled={instrumentLoadingPost || isAnyLookupLoading}
              className="dashboard-btn-primary"
            >
              {t("instrument_submit_button")}
            </AppButton>
          </div>
        </form>
      </Paper>
    </div>
  );
}

export default AddInstrument;
