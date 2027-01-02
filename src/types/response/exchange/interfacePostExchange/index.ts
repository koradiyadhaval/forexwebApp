// interfacePostExchange

export interface interfacePostExchange {
  code: number;
  status: boolean;
  message?: string;
  error?: string | string[] | null;
  data?: interfacePostExchangeDaum | interfacePostExchangeDaum[];
}

export interface interfacePostExchangeDaum {
  id: number;
  name: string;
  active: boolean;
  country: number;
  Country?: interfacePostExchangeCountry;
}

export interface interfacePostExchangeCountry {
  id: number;
  name: string;
  active: boolean;
}
