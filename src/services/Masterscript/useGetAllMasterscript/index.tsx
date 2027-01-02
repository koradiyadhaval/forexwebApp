import { useCallback,   useState } from "react";
import { GetAllMasterscriptUrl,   } from "../../../api/webEndpoint";
import { X_API_KEY } from "../../../util/constant";
import useAxiosAuth from "../../../hooks/useAxiosAuth";
import type { InterfaceMasterScriptresponse } from "../../../types/response/Masterscript/interfaceMasterScriptresponse";
 
export const useGetAllMasterscript = () => {
  const api = useAxiosAuth();
  const [result, setResult] = useState<InterfaceMasterScriptresponse | null>(null);
  const [error, setError] = useState<string | string[] | null>(null);
  const [loading, setLoading] = useState(false);
 
  const getAllMasterscripts = useCallback(() => {
    setLoading(true);
    setError(null);
    setResult(null);

    api
      .get(GetAllMasterscriptUrl, {
        headers: {
          "internal-x-key": X_API_KEY,
        },
      })
      .then((response) => {
        const responseData = response?.data as InterfaceMasterScriptresponse | undefined;
        if (!responseData || typeof responseData !== "object") {
          setError("error_something_wrong");
          return;
        }
        setResult(responseData);
      })
      .catch((err) => {
        setResult(null);

        const responseData = err?.response?.data as
          | InterfaceMasterScriptresponse
          | undefined;

        if (responseData?.message) {
          setError(responseData.message);
        } else if (responseData?.error) {
          setError(responseData.error);
        } else {
          setError("error_something_wrong");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [api]);

  return {
    getAllMasterscript: getAllMasterscripts,
    masterscriptfetchLoading: loading,
    getmasterscriptResult: result,
    getmasterscriptError: error,
    setMasterscriptFetchAllError: setError,
  };
};
