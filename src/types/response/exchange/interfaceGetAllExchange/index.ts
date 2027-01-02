// interfaceGetAllExchange

export interface interfaceGetAllExchange {
  code: number;
  status: boolean;
  message?: string;
  error?: string | string[] | null;
  data?: interfaceGetAllExchangeDaum[];
}

export interface interfaceGetAllExchangeDaum {
  id: number;
  name: string;
  active: boolean;
  country: number;
  Country?: interfaceGetAllExchangeCountry;
}

export interface interfaceGetAllExchangeCountry {
  id: number;
  name: string;
  active: boolean;
}
