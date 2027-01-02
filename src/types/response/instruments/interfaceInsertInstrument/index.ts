// interfaceInsertInstrument

export interface interfaceInsertInstrument {
  code: number
  status: boolean
  message?: string
  error?: string|string[]|null
  data?: interfaceInsertInstrumentData
}

export interface interfaceInsertInstrumentData {
  id: number
  masterscriptid: number
  exchangeid: number
  instrument: string
  segmentid: number
  Broker: number
  Masterscript?: interfaceInsertInstrumentMasterscript
  ExchangeMaster?: interfaceInsertInstrumentExchangeMaster
  SegmentMaster?: interfaceInsertInstrumentSegmentMaster
}

export interface interfaceInsertInstrumentMasterscript {
  id: number
  name: string
  active: boolean
  allow_trade: boolean
  lpt: string
  ask: string
  bid: string
  updatedTime: any
  addedby: number
  segment: number
  exchange: number
  country: number
}

export interface interfaceInsertInstrumentExchangeMaster {
  id: number
  name: string
  active: boolean
  country: number
}

export interface interfaceInsertInstrumentSegmentMaster {
  id: number
  name: string
  active: boolean
}
