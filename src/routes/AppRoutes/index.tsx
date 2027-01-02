import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import SignIn from "../../pages/SignIn";
import VerifyOtp from "../../pages/VerifyOtp";
import Home from "../../pages/Home";
import DashboardOverview from "../../pages/Home/Overview";
import MasterScript from "../../pages/Home/MasterScript";
import InsertMasterScript from "../../pages/Home/MasterScript/insertmasterscript";
import Account from "../../pages/Home/Account";
import Manage from "../../pages/Home/Manage";
import MyProfile from "../../pages/Home/MyProfile";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/sign-in" replace />} />
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/home" element={<Home />}>
          <Route index element={<DashboardOverview />} />
          <Route path="master-script" element={<MasterScript />} />
          <Route path="master-script/insert" element={<InsertMasterScript />} />
          <Route path="account" element={<Account />} />
          <Route path="manage" element={<Manage />} />
          <Route path="my-profile" element={<MyProfile />} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Route>
        <Route path="*" element={<Navigate to="/sign-in" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export { AppRoutes };
