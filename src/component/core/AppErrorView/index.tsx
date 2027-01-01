import { Alert, Box, Paper, SvgIcon, Typography } from "@mui/material";
// import type { TraderAccountError } from "../../../store/features/TraderAccount/userStoredata";
import { getErrorMessages } from "./utils";
import "../../../design/component/AppErrorView/index.scss";

interface AppErrorViewProps {
  error: string|string[]|null;
  title?: string;
}

export const AppErrorView = ({
  error,
  title = "Unable to load trading accounts",
}: AppErrorViewProps) => {
  const messages = getErrorMessages(error);

  if (messages.length === 0) {
    return null;
  }

  return (
    <Paper className="app-error-view" elevation={0}>
      <Box className="app-error-view__icon">
        <SvgIcon>
          <path d="M12 5.99 19.53 19H4.47L12 5.99M12 2 1 21h22L12 2zm-1 7h2v6h-2zm0 8h2v2h-2z" />
        </SvgIcon>
      </Box>

      <Box className="app-error-view__content">
        <Typography component="h2" variant="h6">
          {title}
        </Typography>

        <Alert severity="error" variant="outlined">
          {messages.length === 1 ? (
            messages[0]
          ) : (
            <Box component="ul" className="app-error-view__list">
              {messages.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </Box>
          )}
        </Alert>
      </Box>
    </Paper>
  );
};

export default AppErrorView;
