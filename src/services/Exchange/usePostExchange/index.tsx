import { useCallback, useEffect, useState } from "react";
import { GetAllExchangeUrl } from "../../../api/webEndpoint";
import { X_API_KEY } from "../../../util/constant";
import { useAppDispatch } from "../../../store";
import { setExchangeData } from "../../../store/features/CommonData";
// import type { interfaceGetAllExchange } from "../../../types/response/exchange/interfaceGetAllExchange";
import useAxiosAuth from "../../../hooks/useAxiosAuth";
import type { interfacePostExchange } from "../../../types/response/exchange/interfaceGetAllExchange";

export const usePostExchange = () => {
  const api = useAxiosAuth();
  const [result, setResult] = useState<interfacePostExchange | null>(null);
  const [error, setError] = useState<string | string[] | null>(null);
  const [loading, setLoading] = useState(false);

  

  const getAllExchanges = useCallback(({name,country,active}:{name:string,country:number,active:boolean}) => {
    setLoading(true);
    setError(null);
    setResult(null);

    const data={name:name,country:country,active:active};
    api
      .post(GetAllExchangeUrl, data, {
        headers: {
          "internal-x-key": X_API_KEY,
        },
      })
      .then((response) => {
        const responseData = response?.data as interfacePostExchange;
        setResult(responseData);
      })
      .catch((err) => {
        setResult(null);

        const responseData = err?.response?.data as
            interfacePostExchange
         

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
    onPostExchnage: getAllExchanges,
    ExchnageLoadingPost: loading,
    ExchangePostresult: result,
    ExchnagePostError: error,
    setExchangePostError: setError,
  };
};
