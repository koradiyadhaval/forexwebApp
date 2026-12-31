import { useState } from "react";
import api from "../../../api";
import {  GetAllCountries,   } from "../../../api/webEndpoint";
// import type { SigninInterface } from "../../../types/response/SigninInterface";
import { X_API_KEY } from "../../../util/constant";

import type { interfaceCountryAllDaum } from "../../../types/response/Country/interfaceCountryAll";

export const useGetAllCountry = () => {
  const [result, setResult] = useState<interfaceCountryAllDaum[]>([]);
  const [loading, setLoading] = useState(false);

  const onVerifyCredentials = ( ) => {
    try {
      setLoading(true);
      
      api
        .get(GetAllCountries,{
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
