import { useCallback, useState } from "react";
import { GetAllExchangeUrl, GetAllSegmentUrl } from "../../../api/webEndpoint";
import { X_API_KEY } from "../../../util/constant";
import useAxiosAuth from "../../../hooks/useAxiosAuth";
import type { interfacePostExchange } from "../../../types/response/exchange/interfacePostExchange";
import type { InterfacePostSegment } from "../../../types/response/Segment/interfaceFetchAllSegment/interfacePostSegment";

 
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

export const useUpdateSegment = () => {
  const api = useAxiosAuth();
  const [result, setResult] = useState<InterfacePostSegment | null>(null);
  const [error, setError] = useState<string | string[] | null>(null);
  const [loading, setLoading] = useState(false);

  const postExchange = useCallback(
    ({ name,  active,id }: {name:string;active:boolean,id:number}) => {
      setLoading(true);
      setError(null);
      setResult(null);

      const data = {
        name: name.trim(),
        
        active,
      };

      const url=GetAllSegmentUrl+"/"+id;
      api
        .put(url, data, {
          headers: {
            "internal-x-key": X_API_KEY,
          },
        })
        .then((response) => {
          const responseData = response?.data as
            | InterfacePostSegment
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
            | Partial<interfacePostExchange>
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
    onUpdateSegment: postExchange,
    SegmentLoadingUpdate: loading,
    SegmentUpdateResult: result,
    setSegmentUpdateResult: setResult,
    SegmentUpdateError: error,
    setSegmentUpdateError: setError,
  };
};
