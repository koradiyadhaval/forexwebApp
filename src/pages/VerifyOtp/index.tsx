import { useEffect, useMemo } from "react";
import { useFormik } from "formik";
import { Paper } from "@mui/material";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import {
  verifyOtpInitialValues,
  verifyOtpValidationSchema,
} from "../../util/validation/VerifyOtp";
import "../../design/page/VerifyOtp/index.scss";
import { AppButton } from "../../component/core/AppButton";
import { AppTextField } from "../../component/core/AppTextField";
import { useVerifyOtp } from "../../services/AuthServices/useVerifyOtp";
import { isStringArray } from "../../util";
import { useAppDispatch } from "../../store";
import { setUserData } from "../../store/features/userStore";

type VerifyOtpLocationState = {
  requestId?: string;
  sessionId: string;
  userId: string;
  username?: string;
};

function VerifyOtp() {
  const { t } = useTranslation();
  const { loading, onVerifyCredentials, result } = useVerifyOtp();
  const dispatch = useAppDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  const locationState = location.state as VerifyOtpLocationState | null;

  const username = useMemo(() => {
    return locationState?.username ?? window.localStorage.getItem("username") ?? "";
  }, [locationState?.username]);

  const formik = useFormik({
    initialValues: verifyOtpInitialValues,
    validationSchema: verifyOtpValidationSchema,
    onSubmit: (values) => {
      onVerifyCredentials({
        sessionid: locationState?.sessionId ?? "",
        otp: values.otp,
        userid: locationState?.userId ?? "",
      });
    },
  });

  const { setFieldValue } = formik;

  useEffect(() => {
    if (!result) return;

    if (result.status && result.code === 200 && result.data) {
      dispatch(setUserData(result.data));
      navigate("/home", { replace: true });
    } else if (result.error) {
      setFieldValue("otp", "");
      if (isStringArray(result.error)) {
        result.error.forEach((err) => {
          toast.error(err);
        });
      } else if (typeof result.error === "string") {
        toast.error(result.error);
      }
    }
  }, [result, dispatch, navigate, setFieldValue]);

  if (!username) {
    return <Navigate to="/sign-in" replace />;
  }

  return (
    <main className="verify-otp-page">
      <Paper className="verify-otp-panel" elevation={0}>
        <div className="verify-otp-copy">
          <p className="verify-otp-eyebrow">{t("verify_otp_eyebrow")}</p>
          <h1>{t("verify_otp_title")}</h1>
          <p className="verify-otp-user">
            {t("verify_otp_current_user", { username })}
          </p>
        </div>

        <form
          className="verify-otp-form"
          onSubmit={formik.handleSubmit}
          noValidate
        >
          <AppTextField
            fullWidth
            id="otp"
            name="otp"
            label={t("verify_otp_label")}
            slotProps={{
              htmlInput: {
                inputMode: "numeric",
                maxLength: 6,
              },
            }}
            value={formik.values.otp}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            error={formik.touched.otp && Boolean(formik.errors.otp)}
            helperText={formik.touched.otp && formik.errors.otp}
          />

          <AppButton
            loading={loading}
            fullWidth
            size="large"
            type="submit"
            variant="contained"
          >
            {t("verify_otp_submit")}
          </AppButton>
        </form>
      </Paper>
    </main>
  );
}

export default VerifyOtp;
