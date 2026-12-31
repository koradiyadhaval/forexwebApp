import { useCallback, useState } from "react";
import useAxiosAuth from "../../../hooks/useAxiosAuth";
import { GetAllCountriesUrl } from "../../../api/webEndpoint";
import { X_API_KEY } from "../../../util/constant";
import type { interfaceCountryAll, interfaceCountryAllDaum } from "../../../types/response/Country/interfaceCountryAll";
import api from "../../../api";
export const useGetAllCountry = () => {
  // const api = useAxiosAuth();
  const [result, setResult] = useState<interfaceCountryAllDaum []>([]);
  const [error, setError] = useState<string | string[] | null>(null);
  const [loading, setLoading] = useState(false);

  const getAllCountries = useCallback(() => {
    setLoading(true);
    setError(null);

    api
      .get (GetAllCountriesUrl,{
        headers: {
          "internal-x-key": X_API_KEY,
        }
      })
      .then((response) => {
        const result=response?.data as interfaceCountryAll;
        if(result?.status===false){
          setError(result?.message ?? "error_something_wrong");
        }else if(result?.status===true && result?.data?.length && result?.data?.length>0){
          setResult(result?.data ?? []);
        }
        
      })
      .catch((err) => {
        if (err?.response?.data) {
          setResult(err.response.data);
        } else {
          setResult([]);
          setError(err?.message ?? "error_something_wrong");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [api]);

  return { getAllCountries, loading, result, error };
};
