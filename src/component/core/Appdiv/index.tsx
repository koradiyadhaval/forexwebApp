import { Box } from "@mui/material";

interface AppDivProps {
  key?: string;
  className?: string;
  ref?: any;
  sx?: any;
  children?: any;
}

export const AppDiv = ({ key, className, ref, sx, children }: AppDivProps) => {
  return (
    <Box className={className} key={key} sx={sx} ref={ref}>
      {children ? children : null}
    </Box>
  );
};
