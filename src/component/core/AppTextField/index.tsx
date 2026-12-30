import React from "react";
import { TextField, type TextFieldProps } from "@mui/material";

interface CustomTextFieldProps extends Omit<TextFieldProps, "variant"> {
  variant?: "outlined" | "filled" | "standard";
}

export const AppTextField: React.FC<CustomTextFieldProps> = (props) => {
  return <TextField sx={props.sx} {...props} />;
};
