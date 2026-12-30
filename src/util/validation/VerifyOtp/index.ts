import * as Yup from "yup";

export type VerifyOtpFormValues = {
  otp: string;
};

export const verifyOtpInitialValues: VerifyOtpFormValues = {
  otp: "",
};

export const verifyOtpValidationSchema = Yup.object({
  otp: Yup.string()
    .matches(/^[0-9]{6}$/, "OTP must be 6 digits")
    .required("OTP is required"),
});
