import { useEffect } from "react";
import { useFormik } from "formik";
import { Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import {
  signInInitialValues,
  signInValidationSchema,
} from "../../util/validation/signin";
import "../../design/page/sign/index.scss";
import { AppButton } from "../../component/core/AppButton";
import { AppTextField } from "../../component/core/AppTextField";
import { useSignUp } from "../../services/AuthServices/useSignIn";
import { isStringArray } from "../../util";
import { useAppSelector } from "../../store";

function SignIn() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { loading, onVerifyCredentials, result } = useSignUp();

  const formik = useFormik({
    initialValues: signInInitialValues,
    validationSchema: signInValidationSchema,
    onSubmit: (values) => {
      const username = values.username.trim();
      window.localStorage.setItem("username", username);
      onVerifyCredentials({ username, password: values.password });
    },
  });

  const { setFieldValue, values } = formik;
  const token = useAppSelector((state) => state.userStore.data?.token);

  useEffect(() => {
    if (token) {
      navigate("/home", { replace: true });
    }
  }, [token, navigate]);

  useEffect(() => {
    if (!result) return;

    if (result.code === 200) {
      const username = values.username.trim();
      window.localStorage.setItem("username", username);
      navigate("/verify-otp", {
        state: {
          requestId: result.requestId,
          userId: result.userId,
          sessionId: result.sessionId,
          username,
        },
      });
    } else if (result.error) {
      window.localStorage.setItem("username", "");
      setFieldValue("password", "");
      setFieldValue("username", "");
      if (isStringArray(result.error)) {
        result.error.forEach((err) => {
          toast.error(err);
        });
      } else if (typeof result.error === "string") {
        toast.error(result.error);
      }
    }
  }, [result, navigate, setFieldValue, values.username]);

  return (
    <main className="sign-page">
      <Paper className="sign-panel" elevation={0}>
        <div className="sign-copy">
          <p className="sign-eyebrow">{t("welcome_back")}</p>
          <h1>{t("signinTitle")}</h1>
        </div>

        <form className="sign-form" onSubmit={formik.handleSubmit} noValidate>
          <AppTextField
            disabled={loading}
            fullWidth
            id="username"
            name="username"
            label={t("signinTitle_username")}
            value={formik.values.username}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            error={formik.touched.username && Boolean(formik.errors.username)}
            helperText={formik.touched.username && formik.errors.username}
          />

          <AppTextField
            disabled={loading}
            fullWidth
            id="password"
            name="password"
            label={t("signinTitle_password")}
            type="password"
            value={formik.values.password}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            error={formik.touched.password && Boolean(formik.errors.password)}
            helperText={formik.touched.password && formik.errors.password}
          />

          <AppButton
            loading={loading}
            fullWidth
            size="large"
            type="submit"
            variant="contained"
          >
            {t("signinTitle_Submit")}
          </AppButton>
        </form>
      </Paper>
    </main>
  );
}

export default SignIn;
