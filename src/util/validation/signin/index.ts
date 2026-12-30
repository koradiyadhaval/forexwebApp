import * as Yup from "yup";

export type SignInFormValues = {
  username: string;
  password: string;
};

export const signInInitialValues: SignInFormValues = {
  username: "",
  password: "",
};

export const signInValidationSchema = Yup.object({
  username: Yup.string()
    .trim()
    .min(3, "User name must be at least 3 characters")
    .required("User name is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
});
