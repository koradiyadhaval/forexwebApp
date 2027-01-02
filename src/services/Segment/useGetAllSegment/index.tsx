import { useCallback, useEffect, useState } from "react";
import { GetAllSegmentUrl } from "../../../api/webEndpoint";
import { X_API_KEY } from "../../../util/constant";
import { useAppDispatch } from "../../../store";
import { setSegmentData } from "../../../store/features/CommonData";
import useAxiosAuth from "../../../hooks/useAxiosAuth";
import type { InterfaceFetchAllSegment } from "../../../types/response/Segment/interfaceFetchAllSegment";

export const useGetAllSegment = () => {
  const api = useAxiosAuth();
  const [result, setResult] = useState<InterfaceFetchAllSegment | null>(null);
  const [error, setError] = useState<string | string[] | null>(null);
  const [loading, setLoading] = useState(false);

  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!result) return;
    if (result.data?.length && result.data.length > 0) {
      dispatch(setSegmentData(result.data));
    } else {
      dispatch(setSegmentData([]));
    }
  }, [dispatch, result]);

  const getAllSegments = useCallback(() => {
    setLoading(true);
    setError(null);
    setResult(null);

    api
      .get(GetAllSegmentUrl, {
        headers: {
          "internal-x-key": X_API_KEY,
        },
      })
      .then((response) => {
        const responseData = response?.data as InterfaceFetchAllSegment | undefined;
        if (!responseData || typeof responseData !== "object") {
          setError("error_something_wrong");
          return;
        }
        setResult(responseData);
      })
      .catch((err) => {
        setResult(null);

        const responseData = err?.response?.data as
          | InterfaceFetchAllSegment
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
    getAllSegment: getAllSegments,
    segmentfetchLoading: loading,
    getsegmentResult: result,
    getsegmentError: error,
    setSegmentFetchAllError: setError,
  };
};
