import { useCallback, useState } from "react";
import {    InstrumentUrl } from "../../../api/webEndpoint";
import { X_API_KEY } from "../../../util/constant";
import useAxiosAuth from "../../../hooks/useAxiosAuth";

import type { interfaceInsertInstrument } from "../../../types/response/instruments/interfaceInsertInstrument";

export interface PostInstrumentPayload {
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

export const useDeleteInstrument = () => {
  const api = useAxiosAuth();
  const [result, setResult] = useState<interfaceInsertInstrument | null>(null);
  const [error, setError] = useState<string | string[] | null>(null);
  const [loading, setLoading] = useState(false);

  const deleteInstrument = useCallback(
    ({  id}: PostInstrumentPayload) => {
      setLoading(true);
      setError(null);
      setResult(null);

   

      const url=InstrumentUrl+"/"+id;
      api
        .delete(url,   {
          headers: {
            "internal-x-key": X_API_KEY,
          },
        })
        .then((response) => {
          const responseData = response?.data as
            | interfaceInsertInstrument
            

          if (!responseData || typeof responseData !== "object") {
            setError("error_something_wrong");
            return;
          }

          setResult(responseData);
        })
        .catch((err) => {
          setResult(null);

          const responseData = err?.response?.data as
            | Partial<interfaceInsertInstrument>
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
    onDeleteInstrument: deleteInstrument,
    InstrumentLoadingDelete: loading,
    InstrumentDeleteresult: result,
    setInstrumentDeleteResult: setResult,
    InstrumentDeleteError: error,
    setInstrumentDeleteError: setError,
  };
};
