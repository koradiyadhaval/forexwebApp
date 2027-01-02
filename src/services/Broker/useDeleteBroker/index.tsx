import { useCallback, useState } from "react";
import {   GetAllBrokers,  } from "../../../api/webEndpoint";
import { X_API_KEY } from "../../../util/constant";
import useAxiosAuth from "../../../hooks/useAxiosAuth";
// import type { InterfacePostSegment } from "../../../types/response/Segment/interfaceFetchAllSegment/interfacePostSegment";
import type { InterfacePostBroker } from "../../../types/response/broker/interfacePostBroker";

export interface PostBrokerPayload {
id:number

}

const normalizeError = (
  value: unknown
): string | string[] | null => {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  if (Array.isArray(value)) {
    const messages = value
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
    return messages.length > 0 ? messages : null;
  }

  return null;
};

export const useDeleteBroker = () => {
  const api = useAxiosAuth();
  const [result, setResult] = useState<InterfacePostBroker | null>(null);
  const [error, setError] = useState<string | string[] | null>(null);
  const [loading, setLoading] = useState(false);

  const deleteBroker = useCallback(
    ({ id}: PostBrokerPayload) => {
      setLoading(true);
      setError(null);
      setResult(null);

 const url=GetAllBrokers+'/'+id
      api
        .delete(url,  {
          headers: {
            "internal-x-key": X_API_KEY,
          },
        })
        .then((response) => {
          const responseData = response?.data as
          | InterfacePostBroker
            | undefined;

          if (!responseData || typeof responseData !== "object") {
            setError("error_something_wrong");
            return;
          }

          setResult(responseData);
        })
        .catch((err) => {
          setResult(null);

          const responseData = err?.response?.data as
            | Partial<InterfacePostBroker>
            | undefined;

          const messageError = normalizeError(responseData?.message);
          const apiError = normalizeError(responseData?.error);

          if (messageError) {
            setError(messageError);
          } else if (apiError) {
            setError(apiError);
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
    onDeleteBroker: deleteBroker,
    BrokerLoadingDelete: loading,
    BrokerDeleteresult: result,
    setBrokerDeleteResult: setResult,
    BrokerDeleteError: error,
    setBrokerDeleteError: setError,
  };
};
