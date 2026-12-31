import { useCallback, useState } from "react";
import api from "../../../api";
import { GetAllBrokers } from "../../../api/webEndpoint";
import { X_API_KEY } from "../../../util/constant";
import type {
  interfaceBrokerAll,
  interfaceBrokerAllDaum,
} from "../../../types/response/broker/interfaceBrokerAll";

export const useGetAllBrokers = () => {
  const [result, setResult] = useState<interfaceBrokerAllDaum[]>([]);
  const [error, setError] = useState<string | string[] | null>(null);
  const [loading, setLoading] = useState(false);

  const getAllBrokers = useCallback(() => {
    setLoading(true);
    setError(null);

    api
      .get(GetAllBrokers,{
        headers: {
          "internal-x-key": X_API_KEY,
        }
      })
      .then((response) => {
        const responseData = response?.data as
          | interfaceBrokerAll
          | interfaceBrokerAllDaum[]
          | undefined;

        if (Array.isArray(responseData)) {
          setResult(responseData);
          return;
        }

        if (
          !responseData ||
          !responseData.status ||
          (responseData.code !== undefined && responseData.code !== 200)
        ) {
          setResult([]);
          if (
            Array.isArray(responseData?.error) &&
            responseData.error.length > 0
          ) {
            setError(responseData.error);
          } else if (
            typeof responseData?.error === "string" &&
            responseData.error
          ) {
            setError(responseData.error);
          } else {
            setError(responseData?.message ?? "error_something_wrong");
          }
          return;
        }

        setResult(Array.isArray(responseData.data) ? responseData.data : []);
      })
      .catch((err) => {
        setResult([]);
        const errData = err?.response?.data as
          | Partial<interfaceBrokerAll>
          | undefined;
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

  return { getAllBrokers, loading, result, error };
};
