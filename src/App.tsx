import { AppRoutes } from "./routes";
import "./design/index.scss";
import { ToastContainer } from "react-toastify";
import useAxiosAuth from "./hooks/useAxiosAuth";

function App() {
  useAxiosAuth();

  return (
    <>
      <AppRoutes />
      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
}

export default App;
