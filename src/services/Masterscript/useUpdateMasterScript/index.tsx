import { useCallback, useState } from "react";
import {   GetAllMasterscriptUrl, GetAllSegmentUrl } from "../../../api/webEndpoint";
import { X_API_KEY } from "../../../util/constant";
import useAxiosAuth from "../../../hooks/useAxiosAuth";
import type { interfaceInsertMasterscript } from "../../../types/response/Masterscript/interfaceInsertMasterscript";

export interface PostSegmentPayload {
  id:number;
  name: string;
  active: boolean;
  allow_trade:boolean;
  lpt:number;
  ask:number;
  bid:number;
  segment:number;
  exchange:number;
  country:number;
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

export const useUpdateMasterScript = () => {
  const api = useAxiosAuth();
  const [result, setResult] = useState<interfaceInsertMasterscript | null>(null);
  const [error, setError] = useState<string | string[] | null>(null);
  const [loading, setLoading] = useState(false);

  const updateMasterScript = useCallback(
    ({ name, active ,allow_trade,lpt,ask,bid,segment,exchange,country,id}: PostSegmentPayload) => {
      setLoading(true);
      setError(null);
      setResult(null);

      const data= {
        name: name.trim(),
        active,
        allow_trade:allow_trade,
        lpt:lpt,
        ask:ask,
        bid:bid,
        segment:segment,
        exchange:exchange,
        country:country
      };


      const url=GetAllMasterscriptUrl+`/${id}`
      api
        .put(url, data, {
          headers: {
            "internal-x-key": X_API_KEY,
          },
        })
        .then((response) => {
          const responseData = response?.data as
            | interfaceInsertMasterscript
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
            | Partial<interfaceInsertMasterscript>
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
    onUpdateMasterScript: updateMasterScript,
    MasterScriptLoadingUpdate: loading,
    MasterScriptUpdateresult: result,
    setMasterScriptUpdateResult: setResult,
    MasterScriptUpdateError: error,
    setMasterScriptUpdateError: setError,
  };
};
