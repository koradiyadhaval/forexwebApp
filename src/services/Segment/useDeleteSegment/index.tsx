import { useCallback, useState } from "react";
import {   GetAllSegmentUrl } from "../../../api/webEndpoint";
import { X_API_KEY } from "../../../util/constant";
import useAxiosAuth from "../../../hooks/useAxiosAuth";
import type { InterfacePostSegment } from "../../../types/response/Segment/interfaceFetchAllSegment/interfacePostSegment";

  interface DeleteSegmentPayload {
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

export const useDeleteSegment = () => {
  const api = useAxiosAuth();
  const [result, setResult] = useState<InterfacePostSegment | null>(null);
  const [error, setError] = useState<string | string[] | null>(null);
  const [loading, setLoading] = useState(false);

  const deleteSegment = useCallback(
    ({ id }: DeleteSegmentPayload) => {
      setLoading(true);
      setError(null);
      setResult(null);

 

      const url=GetAllSegmentUrl+`/${id}`
      api
        .delete(url,  {
          headers: {
            "internal-x-key": X_API_KEY,
          },
        })
        .then((response) => {
          if (response?.status === 204) {
            setResult({
              code: 204,
              status: true,
              error: null,
            });
            return;
          }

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
             Partial<InterfacePostSegment>
          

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
    onDeleteSegment: deleteSegment,
    SegmentLoadingDelete: loading,
    SegmentDeleteresult: result,
    setSegmentDeleteResult: setResult,
    SegmentDeleteError: error,
    setSegmentDeleteError: setError,
  };
};
