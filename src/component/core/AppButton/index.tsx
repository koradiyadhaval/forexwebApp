import { Button, type ButtonProps } from "@mui/material";
import type { ReactNode, Ref } from "react";

interface AppButtonProps extends ButtonProps {
  loading?: boolean;
  ref?: Ref<HTMLButtonElement>;
  children?: ReactNode;
}

export const AppButton = ({
  children,
  loading = false,
  disabled,
  sx,
  ...props
}: AppButtonProps) => {
  return (
    <Button
      {...props}
      disabled={disabled ?? false}
      loading={loading}
      sx={sx}
    >
      {children}
    </Button>
  );
};
