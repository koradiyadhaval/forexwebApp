import { useCallback, useEffect, useState } from "react";
import { GetAllCountriesUrl } from "../../../api/webEndpoint";
import { X_API_KEY } from "../../../util/constant";
import type { interfaceCountryAll } from "../../../types/response/Country/interfaceCountryAll";
import api from "../../../api";
import { useAppDispatch } from "../../../store";
import { setCountryData } from "../../../store/features/CommonData";
 
export const useGetAllCountry = () => {
  // const api = useAxiosAuth();
  const [result, setResult] = useState<interfaceCountryAll | null>();
  const [error, setError] = useState<string | string[] | null>(null);
  const [loading, setLoading] = useState(false);


    const dispatch = useAppDispatch();

    useEffect(() => {
      if (!result) return;
      if (result.data?.length && result.data.length > 0) {
        dispatch(setCountryData(result.data));
      } else {
        dispatch(setCountryData([]));
      }
    }, [dispatch, result]);

    

  const getAllCountries = useCallback(() => {
    setLoading(true);
    setError(null);


    api
      .get(GetAllCountriesUrl, {
        headers: {
          "internal-x-key": X_API_KEY,
        }
      })
      .then((response) => {
        const data = response?.data as interfaceCountryAll;
        setResult(data);

      })
      .catch((err) => {
        setResult(null);

        const responseData = err?.response?.data as
          | interfaceCountryAll
          | undefined;
        if (responseData) {
          setResult(responseData);
        }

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

  return { getAllCountries, loading, result, CountryError:error,setCountryError:setError };
};
