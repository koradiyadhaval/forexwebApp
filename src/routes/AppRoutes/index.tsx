import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Paper } from "@mui/material";
import SignIn from "../../pages/SignIn";
import VerifyOtp from "../../pages/VerifyOtp";
import { AppButton } from "../../component/core/AppButton";
import { useAppDispatch, useAppSelector } from "../../store";
import { clearUserData } from "../../store/features/userStore";

function AuthenticatedHome() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.userStore.data);

  if (!user?.token) {
    return <Navigate to="/sign-in" replace />;
  }

  return (
    <main className="sign-page">
      <Paper className="sign-panel" elevation={0}>
        <div className="sign-copy">
          <p className="sign-eyebrow">Authenticated</p>
          <h1>Welcome{user.fullname ? `, ${user.fullname}` : ""}</h1>
        </div>
        <AppButton
          fullWidth
          size="large"
          variant="contained"
          onClick={() => {
            window.localStorage.removeItem("username");
            dispatch(clearUserData());
          }}
        >
          Sign Out
        </AppButton>
      </Paper>
    </main>
  );
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/sign-in" replace />} />
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/home" element={<AuthenticatedHome />} />
        <Route path="*" element={<Navigate to="/sign-in" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export { AppRoutes };
