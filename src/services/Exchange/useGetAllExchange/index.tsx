import { useCallback, useEffect, useState } from "react";
import { GetAllExchangeUrl } from "../../../api/webEndpoint";
import { X_API_KEY } from "../../../util/constant";
import { useAppDispatch } from "../../../store";
import { setExchangeData } from "../../../store/features/CommonData";
import type { interfaceGetAllExchange } from "../../../types/response/exchange/interfaceGetAllExchange";
import useAxiosAuth from "../../../hooks/useAxiosAuth";

export const useGetAllExchange = () => {
  const api = useAxiosAuth();
  const [result, setResult] = useState<interfaceGetAllExchange | null>(null);
  const [error, setError] = useState<string | string[] | null>(null);
  const [loading, setLoading] = useState(false);

  const dispatch = useAppDispatch();

  useEffect(() => {
    if (result?.data?.length && result.data.length > 0) {
      dispatch(setExchangeData(result.data));
    } else {
      dispatch(setExchangeData([]));
    }
  }, [dispatch, result]);

  const getAllExchanges = useCallback(() => {
    setLoading(true);
    setError(null);
    setResult(null);

    api
      .get(GetAllExchangeUrl, {
        headers: {
          "internal-x-key": X_API_KEY,
        },
      })
      .then((response) => {
        const responseData = response?.data as interfaceGetAllExchange;
        setResult(responseData);
      })
      .catch((err) => {
        setResult(null);

        const responseData = err?.response?.data as
          | interfaceGetAllExchange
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
    getAlExchange: getAllExchanges,
    ExchnageLoadingGe: loading,
    ExchangeAllGetresult: result,
    ExchnageGetError: error,
    setExchangeGetError: setError,
  };
};
