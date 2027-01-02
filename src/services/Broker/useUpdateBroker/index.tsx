import { useCallback, useState } from "react";
import {   GetAllBrokers,  } from "../../../api/webEndpoint";
import { X_API_KEY } from "../../../util/constant";
import useAxiosAuth from "../../../hooks/useAxiosAuth";
import type { InterfacePostBroker } from "../../../types/response/broker/interfacePostBroker";

export interface PostBrokerPayload {
  id?:number
  name: string;
  fullname: string;
  support_email:string;
  image: string;
  active: boolean;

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

export const useUpdateBroker = () => {
  const api = useAxiosAuth();
  const [result, setResult] = useState<InterfacePostBroker | null>(null);
  const [error, setError] = useState<string | string[] | null>(null);
  const [loading, setLoading] = useState(false);

  const updateBroker = useCallback(
    ({ name, active ,image,fullname,support_email,id}: PostBrokerPayload) => {
      setLoading(true);
      setError(null);
      setResult(null);

      const data: PostBrokerPayload = {
        name: name.trim(),
        active,
        image: image,
        fullname: fullname.trim(),
        support_email: support_email.trim(),
        id:id

      };

      const url=GetAllBrokers+'/'+id

      api
        .put(url, data, {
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
    onUpdateBroker: updateBroker,
    BrokerLoadingUpdate: loading,
    BrokerUpdateresult: result,
    setBrokerUpdateResult: setResult,
    BrokerUpdateError: error,
    setBrokerUpdateError: setError,
  };
};
