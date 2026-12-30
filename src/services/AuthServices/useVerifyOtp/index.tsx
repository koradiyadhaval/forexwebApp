import { useState } from "react";
import api from "../../../api";
import { VerifyOtp } from "../../../api/webEndpoint";
import type { InterfaceVerifyOtp } from "../../../types/response/interfaceVerifyOtp";

export const useVerifyOtp = () => {
  const [result, setResult] = useState<InterfaceVerifyOtp | null>();
  const [loading, setLoading] = useState(false);

  const onVerifyCredentials = ({
    sessionid,
    otp,
    userid,
  }: {
    sessionid: string;
    otp: string;
    userid: string;
  }) => {
    try {
      setLoading(true);
      const data = { sessionid, userid, otp };
      api
        .post(VerifyOtp, data)
        .then((response) => {
          setResult(response?.data);
        })
        .catch((error) => {
          if (error?.response?.data) {
            setResult(error.response.data);
          } else {
            setResult(null);
          }
        })
        .finally(() => {
          setLoading(false);
        });
    } catch {
      setLoading(false);
    }
  };

  return { onVerifyCredentials, loading, result };
};
