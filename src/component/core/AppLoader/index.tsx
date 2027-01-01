import { Box, CircularProgress, Paper, Typography, type SxProps, type Theme } from "@mui/material";

interface AppLoaderProps {
  message?: string;
  minHeight?: number | string;
  sx?: SxProps<Theme>;
}

export const AppLoader = ({
  message = "Loading...",
  minHeight = 320,
  sx,
}: AppLoaderProps) => {
  return (
    <Paper
      elevation={0}
      sx={{
        alignItems: "center",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 1,
        display: "flex",
        justifyContent: "center",
        minHeight,
        width: "100%",
        ...sx,
      }}
    >
      <Box sx={{ alignItems: "center", display: "grid", gap: 2, justifyItems: "center" }}>
        <CircularProgress size={52} thickness={4} />
        <Typography color="text.secondary" variant="body2">
          {message}
        </Typography>
      </Box>
    </Paper>
  );
};

export default AppLoader;
