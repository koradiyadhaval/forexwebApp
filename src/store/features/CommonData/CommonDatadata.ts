import type { interfaceBrokerAllDaum } from "../../../types/response/broker/interfaceBrokerAll";
import type { interfaceCountryAllDaum } from "../../../types/response/Country/interfaceCountryAll";
import type { interfaceGetAllExchangeDaum } from "../../../types/response/exchange/interfaceGetAllExchange";
import type { InterfaceFetchAllSegmentDatum } from "../../../types/response/Segment/interfaceFetchAllSegment";

export interface UserStateInterface {
  dataBroker?: interfaceBrokerAllDaum[];
  dataCountry?: interfaceCountryAllDaum[];
  dataExchange?: interfaceGetAllExchangeDaum[];
    dataSegment?: InterfaceFetchAllSegmentDatum[];
}
