import type { interfaceBrokerAllDaum } from "../../../types/response/broker/interfaceBrokerAll";
import type { interfaceCountryAllDaum } from "../../../types/response/Country/interfaceCountryAll";
import type { interfaceGetAllExchangeDaum } from "../../../types/response/exchange/interfaceGetAllExchange";

export interface UserStateInterface {
  dataBroker?: interfaceBrokerAllDaum[];
  dataCountry?: interfaceCountryAllDaum[];
  dataExchange?: interfaceGetAllExchangeDaum[];
}
