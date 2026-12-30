import { useState } from "react";
import api from "../../../api";
import { SignIn } from "../../../api/webEndpoint";
import type { SigninInterface } from "../../../types/response/SigninInterface";

export const useSignUp = () => {
  const [result, setResult] = useState<SigninInterface | null>();
  const [loading, setLoading] = useState(false);

  const onVerifyCredentials = ({
    username,
    password,
  }: {
    username: string;
    password: string;
  }) => {
    try {
      setLoading(true);
      const data = { username, password };
      api
        .post(SignIn, data)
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
