import type { interfaceBrokerAllDaum } from "../../../types/response/broker/interfaceBrokerAll";
import type { interfaceCountryAllDaum } from "../../../types/response/Country/interfaceCountryAll";
 
export interface UserStateInterface {
  dataBroker?: interfaceBrokerAllDaum[];
  dataCountry?: interfaceCountryAllDaum[];
}
