import { useCallback, useEffect, useState } from "react";
import api from "../../../api";
import { GetAllBrokers } from "../../../api/webEndpoint";
import { X_API_KEY } from "../../../util/constant";
import type {
  interfaceBrokerAll,

} from "../../../types/response/broker/interfaceBrokerAll";
import { useAppDispatch } from "../../../store";
import { setBrokerData } from "../../../store/features/CommonData";

export const useGetAllBrokers = () => {
  const [result, setResult] = useState<interfaceBrokerAll | null>(null);
  const [error, setError] = useState<string | string[] | null>(null);
  const [loading, setLoading] = useState(false);

  const dispatch = useAppDispatch();

  useEffect(() => {
    if (result?.data?.length && result?.data?.length > 0) {
      dispatch(setBrokerData(result?.data));
    } else {
      dispatch(setBrokerData([]));
    }
  }, [result]);


  const getAllBrokers = useCallback(() => {
    setLoading(true);
    setError(null);
    setResult(null);
    api
      .get(GetAllBrokers, {
        headers: {
          "internal-x-key": X_API_KEY,
        },
      })
      .then((response) => {
        const responseData = response?.data as interfaceBrokerAll;

        setResult(responseData);
        
        if (responseData?.status == false) {
          if (responseData?.message) {
            setError(responseData?.message ?? "error_something_wrong");
          } else if (responseData?.error) {
            setError(responseData?.error ?? "error_something_wrong");
          }
        }
        // setResult(Array.isArray(responseData.data) ? responseData.data : []);
      })
      .catch((err) => {
        setResult(null);
        const errData = err?.response?.data as
          interfaceBrokerAll
          
        if (Array.isArray(errData?.error) && errData.error.length > 0) {
          setError(errData.error);
        } else if (typeof errData?.error === "string" && errData.error) {
          setError(errData.error);
        } else if (errData?.message) {
          setError(errData.message);
        } else {
          setError(err?.message ?? "error_something_wrong");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return { getAllBrokers, loading, result, getAllBrokerError:error,setMyBrokerError:setError };
};
