import { useCallback, useState } from "react";
import { GetAllCountriesUrl } from "../../../api/webEndpoint";
import { X_API_KEY } from "../../../util/constant";

import useAxiosAuth from "../../../hooks/useAxiosAuth";
import type { interfaceCountryUpdate } from "../../../types/response/Country/interfaceCountryUpdate";

export const useUpdateCountry = () => {
  const api = useAxiosAuth();
  const [result, setResult] = useState<interfaceCountryUpdate | null>(null);
  const [error, setError] = useState<string | string[] | null>(null);
  const [loading, setLoading] = useState(false);

  const updateCountry = useCallback(
    ({ id, name, active }: { id: number; name: string; active: boolean }) => {
      setLoading(true);
      setError(null);
      setResult(null);

      const data = {
        
        name:name,
        active:active,
      };
      const url = `${GetAllCountriesUrl}/${id}`;
      api
        .put(url, data, {
          headers: {
            "internal-x-key": X_API_KEY,
          },
        })
        .then((response) => {
          const responseData = response?.data as interfaceCountryUpdate;
          setResult(responseData);
        })
        .catch((err) => {
          setResult(null);

          const responseData = err?.response?.data as
            | interfaceCountryUpdate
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
    },
    [api]
  );

  return {
    onUpdate: updateCountry,
    onUpdateLoading: loading,
    onUpdateResult: result,
    setOnUpdateResult: setResult,
    UpdateCountryError: error,
    setCountryUpdateError: setError,
  };
};
