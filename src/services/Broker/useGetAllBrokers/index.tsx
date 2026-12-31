import { useState } from "react";
import api from "../../../api";
import { GetAllBrokers,   } from "../../../api/webEndpoint";
// import type { SigninInterface } from "../../../types/response/SigninInterface";
import { X_API_KEY } from "../../../util/constant";
import type { interfaceBrokerAllDaum } from "../../../types/response/broker/interfaceBrokerAll";

export const useGetAllBrokers = () => {
  const [result, setResult] = useState<interfaceBrokerAllDaum[]>([]);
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
        .post(GetAllBrokers, data,{
          headers:{
            "internal-x-key":X_API_KEY
          }
        })
        
        .then((response) => {
          setResult(response?.data);
        })
        .catch((error) => {
          if (error?.response?.data) {
            setResult(error.response.data);
          } else {
            setResult([]);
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
